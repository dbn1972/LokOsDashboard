"""Integration tests for the Lakhpati Didi API using FastAPI TestClient.

All tests run in DATA_MODE=dummy — no Azure credentials or network required.
"""
import sys
import os

# Ensure backend root is on the path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

# Force dummy mode before importing app
os.environ["DATA_MODE"] = "dummy"
os.environ["APP_ENV"] = "test"

import pytest
from fastapi.testclient import TestClient


@pytest.fixture(scope="module")
def client():
    from app.main import app
    with TestClient(app) as c:
        yield c


# ---------------------------------------------------------------------------
# Task 16.1 — Health and overview endpoints
# ---------------------------------------------------------------------------

class TestHealth:
    def test_health_returns_200(self, client):
        resp = client.get("/api/v1/health")
        assert resp.status_code == 200

    def test_health_has_required_fields(self, client):
        data = client.get("/api/v1/health").json()
        assert data["status"] == "ok"
        assert "app_env" in data
        assert "data_mode" in data
        assert "timestamp" in data

    def test_health_data_mode_is_dummy(self, client):
        data = client.get("/api/v1/health").json()
        assert data["data_mode"] == "dummy"


class TestOverview:
    def test_national_overview_200(self, client):
        resp = client.get("/api/v1/lakhpati/overview", params={
            "fy": "2025-2026", "quarter": "Q4", "level": "national"
        })
        assert resp.status_code == 200

    def test_national_overview_has_meta(self, client):
        data = client.get("/api/v1/lakhpati/overview", params={
            "fy": "2025-2026", "quarter": "Q4", "level": "national"
        }).json()
        assert "meta" in data
        assert data["meta"]["level"] == "national"

    def test_invalid_level_returns_400(self, client):
        resp = client.get("/api/v1/lakhpati/overview", params={
            "fy": "2025-2026", "quarter": "Q4", "level": "invalid_level"
        })
        assert resp.status_code == 400
        data = resp.json()
        assert data["error"]["code"] == "INVALID_LEVEL"

    def test_state_level_missing_state_code_returns_400(self, client):
        resp = client.get("/api/v1/lakhpati/overview", params={
            "fy": "2025-2026", "quarter": "Q4", "level": "state"
        })
        assert resp.status_code == 400
        data = resp.json()
        assert data["error"]["code"] == "MISSING_PARAMETER"

    def test_block_level_missing_district_id_returns_400(self, client):
        resp = client.get("/api/v1/lakhpati/overview", params={
            "fy": "2025-2026", "quarter": "Q4", "level": "block", "state_code": "UP"
        })
        assert resp.status_code == 400
        data = resp.json()
        assert data["error"]["code"] == "MISSING_PARAMETER"

    def test_state_overview_200(self, client):
        resp = client.get("/api/v1/lakhpati/overview", params={
            "fy": "2025-2026", "quarter": "Q4", "level": "state", "state_code": "UP"
        })
        assert resp.status_code == 200

    def test_district_overview_200(self, client):
        resp = client.get("/api/v1/lakhpati/overview", params={
            "fy": "2025-2026", "quarter": "Q4", "level": "district", "state_code": "UP"
        })
        assert resp.status_code == 200


# ---------------------------------------------------------------------------
# Task 16.2 — Members endpoints
# ---------------------------------------------------------------------------

