"""FilterTransformer — builds FILTER_MASTER.json."""
from __future__ import annotations

import pandas as pd

from lakhpati_json_generator.config import Settings
from lakhpati_json_generator.transformers.base import BaseTransformer, GeoContext


class FilterTransformer(BaseTransformer):
    def __init__(self, settings: Settings) -> None:
        super().__init__(settings)

    def transform(self, df: pd.DataFrame, context: GeoContext) -> dict:
        # States
        state_cols = ["state_code", "state_name"]
        states = (
            df[state_cols].drop_duplicates()
            .sort_values("state_name")
            .to_dict("records")
        )

        # Districts grouped by state
        dist_cols = ["state_code", "district_id", "district_name"]
        districts_by_state: dict = {}
        for _, row in df[dist_cols].drop_duplicates().iterrows():
            sc = str(row["state_code"])
            districts_by_state.setdefault(sc, [])
            entry = {"district_id": str(row["district_id"]), "district_name": str(row["district_name"])}
            if entry not in districts_by_state[sc]:
                districts_by_state[sc].append(entry)

        # Blocks grouped by district
        block_cols = ["district_id", "block_id", "block_name"]
        blocks_by_district: dict = {}
        for _, row in df[block_cols].drop_duplicates().iterrows():
            did = str(row["district_id"])
            blocks_by_district.setdefault(did, [])
            entry = {"block_id": str(row["block_id"]), "block_name": str(row["block_name"])}
            if entry not in blocks_by_district[did]:
                blocks_by_district[did].append(entry)

        data = {
            "available_financial_years": [self.settings.default_financial_year, "2024-2025"],
            "available_quarters": ["Q1", "Q2", "Q3", "Q4"],
            "default_fy": self.settings.default_financial_year,
            "default_quarter": self.settings.default_quarter,
            "states": states,
            "districts_by_state": districts_by_state,
            "blocks_by_district": blocks_by_district,
            "livelihood_categories": [
                "Animal Husbandry", "Aqua Farming", "Crop Based", "NTFP",
                "Manufacturing", "Trading", "Services", "Wages", "Regular Source",
                "Farming", "Non-Farming", "Other",
            ],
            "social_categories": ["SC", "ST", "OBC", "General", "Unknown"],
            "income_bands": ["Below 50k", "50k-1L", "1L-2L", "2L-5L", "Above 5L"],
        }

        return self.wrap("FILTER_MASTER", context, None, data)
