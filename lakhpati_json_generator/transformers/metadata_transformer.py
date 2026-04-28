"""MetadataTransformer — builds DASHBOARD_METADATA.json."""
from __future__ import annotations

import pandas as pd

from lakhpati_json_generator.config import Settings
from lakhpati_json_generator.transformers.base import BaseTransformer, GeoContext
from lakhpati_json_generator.utils.date_utils import utc_now_iso


class MetadataTransformer(BaseTransformer):
    def __init__(self, settings: Settings) -> None:
        super().__init__(settings)

    def transform(self, df: pd.DataFrame, context: GeoContext) -> dict:
        source = "dummy" if self.settings.dummy_mode else "azure_synapse"
        data = {
            "dashboard_title": "Lakhpati Didi Dashboard",
            "program": "National Rural Livelihoods Mission (NRLM)",
            "available_financial_years": ["2024-2025", "2025-2026"],
            "available_quarters": ["Q1", "Q2", "Q3", "Q4"],
            "default_fy": context.fy,
            "default_quarter": context.quarter,
            "income_threshold": 100000,
            "currency": "INR",
            "generated_at": utc_now_iso(),
            "source": source,
            "script_version": self.settings.script_version,
            "schema_version": self.settings.schema_version,
            "row_counts": {
                "fy_table": int(len(df)),
                "states": int(df["state_code"].nunique()) if "state_code" in df.columns else 0,
                "districts": int(df["district_id"].nunique()) if "district_id" in df.columns else 0,
                "blocks": int(df["block_id"].nunique()) if "block_id" in df.columns else 0,
                "panchayats": int(df["panchayat_id"].nunique()) if "panchayat_id" in df.columns else 0,
                "villages": int(df["village_id"].nunique()) if "village_id" in df.columns else 0,
                "members": int(df["member_code"].nunique()) if "member_code" in df.columns else 0,
            },
        }

        return self.wrap("DASHBOARD_METADATA", context, None, data)
