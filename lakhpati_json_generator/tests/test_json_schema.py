"""Tests for utils/json_utils.py and utils/validation.py — Properties 9, 10, 12."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "../.."))

import math
import pytest
import numpy as np
import pandas as pd
from hypothesis import given, settings as h_settings
from hypothesis import strategies as st

from lakhpati_json_generator.utils.json_utils import clean_doc
from lakhpati_json_generator.utils.validation import validate_document
from lakhpati_json_generator.utils.date_utils import utc_now_iso


def _valid_doc(data=None):
    return {
        "meta": {
            "dashboard": "lakhpati_dashboard",
            "report_name": "TEST",
            "financial_year": "2025-2026",
            "quarter": "Q4",
            "level": "state",
            "state_code": "UP",
            "generated_at": utc_now_iso(),
            "source": "dummy",
            "schema_version": "1.0",
        },
        "kpis": {"total_members": 100, "average_income": 85000.0},
        "data": data if data is not None else [],
    }


# ---------------------------------------------------------------------------
# Property 9: NaN and Infinity values are eliminated after cleanup
# ---------------------------------------------------------------------------

def test_clean_doc_nan():
    doc = {"a": float("nan"), "b": [float("inf"), float("-inf")], "c": {"d": float("nan")}}
    result = clean_doc(doc)
    assert result["a"] is None
    assert result["b"][0] is None
    assert result["b"][1] is None
    assert result["c"]["d"] is None


@given(st.floats())
@h_settings(max_examples=200)
def test_clean_doc_float_no_nan_inf(f):
    result = clean_doc({"v": f})
    v = result["v"]
    if v is not None:
        assert not math.isnan(v)
        assert not math.isinf(v)


# ---------------------------------------------------------------------------
# Property 10: All numpy/pandas types are converted to native Python types
# ---------------------------------------------------------------------------

def test_clean_doc_numpy_types():
    doc = {
        "int64": np.int64(42),
        "float32": np.float32(3.14),
        "bool_": np.bool_(True),
        "nested": {"arr": np.array([1, 2, 3])},
        "na": pd.NA,
    }
    result = clean_doc(doc)
    assert isinstance(result["int64"], int)
    assert isinstance(result["float32"], float)
    assert isinstance(result["bool_"], bool)
    assert isinstance(result["nested"]["arr"], list)
    assert result["na"] is None


# ---------------------------------------------------------------------------
# Property 12: Validator correctly classifies valid and invalid documents
# ---------------------------------------------------------------------------

def test_validate_valid_doc():
    assert validate_document(_valid_doc()) is True


def test_validate_missing_meta():
    doc = {"kpis": {}, "data": []}
    assert validate_document(doc) is False


def test_validate_missing_data():
    doc = _valid_doc()
    del doc["data"]
    assert validate_document(doc) is False


def test_validate_nan_in_kpis():
    doc = _valid_doc()
    doc["kpis"]["bad"] = float("nan")
    assert validate_document(doc) is False


def test_validate_numpy_type_in_kpis():
    doc = _valid_doc()
    doc["kpis"]["total_members"] = np.int64(100)
    assert validate_document(doc) is False


def test_validate_invalid_generated_at():
    doc = _valid_doc()
    doc["meta"]["generated_at"] = "not-a-date"
    assert validate_document(doc) is False


def test_validate_data_is_list():
    doc = _valid_doc(data=[{"a": 1}])
    assert validate_document(doc) is True


def test_validate_data_is_dict():
    doc = _valid_doc(data={"key": "value"})
    assert validate_document(doc) is True
