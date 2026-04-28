"""MemberTransformer — search index and per-member detail files."""
from __future__ import annotations

from typing import Any

import pandas as pd

from lakhpati_json_generator.config import Settings
from lakhpati_json_generator.transformers.base import BaseTransformer, GeoContext
from lakhpati_json_generator.utils.cleaning import LIVELIHOOD_INCOME_PREFIXES


def _safe(val: Any) -> Any:
    """Convert a value to a JSON-safe native Python type."""
    if hasattr(val, "item"):
        return val.item()
    if val is pd.NA or val is pd.NaT:
        return None
    return val


class MemberTransformer(BaseTransformer):
    def __init__(self, settings: Settings) -> None:
        super().__init__(settings)

    def transform(self, df: pd.DataFrame, context: GeoContext) -> dict:
        """Return the search index document for a district."""
        data = []
        for _, row in df.iterrows():
            # Determine primary livelihood type
            flag_map = {
                "Animal Husbandry": "involved_in_animal_husbandry",
                "Crop Based": "involved_in_crop_based",
                "Trading": "involved_in_trading",
                "Manufacturing": "involved_in_manufacturing",
                "Services": "involved_in_services",
                "Wages": "involved_in_wages",
                "Aqua Farming": "involved_in_aqua_farming",
                "NTFP": "involved_in_ntfp",
                "Regular Source": "involved_in_regular_source",
                "Farming": "involved_in_farming",
                "Non-Farming": "involved_in_non_farming",
            }
            livelihood_type = "Other"
            for ltype, flag in flag_map.items():
                if flag in row and _safe(row[flag]) == 1:
                    livelihood_type = ltype
                    break

            data.append({
                "member_code": _safe(row.get("member_code", "")),
                "member_id": _safe(row.get("member_id", "")),
                "member_name": _safe(row.get("member_name", "")),
                "shg_code": _safe(row.get("shg_code", "")),
                "shg_name": _safe(row.get("shg_name", "")),
                "state_id": _safe(row.get("state_id", "")),
                "state_code": _safe(row.get("state_code", "")),
                "state_name": _safe(row.get("state_name", "")),
                "district_id": _safe(row.get("district_id", "")),
                "district_name": _safe(row.get("district_name", "")),
                "block_id": _safe(row.get("block_id", "")),
                "block_name": _safe(row.get("block_name", "")),
                "panchayat_id": _safe(row.get("panchayat_id", "")),
                "panchayat_name": _safe(row.get("panchayat_name", "")),
                "village_id": _safe(row.get("village_id", "")),
                "village_name": _safe(row.get("village_name", "")),
                "annual_income": float(_safe(row.get("annual_income", 0)) or 0),
                "q1_income": float(_safe(row.get("q1_income", 0)) or 0),
                "q2_income": float(_safe(row.get("q2_income", 0)) or 0),
                "q3_income": float(_safe(row.get("q3_income", 0)) or 0),
                "q4_income": float(_safe(row.get("q4_income", 0)) or 0),
                "is_lakhpati_verified": bool(_safe(row.get("is_verified_lakhpati", False))),
                "is_pld": bool(_safe(row.get("is_potential_lakhpati", False))),
                "livelihood_type": livelihood_type,
                "active_status": _safe(row.get("active_status", "Unknown")),
            })

        return self.wrap("MEMBER_LAKHPATI_SEARCH_INDEX", context, None, data)

    def transform_member_detail(self, row: pd.Series, context: GeoContext) -> dict:
        """Return a full member detail document for a single member row."""
        def _f(col: str, default=None):
            return _safe(row.get(col, default))

        # Livelihood source income
        livelihood_income = {}
        for prefix in LIVELIHOOD_INCOME_PREFIXES:
            total = sum(
                float(_f(f"{prefix}_q{q}_income", 0) or 0)
                for q in range(1, 5)
            )
            livelihood_income[prefix] = total

        # Livelihood flags
        livelihood_flags = {
            flag: bool(_f(flag, 0) == 1)
            for flag in [
                "involved_in_farming", "involved_in_non_farming", "involved_in_other",
                "involved_in_animal_husbandry", "involved_in_crop_based", "involved_in_aqua_farming",
                "involved_in_ntfp", "involved_in_manufacturing", "involved_in_trading",
                "involved_in_services", "involved_in_wages", "involved_in_regular_source",
            ]
        }

        edu_col = "Highest_Education_Level" if "Highest_Education_Level" in row.index else "highest_education_level"

        data = {
            "profile": {
                "member_code": _f("member_code"),
                "member_id": _f("member_id"),
                "member_name": _f("member_name"),
                "age": _f("age"),
                "gender": _f("gender"),
                "social_category": _f("social_category"),
                "education": _f(edu_col),
                "pvtg": bool(_f("pvtg", 0) == 1),
                "pwd": bool(_f("pwd", 0) == 1),
                "active_status": _f("active_status"),
            },
            "geography": {
                "state_id": _f("state_id"),
                "state_code": _f("state_code"),
                "state_name": _f("state_name"),
                "district_id": _f("district_id"),
                "district_name": _f("district_name"),
                "block_id": _f("block_id"),
                "block_name": _f("block_name"),
                "panchayat_id": _f("panchayat_id"),
                "panchayat_name": _f("panchayat_name"),
                "village_id": _f("village_id"),
                "village_name": _f("village_name"),
            },
            "shg": {
                "shg_code": _f("shg_code"),
                "shg_name": _f("shg_name"),
            },
            "quarterly_income": {
                "q1_income": float(_f("q1_income", 0) or 0),
                "q2_income": float(_f("q2_income", 0) or 0),
                "q3_income": float(_f("q3_income", 0) or 0),
                "q4_income": float(_f("q4_income", 0) or 0),
                "annual_income": float(_f("annual_income", 0) or 0),
                "quarters_entered": int(_f("quarters_entered", 0) or 0),
            },
            "livelihood_source_income": livelihood_income,
            "livelihood_flags": livelihood_flags,
            "verification": {
                "is_lakhpati_verified": bool(_f("is_verified_lakhpati", False)),
                "is_pld": bool(_f("is_potential_lakhpati", False)),
                "pld_approve_date": _f("pld_approve_date"),
                "is_income_lakhpati": bool(_f("is_income_lakhpati", False)),
            },
        }

        return self.wrap(f"MEMBER_{_f('member_code', 'UNKNOWN')}", context, None, data)
