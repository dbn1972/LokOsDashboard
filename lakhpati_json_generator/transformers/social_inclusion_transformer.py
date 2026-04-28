"""SocialInclusionTransformer — demographic distribution breakdowns."""
from __future__ import annotations

import pandas as pd

from lakhpati_json_generator.config import Settings
from lakhpati_json_generator.transformers.base import BaseTransformer, GeoContext

REPORT_NAMES = {
    "state": "STATE_LAKHPATI_SOCIAL_INCLUSION_REPORT",
    "district": "DISTRICT_LAKHPATI_SOCIAL_INCLUSION_REPORT",
}


def _distribution(df: pd.DataFrame, group_col: str) -> list[dict]:
    """Compute a distribution array grouped by group_col."""
    if group_col not in df.columns:
        return []

    total = df["member_code"].nunique()
    grp = df.groupby(group_col, as_index=False).agg(
        members=("member_code", "nunique"),
        verified_lakhpati=("is_verified_lakhpati", "sum"),
        income_based_lakhpati=("is_income_lakhpati", "sum"),
        average_annual_income=("annual_income", "mean"),
    )
    grp["percent"] = (grp["members"] / total * 100).round(2) if total > 0 else 0.0

    rows = []
    for _, row in grp.iterrows():
        rows.append({
            "category": str(row[group_col]),
            "members": int(row["members"]),
            "verified_lakhpati": int(row["verified_lakhpati"]),
            "income_based_lakhpati": int(row["income_based_lakhpati"]),
            "average_annual_income": float(row["average_annual_income"]),
            "percent": float(row["percent"]),
        })
    return rows


def _binary_distribution(df: pd.DataFrame, flag_col: str, true_label: str, false_label: str) -> list[dict]:
    """Distribution for a binary (0/1) flag column."""
    if flag_col not in df.columns:
        return []
    total = df["member_code"].nunique()
    result = []
    for val, label in [(1, true_label), (0, false_label)]:
        sub = df[df[flag_col].fillna(0).astype(int) == val]
        members = int(sub["member_code"].nunique())
        result.append({
            "category": label,
            "members": members,
            "verified_lakhpati": int(sub["is_verified_lakhpati"].sum()),
            "income_based_lakhpati": int(sub["is_income_lakhpati"].sum()),
            "average_annual_income": float(sub["annual_income"].mean()) if len(sub) > 0 else 0.0,
            "percent": round(members / total * 100, 2) if total > 0 else 0.0,
        })
    return result


class SocialInclusionTransformer(BaseTransformer):
    def __init__(self, settings: Settings) -> None:
        super().__init__(settings)

    def transform(self, df: pd.DataFrame, context: GeoContext) -> dict:
        level = context.level
        report_name = REPORT_NAMES.get(level, f"{level.upper()}_LAKHPATI_SOCIAL_INCLUSION_REPORT")

        edu_col = "Highest_Education_Level" if "Highest_Education_Level" in df.columns else "highest_education_level"

        data = {
            "social_category_distribution": _distribution(df, "social_category"),
            "pvtg_distribution": _binary_distribution(df, "pvtg", "PVTG", "Non-PVTG"),
            "pwd_distribution": _binary_distribution(df, "pwd", "PWD", "Non-PWD"),
            "gender_distribution": _distribution(df, "gender"),
            "education_distribution": _distribution(df, edu_col),
            "age_group_distribution": _distribution(df, "age_group"),
            "active_status_distribution": _distribution(df, "active_status"),
        }

        kpis = {
            "total_members": int(df["member_code"].nunique()),
            "pvtg_members": int(df["pvtg"].sum()) if "pvtg" in df.columns else 0,
            "pwd_members": int(df["pwd"].sum()) if "pwd" in df.columns else 0,
        }

        return self.wrap(report_name, context, kpis, data)
