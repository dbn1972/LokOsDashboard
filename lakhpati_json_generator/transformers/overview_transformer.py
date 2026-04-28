"""OverviewTransformer — handles all 6 geographic levels."""
from __future__ import annotations

from typing import Optional

import pandas as pd

from lakhpati_json_generator.config import Settings
from lakhpati_json_generator.transformers.base import BaseTransformer, GeoContext

# Maps level → (group_by_cols, row_id_col, row_name_col)
LEVEL_CONFIG = {
    "national": (["state_id", "state_code", "state_name"], "state_code", "state_name"),
    "state":    (["district_id", "district_name"], "district_id", "district_name"),
    "district": (["district_id", "district_name"], "district_id", "district_name"),
    "block":    (["block_id", "block_name"], "block_id", "block_name"),
    "panchayat":(["panchayat_id", "panchayat_name"], "panchayat_id", "panchayat_name"),
    "village":  (["village_id", "village_name"], "village_id", "village_name"),
}

REPORT_NAMES = {
    "national": "NATIONAL_LAKHPATI_OVERVIEW_REPORT",
    "state":    "STATE_LAKHPATI_OVERVIEW_REPORT",
    "district": "DISTRICT_LAKHPATI_OVERVIEW_REPORT",
    "block":    "BLOCK_LAKHPATI_OVERVIEW_REPORT",
    "panchayat":"PANCHAYAT_LAKHPATI_OVERVIEW_REPORT",
    "village":  "VILLAGE_LAKHPATI_OVERVIEW_REPORT",
}


def _compute_kpis(df: pd.DataFrame) -> dict:
    total = len(df)
    return {
        "total_members": int(df["member_code"].nunique()),
        "total_shgs": int(df["shg_code"].nunique()),
        "pld_members": int(df["is_potential_lakhpati"].sum()),
        "verified_lakhpati": int(df["is_verified_lakhpati"].sum()),
        "income_based_lakhpati": int(df["is_income_lakhpati"].sum()),
        "total_annual_income": float(df["annual_income"].sum()),
        "average_annual_income": float(df["annual_income"].mean()) if total > 0 else 0.0,
        "reporting_completion_percent": float((df["quarters_entered"] / 4 * 100).mean()) if total > 0 else 0.0,
        "pvtg_members": int(df["pvtg"].sum()),
        "pwd_members": int(df["pwd"].sum()),
    }


def _aggregate_rows(df: pd.DataFrame, group_cols: list[str]) -> list[dict]:
    """Vectorised groupby aggregation for overview rows."""
    agg = df.groupby(group_cols, as_index=False).agg(
        total_members=("member_code", "nunique"),
        total_shgs=("shg_code", "nunique"),
        pld_members=("is_potential_lakhpati", "sum"),
        verified_lakhpati=("is_verified_lakhpati", "sum"),
        income_based_lakhpati=("is_income_lakhpati", "sum"),
        total_annual_income=("annual_income", "sum"),
        average_annual_income=("annual_income", "mean"),
        pvtg_members=("pvtg", "sum"),
        pwd_members=("pwd", "sum"),
    )
    # reporting_completion_percent — separate groupby then merge
    rcp = df.groupby(group_cols, as_index=False).apply(
        lambda g: (g["quarters_entered"] / 4 * 100).mean()
    ).rename(columns={None: "reporting_completion_percent", 0: "reporting_completion_percent"})
    if "reporting_completion_percent" not in rcp.columns:
        rcp.columns = list(group_cols) + ["reporting_completion_percent"]
    agg = agg.merge(rcp, on=group_cols, how="left")
    agg["reporting_completion_percent"] = agg["reporting_completion_percent"].fillna(0.0)

    # Convert to native Python types
    rows = []
    for _, row in agg.iterrows():
        r = {}
        for k, v in row.items():
            if hasattr(v, "item"):
                v = v.item()
            r[k] = v
        rows.append(r)
    return rows


class OverviewTransformer(BaseTransformer):
    def __init__(self, settings: Settings) -> None:
        super().__init__(settings)

    def transform(self, df: pd.DataFrame, context: GeoContext) -> dict:
        level = context.level
        group_cols, _, _ = LEVEL_CONFIG[level]
        report_name = REPORT_NAMES[level]

        kpis = _compute_kpis(df)
        data = _aggregate_rows(df, group_cols)

        return self.wrap(report_name, context, kpis, data)
