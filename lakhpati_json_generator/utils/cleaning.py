"""Data cleaning and standardisation for Lakhpati Didi flat tables."""
from __future__ import annotations

import pandas as pd
import numpy as np

# ---------------------------------------------------------------------------
# State ID → State Code mapping (Indian states and UTs)
# ---------------------------------------------------------------------------
STATE_ID_TO_CODE: dict[str, str] = {
    "1": "JK", "2": "HP", "3": "PB", "4": "CH", "5": "UT",
    "6": "HR", "7": "DL", "8": "RJ", "9": "UP", "10": "BR",
    "11": "SK", "12": "AR", "13": "NL", "14": "MN", "15": "MZ",
    "16": "TR", "17": "ML", "18": "AS", "19": "WB", "20": "JH",
    "21": "OD", "22": "CG", "23": "MP", "24": "GJ", "25": "DD",
    "26": "DN", "27": "MH", "28": "AP", "29": "KA", "30": "GA",
    "31": "LD", "32": "KL", "33": "TN", "34": "PY", "35": "AN",
    "36": "TG", "37": "AP",  # Andhra Pradesh (new code)
    "38": "LA",
}

# ---------------------------------------------------------------------------
# Income columns
# ---------------------------------------------------------------------------
INCOME_COLS = ["q1_income", "q2_income", "q3_income", "q4_income", "annual_income"]

LIVELIHOOD_INCOME_PREFIXES = [
    "ah", "af", "cb", "ntfp", "manufacturing", "trading",
    "services", "wages", "regular_source",
]

LIVELIHOOD_INCOME_COLS = [
    f"{prefix}_q{q}_income"
    for prefix in LIVELIHOOD_INCOME_PREFIXES
    for q in range(1, 5)
]

ALL_INCOME_COLS = INCOME_COLS + LIVELIHOOD_INCOME_COLS

# ---------------------------------------------------------------------------
# Normalisation maps
# ---------------------------------------------------------------------------
GENDER_MAP: dict[str, str] = {
    "m": "Male", "male": "Male", "1": "Male",
    "f": "Female", "female": "Female", "2": "Female",
    "o": "Other", "other": "Other", "3": "Other",
}

SOCIAL_CATEGORY_MAP: dict[str, str] = {
    "sc": "SC", "scheduled caste": "SC",
    "st": "ST", "scheduled tribe": "ST",
    "obc": "OBC", "other backward class": "OBC",
    "general": "General", "gen": "General", "ur": "General",
}


def _normalise(value: str, mapping: dict[str, str], default: str = "Unknown") -> str:
    if pd.isna(value):
        return default
    return mapping.get(str(value).strip().lower(), default)


def assign_age_group(age) -> str:
    """Map a raw age value to a canonical age band string."""
    try:
        a = float(age)
        if a < 0 or pd.isna(a):
            return "Unknown"
        if a < 25:
            return "Below 25"
        if a < 36:
            return "25-35"
        if a < 46:
            return "36-45"
        if a < 61:
            return "46-60"
        return "Above 60"
    except (TypeError, ValueError):
        return "Unknown"


def assign_income_band(income) -> str:
    """Map an annual income value to a canonical income band string."""
    try:
        v = float(income)
        if v < 50_000:
            return "Below 50k"
        if v < 100_000:
            return "50k-1L"
        if v < 200_000:
            return "1L-2L"
        if v < 500_000:
            return "2L-5L"
        return "Above 5L"
    except (TypeError, ValueError):
        return "Below 50k"


def clean_dataframe(df: pd.DataFrame) -> pd.DataFrame:
    """Clean and standardise a raw FY flat table DataFrame.

    Returns a new DataFrame with:
    - ID columns cast to str
    - Income nulls filled with 0
    - state_code derived from state_id
    - Normalised gender and social_category
    - age_group and income_band columns
    - Boolean flag columns: is_income_lakhpati, is_verified_lakhpati, is_potential_lakhpati
    """
    df = df.copy()

    # 1. Cast ID columns to str
    id_cols = ["state_id", "district_id", "block_id", "panchayat_id", "village_id", "member_id"]
    for col in id_cols:
        if col in df.columns:
            df[col] = df[col].fillna("").astype(str).str.strip()

    # 2. Fill income nulls with 0
    for col in ALL_INCOME_COLS:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors="coerce").fillna(0.0)
        else:
            df[col] = 0.0

    # 3. Derive state_code from state_id
    if "state_code" not in df.columns:
        df["state_code"] = df["state_id"].map(STATE_ID_TO_CODE).fillna("XX")
    else:
        df["state_code"] = df["state_code"].fillna(
            df["state_id"].map(STATE_ID_TO_CODE).fillna("XX")
        )

    # 4. Normalise gender
    if "gender" in df.columns:
        df["gender"] = df["gender"].apply(lambda v: _normalise(v, GENDER_MAP))
    else:
        df["gender"] = "Unknown"

    # 5. Normalise social_category
    if "social_category" in df.columns:
        df["social_category"] = df["social_category"].apply(
            lambda v: _normalise(v, SOCIAL_CATEGORY_MAP)
        )
    else:
        df["social_category"] = "Unknown"

    # 6. Age group
    age_col = "age" if "age" in df.columns else None
    df["age_group"] = df[age_col].apply(assign_age_group) if age_col else "Unknown"

    # 7. Income band
    df["income_band"] = df["annual_income"].apply(assign_income_band)

    # 8. Boolean derived fields
    df["is_income_lakhpati"] = df["annual_income"] >= 100_000
    df["is_verified_lakhpati"] = df.get("is_lakhpati_verified", pd.Series(0, index=df.index)).fillna(0).astype(int) == 1
    df["is_potential_lakhpati"] = df.get("is_pld", pd.Series(0, index=df.index)).fillna(0).astype(int) == 1

    # Ensure pvtg and pwd are int
    for flag in ("pvtg", "pwd"):
        if flag in df.columns:
            df[flag] = pd.to_numeric(df[flag], errors="coerce").fillna(0).astype(int)
        else:
            df[flag] = 0

    # Ensure quarters_entered is numeric
    if "quarters_entered" in df.columns:
        df["quarters_entered"] = pd.to_numeric(df["quarters_entered"], errors="coerce").fillna(0).astype(int)
    else:
        df["quarters_entered"] = 0

    return df
