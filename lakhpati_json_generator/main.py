"""Lakhpati Synapse JSON Generator — main orchestrator.

Usage:
    python -m lakhpati_json_generator.main --financial-year 2025-2026 --quarter Q4
    python -m lakhpati_json_generator.main --dummy true --write-local true --write-blob false
    python -m lakhpati_json_generator.main --financial-year 2025-2026 --quarter Q4 --states AP,UP
"""
from __future__ import annotations

import argparse
import sys
import uuid
from datetime import datetime, timezone
from typing import Optional

from lakhpati_json_generator.logger import get_logger

log = get_logger(__name__)


def _parse_args():
    parser = argparse.ArgumentParser(description="Lakhpati Didi JSON Generator")
    parser.add_argument("--financial-year", dest="financial_year", default=None)
    parser.add_argument("--quarter", dest="quarter", default=None)
    parser.add_argument("--states", dest="states", default=None, help="Comma-separated state codes, e.g. AP,UP")
    parser.add_argument("--dummy", dest="dummy", default=None, choices=["true", "false"])
    parser.add_argument("--write-local", dest="write_local", default=None, choices=["true", "false"])
    parser.add_argument("--write-blob", dest="write_blob", default=None, choices=["true", "false"])
    return parser.parse_args()


def _write_and_upload(doc, blob_path, blob_client, local_writer, json_utils):
    """Validate, write locally, and upload to blob."""
    from lakhpati_json_generator.utils.validation import validate_document
    from lakhpati_json_generator.utils.json_utils import clean_doc, to_compact_json

    doc = clean_doc(doc)
    if not validate_document(doc):
        raise ValueError(f"Validation failed for {blob_path}")

    if local_writer:
        local_writer.write(blob_path, doc)

    if blob_client and blob_client.is_enabled():
        blob_client.upload(blob_path, to_compact_json(doc))


