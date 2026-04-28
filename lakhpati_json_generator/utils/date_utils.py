"""Date and time utilities."""
from __future__ import annotations

from datetime import datetime, timezone


def utc_now_iso() -> str:
    """Return current UTC time as ISO 8601 string, e.g. '2026-04-27T00:00:00Z'."""
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def fy_period_label(fy: str, quarter: str) -> str:
    """Return a human-readable label for a financial year and quarter.

    Examples:
        fy_period_label("2025-2026", "Q4") -> "FY 2025-26 Q4 (Jan-Mar 2026)"
    """
    quarter_labels = {
        "Q1": "Apr-Jun",
        "Q2": "Jul-Sep",
        "Q3": "Oct-Dec",
        "Q4": "Jan-Mar",
    }
    # Derive the calendar year for the quarter
    try:
        start_year = int(fy.split("-")[0])
        end_year = int(fy.split("-")[1])
    except (IndexError, ValueError):
        return f"FY {fy} {quarter}"

    cal_year = start_year if quarter in ("Q1", "Q2", "Q3") else end_year
    months = quarter_labels.get(quarter, quarter)
    short_fy = f"{str(start_year)[-2:]}-{str(end_year)[-2:]}"
    return f"FY {short_fy} {quarter} ({months} {cal_year})"
