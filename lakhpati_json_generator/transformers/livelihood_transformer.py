"""LivelihoodTransformer — livelihood income breakdown by category."""
from __future__ import annotations

import pandas as pd

from lakhpati_json_generator.config import Settings
from lakhpati_json_generator.transformers.base import BaseTransformer, GeoContext

LIVELIHOOD_MAP = [
    {"category": "Animal Husbandry", "flag": "involved_in_animal_husbandry",
     "income_cols": ["ah_q1_income", "ah_q2_income", "ah_q3_income", "ah_q4_income"]},
    {"category": "Aqua Farming", "flag": "involved_in_aqua_farming",
     "income_cols": ["af_q1_income", "af_q2_income", "af_q3_income", "af_q4_income"]},
    {"category": "Crop Based", "flag": "involved_in_crop_based",
     "income_cols": ["cb_q1_income", "cb_q2_income", "cb_q3_income", "cb_q4_income"]},
    {"category": "NTFP", "flag": "involved_in_ntfp",
     "income_cols": ["ntfp_q1_income", "ntfp_q2_income", "ntfp_q3_income", "ntfp_q4_income"]},
    {"category": "Manufacturing", "flag": "involved_in_manufacturing",
     "income_cols": ["manufacturing_q1_income", "manufacturing_q2_income",
                     "manufacturing_q3_income", "manufacturing_q4_income"]},
    {"category": "Trading", "flag": "involved_in_trading",
     "income_cols": ["trading_q1_income", "trading_q2_income",
                     "trading_q3_income", "trading_q4_income"]},
    {"category": "Services", "flag": "involved_in_services",
     "income_cols": ["services_q1_income", "services_q2_income",
                     "services_q3_income", "services_q4_income"]},
    {"category": "Wages", "flag": "involved_in_wages",
     "income_cols": ["wages_q1_income", "wages_q2_income",
                     "wages_q3_income", "wages_q4_income"]},
    {"category": "Regular Source", "flag": "involved_in_regular_source",
     "income_cols": ["regular_source_q1_income", "regular_source_q2_income",
                     "regular_source_q3_income", "regular_source_q4_income"]},
    # Aggregate categories — use annual_income as approximation
    {"category": "Farming", "flag": "involved_in_farming", "income_cols": None},
    {"category": "Non-Farming", "flag": "involved_in_non_farming", "income_cols": None},
    {"category": "Other", "flag": "involved_in_other", "income_cols": None},
]

REPORT_NAMES = {
    "state": "STATE_LAKHPATI_LIVELIHOOD_REPORT",
    "district": "DISTRICT_LAKHPATI_LIVELIHOOD_REPORT",
    "block": "BLOCK_LAKHPATI_LIVELIHOOD_REPORT",
}


def _livelihood_row(df: pd.DataFrame, entry: dict) -> dict:
    flag = entry["flag"]
    if flag not in df.columns:
        members_df = df.iloc[0:0]
    else:
        members_df = df[df[flag].fillna(0).astype(int) == 1]

    members_involved = int(members_df["member_code"].nunique())

    if entry["income_cols"] is not None:
        # Sum all quarterly income columns for this category
        available = [c for c in entry["income_cols"] if c in df.columns]
        total_income = float(members_df[available].sum().sum()) if available else 0.0
        q_incomes = {}
        for i, q in enumerate(["q1", "q2", "q3", "q4"]):
            col = entry["income_cols"][i] if i < len(entry["income_cols"]) else None
            q_incomes[f"{q}_income"] = float(members_df[col].sum()) if col and col in df.columns else 0.0
    else:
        # Approximation: use annual_income
        total_income = float(members_df["annual_income"].sum())
        q_incomes = {
            "q1_income": float(members_df.get("q1_income", pd.Series(dtype=float)).sum()),
            "q2_income": float(members_df.get("q2_income", pd.Series(dtype=float)).sum()),
            "q3_income": float(members_df.get("q3_income", pd.Series(dtype=float)).sum()),
            "q4_income": float(members_df.get("q4_income", pd.Series(dtype=float)).sum()),
        }

    average_income = total_income / members_involved if members_involved > 0 else 0.0
    lakhpati_members = int(members_df["is_income_lakhpati"].sum()) if "is_income_lakhpati" in members_df.columns else 0

    return {
        "livelihood_category": entry["category"],
        "members_involved": members_involved,
        "total_income": total_income,
        "average_income": average_income,
        "lakhpati_members": lakhpati_members,
        **q_incomes,
    }


class LivelihoodTransformer(BaseTransformer):
    def __init__(self, settings: Settings) -> None:
        super().__init__(settings)

    def transform(self, df: pd.DataFrame, context: GeoContext) -> dict:
        level = context.level
        report_name = REPORT_NAMES.get(level, f"{level.upper()}_LAKHPATI_LIVELIHOOD_REPORT")

        data = [_livelihood_row(df, entry) for entry in LIVELIHOOD_MAP]

        # KPIs
        flag_cols = [e["flag"] for e in LIVELIHOOD_MAP if e["flag"] in df.columns]
        any_flag = df[[c for c in flag_cols if c in df.columns]].fillna(0).astype(int).max(axis=1)
        total_livelihood_members = int((any_flag == 1).sum())
        multi_flag = df[[c for c in flag_cols if c in df.columns]].fillna(0).astype(int).sum(axis=1)
        multi_livelihood_members = int((multi_flag > 1).sum())
        top = max(data, key=lambda r: r["members_involved"], default=None)
        top_livelihood = top["livelihood_category"] if top else "N/A"

        kpis = {
            "total_livelihood_members": total_livelihood_members,
            "multi_livelihood_members": multi_livelihood_members,
            "top_livelihood": top_livelihood,
        }

        return self.wrap(report_name, context, kpis, data)