def main() -> int:
    args = _parse_args()

    # Build settings — override with CLI args
    import os
    if args.dummy == "true":
        os.environ["DUMMY_MODE"] = "true"
    if args.write_local == "true":
        os.environ["WRITE_TO_LOCAL"] = "true"
    elif args.write_local == "false":
        os.environ["WRITE_TO_LOCAL"] = "false"
    if args.write_blob == "false":
        os.environ["WRITE_TO_BLOB"] = "false"
    elif args.write_blob == "true":
        os.environ["WRITE_TO_BLOB"] = "true"

    # Determine dummy mode before loading settings (to skip blob validation)
    dummy_mode = args.dummy == "true" or os.environ.get("DUMMY_MODE", "").lower() == "true"
    write_blob = not (args.write_blob == "false" or os.environ.get("WRITE_TO_BLOB", "true").lower() == "false")

    # Temporarily disable blob validation if dummy + no blob
    if dummy_mode and not write_blob:
        os.environ["WRITE_TO_BLOB"] = "false"

    try:
        from lakhpati_json_generator.config import Settings
        settings = Settings()
    except Exception as exc:
        log.error("Configuration error: %s", exc)
        sys.exit(1)

    # Apply CLI overrides to settings object
    settings.dummy_mode = dummy_mode
    if args.write_local is not None:
        settings.write_to_local = args.write_local == "true"
    if args.write_blob is not None:
        settings.write_to_blob = args.write_blob == "true"

    # Resolve FY and quarter
    fy = args.financial_year or settings.default_financial_year
    quarter = args.quarter or settings.default_quarter
    if not fy:
        log.error("--financial-year is required (or set DEFAULT_FINANCIAL_YEAR)")
        sys.exit(1)
    if not quarter:
        log.error("--quarter is required (or set DEFAULT_QUARTER)")
        sys.exit(1)

    state_filter = [s.strip() for s in args.states.split(",")] if args.states else None

    log.info("Starting Lakhpati JSON Generator | fy=%s quarter=%s dummy=%s write_blob=%s write_local=%s",
             fy, quarter, settings.dummy_mode, settings.write_to_blob, settings.write_to_local)

    run_id = f"{datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ')}-lakhpati"
    started_at = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    errors: list[dict] = []
    files_written = 0

    # Instantiate components
    from lakhpati_json_generator.synapse_client import SynapseClient
    from lakhpati_json_generator.blob_client import BlobClient
    from lakhpati_json_generator.path_builder import PathBuilder
    from lakhpati_json_generator.utils.json_utils import LocalWriter, clean_doc, to_compact_json
    from lakhpati_json_generator.utils.cleaning import clean_dataframe
    from lakhpati_json_generator.transformers.overview_transformer import OverviewTransformer
    from lakhpati_json_generator.transformers.livelihood_transformer import LivelihoodTransformer
    from lakhpati_json_generator.transformers.social_inclusion_transformer import SocialInclusionTransformer
    from lakhpati_json_generator.transformers.quarterly_income_transformer import QuarterlyIncomeTransformer
    from lakhpati_json_generator.transformers.member_transformer import MemberTransformer
    from lakhpati_json_generator.transformers.filter_transformer import FilterTransformer
    from lakhpati_json_generator.transformers.metadata_transformer import MetadataTransformer
    from lakhpati_json_generator.transformers.base import GeoContext

    synapse = SynapseClient(settings, dummy=settings.dummy_mode)
    pb = PathBuilder(base_prefix=settings.blob_base_prefix)
    local_writer = LocalWriter(settings.local_output_dir) if settings.write_to_local else None

    blob_client = None
    if settings.write_to_blob:
        try:
            blob_client = BlobClient(settings)
        except Exception as exc:
            log.error("BlobClient init failed: %s", type(exc).__name__)
            sys.exit(1)

    overview_tx = OverviewTransformer(settings)
    livelihood_tx = LivelihoodTransformer(settings)
    social_tx = SocialInclusionTransformer(settings)
    quarterly_tx = QuarterlyIncomeTransformer(settings)
    member_tx = MemberTransformer(settings)
    filter_tx = FilterTransformer(settings)
    metadata_tx = MetadataTransformer(settings)

    # Load and clean data
    fy_df, survey_df, profile_df = synapse.load(fy)
    clean_df = clean_dataframe(fy_df)

    def _write(doc, blob_path, geo_label="global"):
        nonlocal files_written
        try:
            _write_and_upload(doc, blob_path, blob_client, local_writer, None)
            files_written += 1
        except Exception as exc:
            log.error("Failed to write %s [%s]: %s", blob_path, geo_label, exc)
            errors.append({"geography": geo_label, "report": blob_path, "error": str(exc)})

    # Global context
    global_ctx = GeoContext(fy=fy, quarter=quarter, level="national")

    # Filter master
    filter_doc = filter_tx.transform(clean_df, global_ctx)
    _write(filter_doc, pb.filter_master(fy, quarter))

    # National overview
    nat_ctx = GeoContext(fy=fy, quarter=quarter, level="national")
    nat_doc = overview_tx.transform(clean_df, nat_ctx)
    _write(nat_doc, pb.overview(fy, quarter, "national"))

    # Per-state loop
    states = state_filter or sorted(clean_df["state_code"].dropna().unique().tolist())
    for state_code in states:
        log.info("Processing state: %s", state_code)
        state_df = clean_df[clean_df["state_code"] == state_code]
        if state_df.empty:
            continue

        state_ctx = GeoContext(fy=fy, quarter=quarter, level="state", state_code=state_code)

        # State-level reports
        for tx, path_fn, level in [
            (overview_tx, lambda: pb.overview(fy, quarter, "state", state_code), "state"),
            (livelihood_tx, lambda: pb.livelihood(fy, quarter, "state", state_code), "state"),
            (social_tx, lambda: pb.social_inclusion(fy, quarter, "state", state_code), "state"),
            (quarterly_tx, lambda: pb.quarterly_income(fy, quarter, "state", state_code), "state"),
        ]:
            try:
                ctx = GeoContext(fy=fy, quarter=quarter, level=level, state_code=state_code)
                doc = tx.transform(state_df, ctx)
                _write(doc, path_fn(), f"state={state_code}")
            except Exception as exc:
                log.error("State %s transformer %s failed: %s", state_code, tx.__class__.__name__, exc)
                errors.append({"geography": f"state={state_code}", "report": tx.__class__.__name__, "error": str(exc)})

        # District overview (all districts under state)
        try:
            dist_ctx = GeoContext(fy=fy, quarter=quarter, level="district", state_code=state_code)
            dist_doc = overview_tx.transform(state_df, dist_ctx)
            _write(dist_doc, pb.overview(fy, quarter, "district", state_code), f"state={state_code}")
        except Exception as exc:
            errors.append({"geography": f"state={state_code}", "report": "DISTRICT_OVERVIEW", "error": str(exc)})

        # District livelihood and social inclusion
        for tx, path_fn in [
            (livelihood_tx, lambda: pb.livelihood(fy, quarter, "district", state_code)),
            (social_tx, lambda: pb.social_inclusion(fy, quarter, "district", state_code)),
            (quarterly_tx, lambda: pb.quarterly_income(fy, quarter, "district", state_code)),
        ]:
            try:
                ctx = GeoContext(fy=fy, quarter=quarter, level="district", state_code=state_code)
                doc = tx.transform(state_df, ctx)
                _write(doc, path_fn(), f"state={state_code} district-level")
            except Exception as exc:
                errors.append({"geography": f"state={state_code}", "report": tx.__class__.__name__, "error": str(exc)})

        # Per-district loop
        for district_id in sorted(state_df["district_id"].dropna().unique().tolist()):
            district_df = state_df[state_df["district_id"] == district_id]
            if district_df.empty:
                continue

            # Member search index
            try:
                m_ctx = GeoContext(fy=fy, quarter=quarter, level="district", state_code=state_code, district_id=district_id)
                search_doc = member_tx.transform(district_df, m_ctx)
                _write(search_doc, pb.member_search(fy, quarter, state_code, district_id), f"state={state_code} district={district_id}")
            except Exception as exc:
                errors.append({"geography": f"state={state_code} district={district_id}", "report": "MEMBER_SEARCH", "error": str(exc)})

            # Member detail files
            for _, member_row in district_df.iterrows():
                member_code = str(member_row.get("member_code", ""))
                if not member_code:
                    continue
                try:
                    m_ctx = GeoContext(fy=fy, quarter=quarter, level="member", state_code=state_code, district_id=district_id)
                    detail_doc = member_tx.transform_member_detail(member_row, m_ctx)
                    _write(detail_doc, pb.member_detail(fy, quarter, state_code, district_id, member_code),
                           f"state={state_code} district={district_id} member={member_code}")
                except Exception as exc:
                    errors.append({"geography": f"member={member_code}", "report": "MEMBER_DETAIL", "error": str(exc)})

            # Block overview
            try:
                b_ctx = GeoContext(fy=fy, quarter=quarter, level="block", state_code=state_code, district_id=district_id)
                block_doc = overview_tx.transform(district_df, b_ctx)
                _write(block_doc, pb.overview(fy, quarter, "block", state_code, district_id), f"state={state_code} district={district_id}")
            except Exception as exc:
                errors.append({"geography": f"state={state_code} district={district_id}", "report": "BLOCK_OVERVIEW", "error": str(exc)})

            # Block livelihood
            try:
                bl_ctx = GeoContext(fy=fy, quarter=quarter, level="block", state_code=state_code, district_id=district_id)
                bl_doc = livelihood_tx.transform(district_df, bl_ctx)
                _write(bl_doc, pb.livelihood(fy, quarter, "block", state_code, district_id), f"state={state_code} district={district_id}")
            except Exception as exc:
                errors.append({"geography": f"state={state_code} district={district_id}", "report": "BLOCK_LIVELIHOOD", "error": str(exc)})

            # Per-block → panchayat loop
            for block_id in sorted(district_df["block_id"].dropna().unique().tolist()):
                block_df = district_df[district_df["block_id"] == block_id]
                if block_df.empty:
                    continue
                try:
                    p_ctx = GeoContext(fy=fy, quarter=quarter, level="panchayat", state_code=state_code, district_id=district_id, block_id=block_id)
                    p_doc = overview_tx.transform(block_df, p_ctx)
                    _write(p_doc, pb.overview(fy, quarter, "panchayat", state_code, district_id, block_id),
                           f"state={state_code} district={district_id} block={block_id}")
                except Exception as exc:
                    errors.append({"geography": f"block={block_id}", "report": "PANCHAYAT_OVERVIEW", "error": str(exc)})

                # Per-panchayat → village loop
                for panchayat_id in sorted(block_df["panchayat_id"].dropna().unique().tolist()):
                    panchayat_df = block_df[block_df["panchayat_id"] == panchayat_id]
                    if panchayat_df.empty:
                        continue
                    try:
                        v_ctx = GeoContext(fy=fy, quarter=quarter, level="village", state_code=state_code,
                                           district_id=district_id, block_id=block_id, panchayat_id=panchayat_id)
                        v_doc = overview_tx.transform(panchayat_df, v_ctx)
                        _write(v_doc, pb.overview(fy, quarter, "village", state_code, district_id, block_id, panchayat_id),
                               f"panchayat={panchayat_id}")
                    except Exception as exc:
                        errors.append({"geography": f"panchayat={panchayat_id}", "report": "VILLAGE_OVERVIEW", "error": str(exc)})

    # Metadata (written last)
    meta_doc = metadata_tx.transform(clean_df, global_ctx)
    _write(meta_doc, pb.metadata(fy, quarter))

    # JOB_STATUS.json
    completed_at = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    status = "success" if not errors else "partial_failure"
    job_status = {
        "meta": {
            "dashboard": "lakhpati_dashboard",
            "report_name": "JOB_STATUS",
            "financial_year": fy,
            "quarter": quarter,
            "level": "global",
            "state_code": None,
            "generated_at": completed_at,
            "source": "dummy" if settings.dummy_mode else "azure_synapse",
            "schema_version": settings.schema_version,
        },
        "kpis": {
            "total_files_written": files_written,
            "total_errors": len(errors),
        },
        "data": {
            "run_id": run_id,
            "financial_year": fy,
            "quarter": quarter,
            "started_at": started_at,
            "completed_at": completed_at,
            "status": status,
            "total_files_written": files_written,
            "total_errors": len(errors),
            "errors": errors,
        },
    }
    _write(job_status, pb.job_status(fy, quarter))

    log.info("Run complete | status=%s files=%d errors=%d", status, files_written, len(errors))
    return 0 if status == "success" else 1


if __name__ == "__main__":
    sys.exit(main())