class TestMembers:
    def test_members_returns_200(self, client):
        resp = client.get("/api/v1/lakhpati/members", params={
            "fy": "2025-2026", "quarter": "Q4",
            "state_code": "UP", "district_id": "D001",
            "page": 1, "page_size": 5
        })
        assert resp.status_code == 200

    def test_members_pagination_structure(self, client):
        data = client.get("/api/v1/lakhpati/members", params={
            "fy": "2025-2026", "quarter": "Q4",
            "state_code": "UP", "district_id": "D001",
            "page": 1, "page_size": 5
        }).json()
        assert "pagination" in data
        assert "data" in data
        assert len(data["data"]) <= 5
        assert data["pagination"]["page"] == 1
        assert data["pagination"]["page_size"] == 5
        assert data["pagination"]["total_records"] == 30
        assert data["pagination"]["total_pages"] == 6

    def test_members_page_2(self, client):
        data = client.get("/api/v1/lakhpati/members", params={
            "fy": "2025-2026", "quarter": "Q4",
            "state_code": "UP", "district_id": "D001",
            "page": 2, "page_size": 10
        }).json()
        assert len(data["data"]) == 10
        assert data["pagination"]["page"] == 2

    def test_members_search_filters_results(self, client):
        data = client.get("/api/v1/lakhpati/members", params={
            "fy": "2025-2026", "quarter": "Q4",
            "state_code": "UP", "district_id": "D001",
            "search": "sunita"
        }).json()
        # All returned members should contain "sunita" in name or code (case-insensitive)
        for member in data["data"]:
            name_match = "sunita" in member["member_name"].lower()
            code_match = "sunita" in member["member_code"].lower()
            assert name_match or code_match, f"Member {member['member_code']} doesn't match search"

    def test_members_search_lakshmi(self, client):
        data = client.get("/api/v1/lakhpati/members", params={
            "fy": "2025-2026", "quarter": "Q4",
            "state_code": "UP", "district_id": "D001",
            "search": "lakshmi"
        }).json()
        assert data["pagination"]["total_records"] >= 1
        for member in data["data"]:
            name_match = "lakshmi" in member["member_name"].lower()
            code_match = "lakshmi" in member["member_code"].lower()
            assert name_match or code_match

    def test_members_unknown_member_returns_404(self, client):
        resp = client.get("/api/v1/lakhpati/members/UNKNOWN_XYZ", params={
            "fy": "2025-2026", "quarter": "Q4",
            "state_code": "UP", "district_id": "D001"
        })
        assert resp.status_code == 404
        data = resp.json()
        assert data["error"]["code"] == "MEMBER_NOT_FOUND"
        assert data["error"]["details"]["member_code"] == "UNKNOWN_XYZ"

    def test_member_detail_m001_returns_200(self, client):
        resp = client.get("/api/v1/lakhpati/members/M001", params={
            "fy": "2025-2026", "quarter": "Q4",
            "state_code": "UP", "district_id": "D001"
        })
        assert resp.status_code == 200

    def test_member_detail_m001_has_data(self, client):
        data = client.get("/api/v1/lakhpati/members/M001", params={
            "fy": "2025-2026", "quarter": "Q4",
            "state_code": "UP", "district_id": "D001"
        }).json()
        assert "meta" in data
        assert "data" in data


# ---------------------------------------------------------------------------
# Additional endpoint smoke tests
# ---------------------------------------------------------------------------

class TestOtherEndpoints:
    def test_metadata_returns_200(self, client):
        resp = client.get("/api/v1/lakhpati/metadata", params={
            "fy": "2025-2026", "quarter": "Q4"
        })
        assert resp.status_code == 200

    def test_filters_returns_200(self, client):
        resp = client.get("/api/v1/lakhpati/filters", params={
            "fy": "2025-2026", "quarter": "Q4"
        })
        assert resp.status_code == 200

    def test_livelihood_state_returns_200(self, client):
        resp = client.get("/api/v1/lakhpati/livelihood", params={
            "fy": "2025-2026", "quarter": "Q4",
            "level": "state", "state_code": "UP"
        })
        assert resp.status_code == 200

    def test_social_inclusion_returns_200(self, client):
        resp = client.get("/api/v1/lakhpati/social-inclusion", params={
            "fy": "2025-2026", "quarter": "Q4",
            "level": "state", "state_code": "UP"
        })
        assert resp.status_code == 200

    def test_quarterly_income_returns_200(self, client):
        resp = client.get("/api/v1/lakhpati/quarterly-income", params={
            "fy": "2025-2026", "quarter": "Q4",
            "level": "state", "state_code": "UP"
        })
        assert resp.status_code == 200

    def test_raw_endpoint_disabled_by_default(self, client):
        resp = client.get("/api/v1/lakhpati/report/raw", params={
            "path": "prod/lakhpati_dashboard/2025-2026/Q4/UP/STATE_LAKHPATI_OVERVIEW_REPORT.json"
        })
        assert resp.status_code == 404
        assert resp.json()["error"]["code"] == "ENDPOINT_DISABLED"

    def test_livelihood_invalid_level_returns_400(self, client):
        resp = client.get("/api/v1/lakhpati/livelihood", params={
            "fy": "2025-2026", "quarter": "Q4",
            "level": "national", "state_code": "UP"
        })
        assert resp.status_code == 400
        assert resp.json()["error"]["code"] == "INVALID_LEVEL"
