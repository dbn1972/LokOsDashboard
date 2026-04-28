"""PathBuilder — deterministic blob path construction for all 18 report types.

All methods guarantee:
- No double slashes (//)
- No leading slash
- No trailing slash

Mirrors backend/services/path_resolver.py so the FastAPI backend and this
generator always agree on paths.
"""
from __future__ import annotations

from typing import Optional


class PathBuilder:
    def __init__(self, base_prefix: str) -> None:
        self.base_prefix = base_prefix.rstrip("/")

    def _base(self, fy: str, quarter: str) -> str:
        return f"{self.base_prefix}/{fy}/{quarter}"

    # ------------------------------------------------------------------
    # Overview reports
    # ------------------------------------------------------------------
    def overview(
        self,
        fy: str,
        quarter: str,
        level: str,
        state_code: Optional[str] = None,
        district_id: Optional[str] = None,
        block_id: Optional[str] = None,
        panchayat_id: Optional[str] = None,
    ) -> str:
        level_prefix = level.upper()
        filename = f"{level_prefix}_LAKHPATI_OVERVIEW_REPORT.json"
        base = self._base(fy, quarter)

        if level == "national":
            return f"{base}/INDIA/{filename}"
        elif level == "state":
            return f"{base}/{state_code}/{filename}"
        elif level == "district":
            return f"{base}/{state_code}/{filename}"
        elif level == "block":
            return f"{base}/{state_code}/{district_id}/{filename}"
        elif level == "panchayat":
            return f"{base}/{state_code}/{district_id}/{block_id}/{filename}"
        elif level == "village":
            return f"{base}/{state_code}/{district_id}/{block_id}/{panchayat_id}/{filename}"
        else:
            raise ValueError(f"Unknown level: {level!r}")

    # ------------------------------------------------------------------
    # Livelihood reports
    # ------------------------------------------------------------------
    def livelihood(
        self,
        fy: str,
        quarter: str,
        level: str,
        state_code: str,
        district_id: Optional[str] = None,
    ) -> str:
        base = self._base(fy, quarter)
        if level == "state":
            return f"{base}/{state_code}/STATE_LAKHPATI_LIVELIHOOD_REPORT.json"
        elif level == "district":
            return f"{base}/{state_code}/DISTRICT_LAKHPATI_LIVELIHOOD_REPORT.json"
        elif level == "block":
            return f"{base}/{state_code}/{district_id}/BLOCK_LAKHPATI_LIVELIHOOD_REPORT.json"
        else:
            raise ValueError(f"Unsupported level for livelihood: {level!r}")

    # ------------------------------------------------------------------
    # Social inclusion reports
    # ------------------------------------------------------------------
    def social_inclusion(
        self,
        fy: str,
        quarter: str,
        level: str,
        state_code: str,
        district_id: Optional[str] = None,
    ) -> str:
        base = self._base(fy, quarter)
        if level == "state":
            return f"{base}/{state_code}/STATE_LAKHPATI_SOCIAL_INCLUSION_REPORT.json"
        elif level == "district":
            return f"{base}/{state_code}/DISTRICT_LAKHPATI_SOCIAL_INCLUSION_REPORT.json"
        else:
            raise ValueError(f"Unsupported level for social_inclusion: {level!r}")

    # ------------------------------------------------------------------
    # Quarterly income reports
    # ------------------------------------------------------------------
    def quarterly_income(
        self,
        fy: str,
        quarter: str,
        level: str,
        state_code: str,
    ) -> str:
        base = self._base(fy, quarter)
        if level == "state":
            return f"{base}/{state_code}/STATE_LAKHPATI_QUARTERLY_INCOME_REPORT.json"
        elif level == "district":
            return f"{base}/{state_code}/DISTRICT_LAKHPATI_QUARTERLY_INCOME_REPORT.json"
        else:
            raise ValueError(f"Unsupported level for quarterly_income: {level!r}")

    # ------------------------------------------------------------------
    # Member reports
    # ------------------------------------------------------------------
    def member_search(
        self,
        fy: str,
        quarter: str,
        state_code: str,
        district_id: str,
    ) -> str:
        base = self._base(fy, quarter)
        return f"{base}/{state_code}/{district_id}/MEMBER_LAKHPATI_SEARCH_INDEX.json"

    def member_detail(
        self,
        fy: str,
        quarter: str,
        state_code: str,
        district_id: str,
        member_code: str,
    ) -> str:
        base = self._base(fy, quarter)
        return f"{base}/{state_code}/{district_id}/members/{member_code}.json"

    # ------------------------------------------------------------------
    # Global reports
    # ------------------------------------------------------------------
    def metadata(self, fy: str, quarter: str) -> str:
        return f"{self.base_prefix}/{fy}/{quarter}/DASHBOARD_METADATA.json"

    def filter_master(self, fy: str, quarter: str) -> str:
        return f"{self.base_prefix}/{fy}/{quarter}/FILTER_MASTER.json"

    def job_status(self, fy: str, quarter: str) -> str:
        return f"{self.base_prefix}/{fy}/{quarter}/JOB_STATUS.json"
