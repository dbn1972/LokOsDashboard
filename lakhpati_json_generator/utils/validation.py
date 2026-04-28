"""Pre-write validation for generated JSON documents."""
from __future__ import annotations

import math
import re
from typing import Any

import numpy as np
import pandas as pd

from lakhpati_json_generator.logger import get_logger

log = get_logger(__name__)

_ISO8601_RE = re.compile(
    r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(Z|[+-]\d{2}:\d{2})$"
)


def _has_nan_or_inf(obj: Any) -> bool:
    """Recursively check for NaN or Infinity values."""
    if isinstance(obj, dict):
        return any(_has_nan_or_inf(v) for v in obj.values())
    if isinstance(obj, list):
        return any(_has_nan_or_inf(item) for item in obj)
    if isinstance(obj, float):
        return math.isnan(obj) or math.isinf(obj)
    if isinstance(obj, np.floating):
        return math.isnan(float(obj)) or math.isinf(float(obj))
    return False


def _has_numpy_types(obj: Any) -> bool:
    """Recursively check for numpy/pandas types."""
    if isinstance(obj, (np.integer, np.floating, np.bool_, np.ndarray)):
        return True
    if obj is pd.NA or obj is pd.NaT:
        return True
    if isinstance(obj, dict):
        return any(_has_numpy_types(v) for v in obj.values())
    if isinstance(obj, list):
        return any(_has_numpy_types(item) for item in obj)
    return False


def validate_document(doc: dict) -> bool:
    """Validate a document before writing.

    Returns True if valid, False otherwise (logs the specific failure reason).
    """
    # 1. meta must exist
    if "meta" not in doc:
        log.error("Validation failed: 'meta' field is missing")
        return False

    # 2. meta.generated_at must be a valid ISO 8601 string
    generated_at = doc["meta"].get("generated_at", "")
    if not isinstance(generated_at, str) or not _ISO8601_RE.match(generated_at):
        log.error("Validation failed: meta.generated_at is not a valid ISO 8601 string: %r", generated_at)
        return False

    # 3. data must be a list
    if "data" not in doc:
        log.error("Validation failed: 'data' field is missing")
        return False
    if not isinstance(doc["data"], (list, dict)):
        log.error("Validation failed: 'data' must be a list or dict, got %s", type(doc["data"]))
        return False

    # 4. KPI values must be numeric
    kpis = doc.get("kpis") or {}
    for key, value in kpis.items():
        if value is not None and not isinstance(value, (int, float, str, bool)):
            log.error("Validation failed: kpis.%s has unexpected type %s: %r", key, type(value).__name__, value)
            return False

    # 5. No NaN or Infinity
    if _has_nan_or_inf(doc):
        log.error("Validation failed: document contains NaN or Infinity values")
        return False

    # 6. No numpy/pandas types
    if _has_numpy_types(doc):
        log.error("Validation failed: document contains numpy/pandas types")
        return False

    return True
