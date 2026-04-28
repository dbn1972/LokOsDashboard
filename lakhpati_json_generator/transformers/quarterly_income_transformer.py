"""QuarterlyIncomeTransformer — Q1–Q4 income metrics."""
from __future__ import annotations

import pandas as pd

from lakhpati_json_generator.config import Settings
from lakhpati_json_generator.transformers.base import BaseTransformer, GeoContext

QUARTER_MAP = {
    "Q1": {"income": "q1_income", "approve_date": "q1_approve_date", "period_fn": lambda fy: f"Apr-Jun {fy.split('-')[0]}"},
    "Q2": {"income": "q2_income", "approve_date": "q2_approve_date", "period_fn": lambda fy: f"Jul-Sep {fy.split('-')[0]}"},
    "Q3": {"income": "q3_income", "approve_date": "q3_approve_date", "period_fn": lambda fy: f"Oct-Dec {fy.split('-')[0]}"},
    "Q4": {"income": "q4_income", "approve_date": "q4_approve_date", "period_fn": lambda fy: f"Jan-Mar {fy.split('-')[1]}"},
}

REPORT_NAMES = {
    "state": "STATE_LAKHPATI_QUARTERLY_INCOME_REPORT",
    "district": "DISTRICT_LAKHPATI_QUARTERLY_INCOME_REPORT",
}


class QuarterlyIncomeTransformer(BaseTransformer):
    def __init__(self, settings: Settings) -> None:
        super().__init__(settings)

    def transform(self, df: pd.DataFrame, context: GeoContext) -> dict:
        level = context.level
        report_name = REPORT_NAMES.get(level, f"{level.upper()}_LAKHPATI_QUARTERLY_INCOME_REPORT")
        total_members = int(df["member_code"].nunique())

        data = []
        for q_label, q_info in QUARTER_MAP.items():
            income_col = q_info["income"]
            approve_col = q_info["approve_date"]

            income_series = df[income_col] if income_col in df.columns else pd.Series(0.0, index=df.index)
            approve_series = df[approve_col] if approve_col in df.columns else pd.Series(None, index=df.index)

            total_income = float(income_series.sum())
            reported_mask = (income_series > 0) | approve_series.notna()
            members_reported = int(reported_mask.sum())
            reported_incomes = income_series[income_series > 0]
            average_income = float(reported_incomes.mean()) if len(reported_incomes) > 0 else 0.0
            approved_records = int(approve_series.notna().sum())
            approval_completion_percent = (approved_records / total_members * 100) if total_members > 0 else 0.0
            pending_records = total_members - approved_records

            # lakhpati_on_track: members whose cumulative income so far × (4/Q) ≥ 100000
            q_num = int(q_label[1])
            cumulative_cols = [QUARTER_MAP[f"Q{i}"]["income"] for i in range(1, q_num + 1) if f"Q{i}" in QUARTER_MAP]
            available_cum = [c for c in cumulative_cols if c in df.columns]
            if available_cum:
                cum_income = df[available_cum].sum(axis=1)
                projected = cum_income * (4 / q_num)
                lakhpati_on_track = int((projected >= 100_000).sum())
            else:
                lakhpati_on_track = 0

            data.append({
                "quarter": q_label,
                "period": q_info["period_fn"](context.fy),
                "total_income": total_income,
                "members_reported": members_reported,
                "average_income": average_income,
                "approved_records": approved_records,
                "pending_records": pending_records,
                "approval_completion_percent": round(approval_completion_percent, 2),
                "lakhpati_on_track": lakhpati_on_track,
            })

        kpis = {
            "total_members": total_members,
            "total_annual_income": float(df["annual_income"].sum()),
            "average_annual_income": float(df["annual_income"].mean()) if total_members > 0 else 0.0,
        }

        return self.wrap(report_name, context, kpis, data)
