"""Tests for PathResolver — unit tests for all levels and report types."""
import sys
import os

# Ensure backend root is on the path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import pytest
from services.path_resolver import PathResolver

BASE = "prod/lakhpati_dashboard"
FY = "2025-2026"
Q = "Q4"


@pytest.fixture
def resolver():
    return PathResolver(base_prefix=BASE)


# ---------------------------------------------------------------------------
# Task 15.1 — resolve_overview for all 6 levels
# ---------------------------------------------------------------------------

class TestResolveOverview:
    def test_national(self, resolver):
        path = resolver.resolve_overview(FY, Q, "national")
        assert path == f"{BASE}/{FY}/{Q}/INDIA/NATIONAL_LAKHPATI_OVERVIEW_REPORT.json"

    def test_state(self, resolver):
        path = resolver.resolve_overview(FY, Q, "state", state_code="AP")
        assert path == f"{BASE}/{FY}/{Q}/AP/STATE_LAKHPATI_OVERVIEW_REPORT.json"

    def test_district(self, resolver):
        path = resolver.resolve_overview(FY, Q, "district", state_code="AP")
        assert path == f"{BASE}/{FY}/{Q}/AP/DISTRICT_LAKHPATI_OVERVIEW_REPORT.json"

    def test_block(self, resolver):
        path = resolver.resolve_overview(FY, Q, "block", state_code="AP", district_id="2001")
        assert path == f"{BASE}/{FY}/{Q}/AP/2001/BLOCK_LAKHPATI_OVERVIEW_REPORT.json"

    def test_panchayat(self, resolver):
        path = resolver.resolve_overview(FY, Q, "panchayat", state_code="AP", district_id="2001", block_id="3001")
        assert path == f"{BASE}/{FY}/{Q}/AP/2001/3001/PANCHAYAT_LAKHPATI_OVERVIEW_REPORT.json"

    def test_village(self, resolver):
        path = resolver.resolve_overview(FY, Q, "village", state_code="AP", district_id="2001", block_id="3001", panchayat_id="4001")
        assert path == f"{BASE}/{FY}/{Q}/AP/2001/3001/4001/VILLAGE_LAKHPATI_OVERVIEW_REPORT.json"

    def test_national_uses_india_folder(self, resolver):
        path = resolver.resolve_overview(FY, Q, "national")
        assert "/INDIA/" in path

    def test_no_double_slash(self, resolver):
        for level, kwargs in [
            ("national", {}),
            ("state", {"state_code": "UP"}),
            ("district", {"state_code": "UP"}),
            ("block", {"state_code": "UP", "district_id": "D001"}),
            ("panchayat", {"state_code": "UP", "district_id": "D001", "block_id": "B001"}),
            ("village", {"state_code": "UP", "district_id": "D001", "block_id": "B001", "panchayat_id": "P001"}),
        ]:
            path = resolver.resolve_overview(FY, Q, level, **kwargs)
            assert "//" not in path, f"Double slash in path for level={level}: {path}"
            assert not path.startswith("/"), f"Leading slash for level={level}: {path}"
            assert not path.endswith("/"), f"Trailing slash for level={level}: {path}"


# ---------------------------------------------------------------------------
# Task 15.2 — all 11 report type paths
# ---------------------------------------------------------------------------

class TestAllReportTypes:
    def test_metadata_with_fy_quarter(self, resolver):
        path = resolver.resolve_metadata(FY, Q)
        assert path == f"{BASE}/{FY}/{Q}/DASHBOARD_METADATA.json"

    def test_metadata_without_params(self, resolver):
        path = resolver.resolve_metadata()
        assert path == f"{BASE}/DASHBOARD_METADATA.json"

    def test_filter_master_with_fy_quarter(self, resolver):
        path = resolver.resolve_filter_master(FY, Q)
        assert path == f"{BASE}/{FY}/{Q}/FILTER_MASTER.json"

    def test_filter_master_without_params(self, resolver):
        path = resolver.resolve_filter_master()
        assert path == f"{BASE}/FILTER_MASTER.json"

    def test_livelihood_state(self, resolver):
        path = resolver.resolve_livelihood(FY, Q, "state", state_code="AP")
        assert path == f"{BASE}/{FY}/{Q}/AP/STATE_LAKHPATI_LIVELIHOOD_REPORT.json"

    def test_livelihood_district(self, resolver):
        path = resolver.resolve_livelihood(FY, Q, "district", state_code="AP")
        assert path == f"{BASE}/{FY}/{Q}/AP/DISTRICT_LAKHPATI_LIVELIHOOD_REPORT.json"

    def test_livelihood_block(self, resolver):
        path = resolver.resolve_livelihood(FY, Q, "block", state_code="AP", district_id="2001")
        assert path == f"{BASE}/{FY}/{Q}/AP/2001/BLOCK_LAKHPATI_LIVELIHOOD_REPORT.json"

    def test_social_inclusion(self, resolver):
        path = resolver.resolve_social_inclusion(FY, Q, state_code="AP")
        assert path == f"{BASE}/{FY}/{Q}/AP/DISTRICT_LAKHPATI_SOCIAL_INCLUSION_REPORT.json"

    def test_quarterly_income(self, resolver):
        path = resolver.resolve_quarterly_income(FY, Q, state_code="AP")
        assert path == f"{BASE}/{FY}/{Q}/AP/STATE_LAKHPATI_QUARTERLY_INCOME_REPORT.json"

    def test_member_search(self, resolver):
        path = resolver.resolve_member_search(FY, Q, state_code="AP", district_id="2001")
        assert path == f"{BASE}/{FY}/{Q}/AP/2001/MEMBER_LAKHPATI_SEARCH_INDEX.json"

    def test_member_detail(self, resolver):
        path = resolver.resolve_member_detail(FY, Q, state_code="AP", district_id="2001", member_code="M001")
        assert path == f"{BASE}/{FY}/{Q}/AP/2001/members/M001.json"

    def test_all_paths_no_double_slash(self, resolver):
        paths = [
            resolver.resolve_metadata(FY, Q),
            resolver.resolve_filter_master(FY, Q),
            resolver.resolve_overview(FY, Q, "national"),
            resolver.resolve_overview(FY, Q, "state", state_code="AP"),
            resolver.resolve_livelihood(FY, Q, "state", state_code="AP"),
            resolver.resolve_social_inclusion(FY, Q, state_code="AP"),
            resolver.resolve_quarterly_income(FY, Q, state_code="AP"),
            resolver.resolve_member_search(FY, Q, state_code="AP", district_id="2001"),
            resolver.resolve_member_detail(FY, Q, state_code="AP", district_id="2001", member_code="M001"),
        ]
        for path in paths:
            assert "//" not in path
            assert not path.startswith("/")
            assert not path.endswith("/")
            assert " " not in path
