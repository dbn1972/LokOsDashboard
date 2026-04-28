from __future__ import annotations


LEVEL_PREFIX: dict[str, str] = {
    "national":  "NATIONAL",
    "state":     "STATE",
    "district":  "DISTRICT",
    "block":     "BLOCK",
    "panchayat": "PANCHAYAT",
    "village":   "VILLAGE",
}

VALID_LEVELS = list(LEVEL_PREFIX.keys())


class PathResolver:
    """Stateless utility that constructs Azure Blob Storage paths.
    
    All methods are pure functions — no I/O, no side effects.
    Same inputs always produce the same output.
    """

    def __init__(self, base_prefix: str) -> None:
        # Strip any trailing slash from base_prefix
        self.base_prefix = base_prefix.rstrip("/")

    def _base(self, fy: str, quarter: str) -> str:
        return f"{self.base_prefix}/{fy}/{quarter}"

    def resolve_overview(
        self,
        fy: str,
        quarter: str,
        level: str,
        state_code: str | None = None,
        district_id: str | None = None,
        block_id: str | None = None,
        panchayat_id: str | None = None,
    ) -> str:
        prefix = LEVEL_PREFIX[level]
        base = self._base(fy, quarter)
        filename = f"{prefix}_LAKHPATI_OVERVIEW_REPORT.json"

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
            raise ValueError(f"Unknown level: {level}")

    def resolve_livelihood(
        self,
        fy: str,
        quarter: str,
        level: str,
        state_code: str,
        district_id: str | None = None,
    ) -> str:
        base = self._base(fy, quarter)
        if level == "state":
            return f"{base}/{state_code}/STATE_LAKHPATI_LIVELIHOOD_REPORT.json"
        elif level == "district":
            return f"{base}/{state_code}/DISTRICT_LAKHPATI_LIVELIHOOD_REPORT.json"
        elif level == "block":
            return f"{base}/{state_code}/{district_id}/BLOCK_LAKHPATI_LIVELIHOOD_REPORT.json"
        else:
            raise ValueError(f"Unsupported level for livelihood: {level}")

    def resolve_social_inclusion(
        self,
        fy: str,
        quarter: str,
        state_code: str,
        district_id: str | None = None,
    ) -> str:
        base = self._base(fy, quarter)
        return f"{base}/{state_code}/DISTRICT_LAKHPATI_SOCIAL_INCLUSION_REPORT.json"

    def resolve_quarterly_income(
        self,
        fy: str,
        quarter: str,
        state_code: str,
    ) -> str:
        base = self._base(fy, quarter)
        return f"{base}/{state_code}/STATE_LAKHPATI_QUARTERLY_INCOME_REPORT.json"

    def resolve_member_search(
        self,
        fy: str,
        quarter: str,
        state_code: str,
        district_id: str,
    ) -> str:
        base = self._base(fy, quarter)
        return f"{base}/{state_code}/{district_id}/MEMBER_LAKHPATI_SEARCH_INDEX.json"

    def resolve_member_detail(
        self,
        fy: str,
        quarter: str,
        state_code: str,
        district_id: str,
        member_code: str,
    ) -> str:
        base = self._base(fy, quarter)
        return f"{base}/{state_code}/{district_id}/members/{member_code}.json"

    def resolve_metadata(
        self,
        fy: str | None = None,
        quarter: str | None = None,
    ) -> str:
        if fy and quarter:
            return f"{self.base_prefix}/{fy}/{quarter}/DASHBOARD_METADATA.json"
        return f"{self.base_prefix}/DASHBOARD_METADATA.json"

    def resolve_filter_master(
        self,
        fy: str | None = None,
        quarter: str | None = None,
    ) -> str:
        if fy and quarter:
            return f"{self.base_prefix}/{fy}/{quarter}/FILTER_MASTER.json"
        return f"{self.base_prefix}/FILTER_MASTER.json"
