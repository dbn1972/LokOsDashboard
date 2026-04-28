"""Tests for PathBuilder — example-based and property-based.

Feature: lakhpati-synapse-json-generator
Property 11: PathBuilder produces structurally valid paths for all inputs
"""
import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "../.."))

import pytest
from hypothesis import given, settings as h_settings
from hypothesis import strategies as st

from lakhpati_json_generator.path_builder import PathBuilder

BASE = "prod/lakhpati_dashboard"
FY = "2025-2026"
Q = "Q4"

@pytest.fixture
def pb():
    return PathBuilder(base_prefix=BASE)


# ---------------------------------------------------------------------------
# Example-based: exact path assertions for all 18 report types
# ---------------------------------------------------------------------------

class TestOverviewPaths:
    def test_national(self, pb):
        assert pb.overview(FY, Q, "national") == f"{BASE}/{FY}/{Q}/INDIA/NATIONAL_LAKHPATI_OVERVIEW_REPORT.json"

    def test_state(self, pb):
        assert pb.overview(FY, Q, "state", state_code="AP") == f"{BASE}/{FY}/{Q}/AP/STATE_LAKHPATI_OVERVIEW_REPORT.json"

    def test_district(self, pb):
        assert pb.overview(FY, Q, "district", state_code="AP") == f"{BASE}/{FY}/{Q}/AP/DISTRICT_LAKHPATI_OVERVIEW_REPORT.json"

    def test_block(self, pb):
        assert pb.overview(FY, Q, "block", state_code="AP", district_id="2001") == f"{BASE}/{FY}/{Q}/AP/2001/BLOCK_LAKHPATI_OVERVIEW_REPORT.json"

    def test_panchayat(self, pb):
        assert pb.overview(FY, Q, "panchayat", state_code="AP", district_id="2001", block_id="3001") == f"{BASE}/{FY}/{Q}/AP/2001/3001/PANCHAYAT_LAKHPATI_OVERVIEW_REPORT.json"

    def test_village(self, pb):
        assert pb.overview(FY, Q, "village", state_code="AP", district_id="2001", block_id="3001", panchayat_id="4001") == f"{BASE}/{FY}/{Q}/AP/2001/3001/4001/VILLAGE_LAKHPATI_OVERVIEW_REPORT.json"


class TestLivelihoodPaths:
    def test_state(self, pb):
        assert pb.livelihood(FY, Q, "state", "AP") == f"{BASE}/{FY}/{Q}/AP/STATE_LAKHPATI_LIVELIHOOD_REPORT.json"

    def test_district(self, pb):
        assert pb.livelihood(FY, Q, "district", "AP") == f"{BASE}/{FY}/{Q}/AP/DISTRICT_LAKHPATI_LIVELIHOOD_REPORT.json"

    def test_block(self, pb):
        assert pb.livelihood(FY, Q, "block", "AP", district_id="2001") == f"{BASE}/{FY}/{Q}/AP/2001/BLOCK_LAKHPATI_LIVELIHOOD_REPORT.json"


class TestSocialInclusionPaths:
    def test_state(self, pb):
        assert pb.social_inclusion(FY, Q, "state", "AP") == f"{BASE}/{FY}/{Q}/AP/STATE_LAKHPATI_SOCIAL_INCLUSION_REPORT.json"

    def test_district(self, pb):
        assert pb.social_inclusion(FY, Q, "district", "AP") == f"{BASE}/{FY}/{Q}/AP/DISTRICT_LAKHPATI_SOCIAL_INCLUSION_REPORT.json"


class TestQuarterlyIncomePaths:
    def test_state(self, pb):
        assert pb.quarterly_income(FY, Q, "state", "AP") == f"{BASE}/{FY}/{Q}/AP/STATE_LAKHPATI_QUARTERLY_INCOME_REPORT.json"

    def test_district(self, pb):
        assert pb.quarterly_income(FY, Q, "district", "AP") == f"{BASE}/{FY}/{Q}/AP/DISTRICT_LAKHPATI_QUARTERLY_INCOME_REPORT.json"


class TestMemberPaths:
    def test_search(self, pb):
        assert pb.member_search(FY, Q, "AP", "2001") == f"{BASE}/{FY}/{Q}/AP/2001/MEMBER_LAKHPATI_SEARCH_INDEX.json"

    def test_detail(self, pb):
        assert pb.member_detail(FY, Q, "AP", "2001", "M001") == f"{BASE}/{FY}/{Q}/AP/2001/members/M001.json"


class TestGlobalPaths:
    def test_metadata(self, pb):
        assert pb.metadata(FY, Q) == f"{BASE}/{FY}/{Q}/DASHBOARD_METADATA.json"

    def test_filter_master(self, pb):
        assert pb.filter_master(FY, Q) == f"{BASE}/{FY}/{Q}/FILTER_MASTER.json"

    def test_job_status(self, pb):
        assert pb.job_status(FY, Q) == f"{BASE}/{FY}/{Q}/JOB_STATUS.json"


# ---------------------------------------------------------------------------
# Property 11: PathBuilder produces structurally valid paths for all inputs
# ---------------------------------------------------------------------------

_safe_text = st.text(
    alphabet=st.characters(whitelist_categories=("Lu", "Ll", "Nd"), whitelist_characters="-_"),
    min_size=1, max_size=20,
)

@given(
    fy=_safe_text,
    quarter=st.sampled_from(["Q1", "Q2", "Q3", "Q4"]),
    level=st.sampled_from(["national", "state", "district", "block", "panchayat", "village"]),
    state_code=_safe_text,
    district_id=_safe_text,
    block_id=_safe_text,
    panchayat_id=_safe_text,
)
@h_settings(max_examples=200)
def test_path_format_invariants(fy, quarter, level, state_code, district_id, block_id, panchayat_id):
    """Property 11: no //, no leading /, no trailing /."""
    pb = PathBuilder(base_prefix=BASE)
    path = pb.overview(fy, quarter, level, state_code, district_id, block_id, panchayat_id)
    assert "//" not in path, f"Double slash in: {path}"
    assert not path.startswith("/"), f"Leading slash in: {path}"
    assert not path.endswith("/"), f"Trailing slash in: {path}"
    assert " " not in path, f"Space in: {path}"
