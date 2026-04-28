"""Tests for transformers — Properties 6, 7, 8."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "../.."))

import pytest
import pandas as pd
import numpy as np

from lakhpati_json_generator.config import Settings
from lakhpati_json_generator.utils.cleaning import clean_dataframe
from lakhpati_json_generator.transformers.base import GeoContext
from lakhpati_json_generator.transformers.overview_transformer import OverviewTransformer
from lakhpati_json_generator.transformers.livelihood_transformer import LivelihoodTransformer, LIVELIHOOD_MAP
from lakhpati_json_generator.transformers.quarterly_income_transformer import QuarterlyIncomeTransformer
from lakhpati_json_generator.transformers.social_inclusion_transformer import SocialInclusionTransformer


def _settings():
    import os
    os.environ["WRITE_TO_BLOB"] = "false"
    os.environ["DEFAULT_FINANCIAL_YEAR"] = "2025-2026"
    os.environ["DEFAULT_QUARTER"] = "Q4"
    return Settings(write_to_blob=False, dummy_mode=True)


def _sample_df():
    from lakhpati_json_generator.synapse_client import SynapseClient
    sc = SynapseClient(_settings(), dummy=True)
    fy_df, _, _ = sc.load("2025-2026")
    return clean_dataframe(fy_df)


# ---------------------------------------------------------------------------
# Property 6: KPI aggregation values match their definitions
# ---------------------------------------------------------------------------

def test_overview_kpis_national():
    df = _sample_df()
    settings = _settings()
    tx = OverviewTransformer(settings)
    ctx = GeoContext(fy="2025-2026", quarter="Q4", level="national")
    doc = tx.transform(df, ctx)

    kpis = doc["kpis"]
    assert kpis["total_members"] == df["member_code"].nunique()
    assert kpis["total_shgs"] == df["shg_code"].nunique()
    assert kpis["pld_members"] == int(df["is_potential_lakhpati"].sum())
    assert kpis["verified_lakhpati"] == int(df["is_verified_lakhpati"].sum())
    assert kpis["income_based_lakhpati"] == int(df["is_income_lakhpati"].sum())
    assert abs(kpis["total_annual_income"] - float(df["annual_income"].sum())) < 0.01
    assert abs(kpis["average_annual_income"] - float(df["annual_income"].mean())) < 0.01
    assert kpis["pvtg_members"] == int(df["pvtg"].sum())
    assert kpis["pwd_members"] == int(df["pwd"].sum())


def test_overview_data_rows_national():
    df = _sample_df()
    tx = OverviewTransformer(_settings())
    ctx = GeoContext(fy="2025-2026", quarter="Q4", level="national")
    doc = tx.transform(df, ctx)
    # Should have one row per state
    assert len(doc["data"]) == df["state_code"].nunique()


# ---------------------------------------------------------------------------
# Property 7: Livelihood total income equals sum of quarterly columns
# ---------------------------------------------------------------------------

def test_livelihood_income_totals():
    df = _sample_df()
    tx = LivelihoodTransformer(_settings())
    ctx = GeoContext(fy="2025-2026", quarter="Q4", level="state", state_code="UP")
    state_df = df[df["state_code"] == "UP"]
    doc = tx.transform(state_df, ctx)

    for row in doc["data"]:
        cat = row["livelihood_category"]
        entry = next((e for e in LIVELIHOOD_MAP if e["category"] == cat), None)
        if entry and entry["income_cols"]:
            expected = sum(
                float(state_df[col].sum()) for col in entry["income_cols"] if col in state_df.columns
            )
            assert abs(row["total_income"] - expected) < 0.01, f"Mismatch for {cat}"
        # average_income invariant
        if row["members_involved"] > 0:
            expected_avg = row["total_income"] / row["members_involved"]
            assert abs(row["average_income"] - expected_avg) < 0.01


# ---------------------------------------------------------------------------
# Property 8: Quarterly income metrics match their definitions
# ---------------------------------------------------------------------------

def test_quarterly_income_metrics():
    df = _sample_df()
    tx = QuarterlyIncomeTransformer(_settings())
    ctx = GeoContext(fy="2025-2026", quarter="Q4", level="state", state_code="UP")
    state_df = df[df["state_code"] == "UP"]
    doc = tx.transform(state_df, ctx)

    total_members = state_df["member_code"].nunique()
    for row in doc["data"]:
        q = row["quarter"]
        q_num = int(q[1])
        income_col = f"q{q_num}_income"
        approve_col = f"q{q_num}_approve_date"

        income_series = state_df[income_col] if income_col in state_df.columns else pd.Series(0.0, index=state_df.index)
        approve_series = state_df[approve_col] if approve_col in state_df.columns else pd.Series(None, index=state_df.index)

        assert abs(row["total_income"] - float(income_series.sum())) < 0.01
        expected_reported = int(((income_series > 0) | approve_series.notna()).sum())
        assert row["members_reported"] == expected_reported
        expected_approved = int(approve_series.notna().sum())
        assert row["approved_records"] == expected_approved


# ---------------------------------------------------------------------------
# Social inclusion — example-based
# ---------------------------------------------------------------------------

def test_social_inclusion_distributions():
    df = _sample_df()
    tx = SocialInclusionTransformer(_settings())
    ctx = GeoContext(fy="2025-2026", quarter="Q4", level="state", state_code="UP")
    state_df = df[df["state_code"] == "UP"]
    doc = tx.transform(state_df, ctx)

    data = doc["data"]
    assert "social_category_distribution" in data
    assert "pvtg_distribution" in data
    assert "pwd_distribution" in data
    assert "gender_distribution" in data
    assert "age_group_distribution" in data
    assert "active_status_distribution" in data

    # Each distribution row has required fields
    for dist_name, dist in data.items():
        for row in dist:
            assert "category" in row
            assert "members" in row
            assert isinstance(row["members"], int)
