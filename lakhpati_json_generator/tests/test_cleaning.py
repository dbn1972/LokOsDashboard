"""Tests for utils/cleaning.py — Properties 2, 3, 4, 5."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "../.."))

import pytest
import pandas as pd
import numpy as np
from hypothesis import given, settings as h_settings
from hypothesis import strategies as st

from lakhpati_json_generator.utils.cleaning import (
    clean_dataframe, assign_age_group, assign_income_band,
    ALL_INCOME_COLS,
)

AGE_BANDS = {"Below 25", "25-35", "36-45", "46-60", "Above 60", "Unknown"}
INCOME_BANDS = {"Below 50k", "50k-1L", "1L-2L", "2L-5L", "Above 5L"}


def _minimal_df(n=5):
    return pd.DataFrame({
        "member_id": [str(i) for i in range(n)],
        "member_code": [f"M{i:03d}" for i in range(n)],
        "shg_code": ["SHG001"] * n,
        "state_id": ["9"] * n,
        "district_id": ["D001"] * n,
        "block_id": ["B001"] * n,
        "panchayat_id": ["P001"] * n,
        "village_id": ["V001"] * n,
        "age": [25, 35, 45, 55, 65],
        "gender": ["Female"] * n,
        "social_category": ["OBC"] * n,
        "Highest_Education_Level": ["Primary"] * n,
        "active_status": ["Active"] * n,
        "is_lakhpati_verified": [1, 0, 1, 0, 1],
        "is_pld": [1, 1, 0, 0, 1],
        "annual_income": [125000, 80000, None, 50000, 200000],
        "q1_income": [30000, 20000, None, 12000, 50000],
        "q2_income": [30000, 20000, None, 12000, 50000],
        "q3_income": [32000, 20000, None, 13000, 50000],
        "q4_income": [33000, 20000, None, 13000, 50000],
        "quarters_entered": [4, 4, 2, 4, 4],
        "pvtg": [0, 1, 0, 0, 0],
        "pwd": [0, 0, 1, 0, 0],
    })


# ---------------------------------------------------------------------------
# Property 2: Income column null-fill leaves no nulls
# ---------------------------------------------------------------------------

def test_income_null_fill_basic():
    df = _minimal_df()
    clean = clean_dataframe(df)
    for col in ALL_INCOME_COLS:
        assert clean[col].isna().sum() == 0, f"Nulls remain in {col}"
        assert (clean[col] >= 0).all(), f"Negative values in {col}"


# ---------------------------------------------------------------------------
# Property 3: Age band assignment is exhaustive and correct
# ---------------------------------------------------------------------------

@pytest.mark.parametrize("age,expected", [
    (10, "Below 25"), (24, "Below 25"),
    (25, "25-35"), (35, "25-35"),
    (36, "36-45"), (45, "36-45"),
    (46, "46-60"), (60, "46-60"),
    (61, "Above 60"), (100, "Above 60"),
    (None, "Unknown"), ("abc", "Unknown"), (-1, "Unknown"),
])
def test_age_group_examples(age, expected):
    assert assign_age_group(age) == expected


@given(st.one_of(st.integers(min_value=-1000, max_value=1000), st.floats(allow_nan=True), st.none()))
@h_settings(max_examples=200)
def test_age_group_exhaustive(age):
    result = assign_age_group(age)
    assert result in AGE_BANDS


# ---------------------------------------------------------------------------
# Property 4: Income band assignment is exhaustive and correct
# ---------------------------------------------------------------------------

@pytest.mark.parametrize("income,expected", [
    (0, "Below 50k"), (49999, "Below 50k"),
    (50000, "50k-1L"), (99999, "50k-1L"),
    (100000, "1L-2L"), (199999, "1L-2L"),
    (200000, "2L-5L"), (499999, "2L-5L"),
    (500000, "Above 5L"), (1000000, "Above 5L"),
])
def test_income_band_examples(income, expected):
    assert assign_income_band(income) == expected


@given(st.floats(min_value=0, max_value=1e8, allow_nan=False, allow_infinity=False))
@h_settings(max_examples=200)
def test_income_band_exhaustive(income):
    result = assign_income_band(income)
    assert result in INCOME_BANDS


# ---------------------------------------------------------------------------
# Property 5: Boolean flag derivations match their definitions
# ---------------------------------------------------------------------------

def test_boolean_flags():
    df = _minimal_df()
    clean = clean_dataframe(df)
    for _, row in clean.iterrows():
        assert row["is_income_lakhpati"] == (row["annual_income"] >= 100000)
        assert row["is_verified_lakhpati"] == (row.get("is_lakhpati_verified", 0) == 1 or False)
        assert row["is_potential_lakhpati"] == (row.get("is_pld", 0) == 1 or False)
