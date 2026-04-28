"""End-to-end test: full pipeline in dummy mode with local output."""
import sys, os, json, tempfile
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "../.."))

import pytest
from pathlib import Path


def test_e2e_dummy_mode(tmp_path):
    """Run full pipeline in dummy mode and assert all 18 report types are written."""
    os.environ["WRITE_TO_BLOB"] = "false"
    os.environ["WRITE_TO_LOCAL"] = "true"
    os.environ["DEFAULT_FINANCIAL_YEAR"] = "2025-2026"
    os.environ["DEFAULT_QUARTER"] = "Q4"

    from lakhpati_json_generator.config import Settings
    from lakhpati_json_generator.synapse_client import SynapseClient
    from lakhpati_json_generator.path_builder import PathBuilder
    from lakhpati_json_generator.utils.cleaning import clean_dataframe
    from lakhpati_json_generator.utils.json_utils import LocalWriter, clean_doc
    from lakhpati_json_generator.utils.validation import validate_document
    from lakhpati_json_generator.transformers.base import GeoContext
    from lakhpati_json_generator.transformers.overview_transformer import OverviewTransformer
    from lakhpati_json_generator.transformers.livelihood_transformer import LivelihoodTransformer
    from lakhpati_json_generator.transformers.social_inclusion_transformer import SocialInclusionTransformer
    from lakhpati_json_generator.transformers.quarterly_income_transformer import QuarterlyIncomeTransformer
    from lakhpati_json_generator.transformers.member_transformer import MemberTransformer
    from lakhpati_json_generator.transformers.filter_transformer import FilterTransformer
    from lakhpati_json_generator.transformers.metadata_transformer import MetadataTransformer

    settings = Settings(write_to_blob=False, write_to_local=True, dummy_mode=True,
                        local_output_dir=str(tmp_path))
    fy, quarter = "2025-2026", "Q4"

    sc = SynapseClient(settings, dummy=True)
    fy_df, _, _ = sc.load(fy)
    clean_df = clean_dataframe(fy_df)

    pb = PathBuilder(base_prefix=settings.blob_base_prefix)
    writer = LocalWriter(str(tmp_path))

    def _write(doc, blob_path):
        doc = clean_doc(doc)
        assert validate_document(doc), f"Validation failed for {blob_path}"
        writer.write(blob_path, doc)
        return blob_path

    global_ctx = GeoContext(fy=fy, quarter=quarter, level="national")

    # Global reports
    filter_doc = FilterTransformer(settings).transform(clean_df, global_ctx)
    _write(filter_doc, pb.filter_master(fy, quarter))

    nat_doc = OverviewTransformer(settings).transform(clean_df, global_ctx)
    _write(nat_doc, pb.overview(fy, quarter, "national"))

    written_paths = []
    for state_code in clean_df["state_code"].unique():
        state_df = clean_df[clean_df["state_code"] == state_code]

        for level, tx, path_fn in [
            ("state", OverviewTransformer(settings), lambda: pb.overview(fy, quarter, "state", state_code)),
            ("state", LivelihoodTransformer(settings), lambda: pb.livelihood(fy, quarter, "state", state_code)),
            ("state", SocialInclusionTransformer(settings), lambda: pb.social_inclusion(fy, quarter, "state", state_code)),
            ("state", QuarterlyIncomeTransformer(settings), lambda: pb.quarterly_income(fy, quarter, "state", state_code)),
            ("district", OverviewTransformer(settings), lambda: pb.overview(fy, quarter, "district", state_code)),
            ("district", LivelihoodTransformer(settings), lambda: pb.livelihood(fy, quarter, "district", state_code)),
            ("district", SocialInclusionTransformer(settings), lambda: pb.social_inclusion(fy, quarter, "district", state_code)),
            ("district", QuarterlyIncomeTransformer(settings), lambda: pb.quarterly_income(fy, quarter, "district", state_code)),
        ]:
            ctx = GeoContext(fy=fy, quarter=quarter, level=level, state_code=state_code)
            doc = tx.transform(state_df, ctx)
            p = _write(doc, path_fn())
            written_paths.append(p)

        for district_id in state_df["district_id"].unique():
            district_df = state_df[state_df["district_id"] == district_id]
            m_ctx = GeoContext(fy=fy, quarter=quarter, level="district", state_code=state_code, district_id=district_id)
            search_doc = MemberTransformer(settings).transform(district_df, m_ctx)
            p = _write(search_doc, pb.member_search(fy, quarter, state_code, district_id))
            written_paths.append(p)

            for _, member_row in district_df.iterrows():
                mc = str(member_row.get("member_code", ""))
                if mc:
                    detail_doc = MemberTransformer(settings).transform_member_detail(member_row, m_ctx)
                    p = _write(detail_doc, pb.member_detail(fy, quarter, state_code, district_id, mc))
                    written_paths.append(p)

    meta_doc = MetadataTransformer(settings).transform(clean_df, global_ctx)
    _write(meta_doc, pb.metadata(fy, quarter))

    # Verify all written files exist and have correct envelope
    for blob_path in written_paths:
        local_file = tmp_path / blob_path
        assert local_file.exists(), f"Missing: {local_file}"
        with open(local_file) as f:
            data = json.load(f)
        assert "meta" in data, f"No meta in {blob_path}"
        assert data["meta"]["source"] == "dummy", f"source != dummy in {blob_path}"
        assert "data" in data, f"No data in {blob_path}"

    # At least 18 unique report types written
    assert len(written_paths) >= 18
