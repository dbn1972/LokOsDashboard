"""JSON serialisation utilities: NaN cleanup, type conversion, local file writer."""
from __future__ import annotations

import json
import math
import os
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd


def _convert_value(v: Any) -> Any:
    """Convert a single value to a JSON-safe native Python type."""
    # pandas NA / NaT
    if v is pd.NA or v is pd.NaT:
        return None
    # numpy integer types
    if isinstance(v, np.integer):
        return int(v)
    # numpy float types
    if isinstance(v, np.floating):
        f = float(v)
        if math.isnan(f) or math.isinf(f):
            return None
        return f
    # numpy bool
    if isinstance(v, np.bool_):
        return bool(v)
    # numpy array
    if isinstance(v, np.ndarray):
        return [_convert_value(x) for x in v.tolist()]
    # Python float NaN / Inf
    if isinstance(v, float):
        if math.isnan(v) or math.isinf(v):
            return None
        return v
    return v


def clean_doc(doc: Any) -> Any:
    """Recursively clean a document, converting all numpy/pandas types to
    native Python and replacing NaN/Infinity with None.
    """
    if isinstance(doc, dict):
        return {k: clean_doc(v) for k, v in doc.items()}
    if isinstance(doc, list):
        return [clean_doc(item) for item in doc]
    return _convert_value(doc)


def to_compact_json(doc: dict) -> str:
    """Serialise a document to compact JSON (no indentation) for Blob upload."""
    return json.dumps(clean_doc(doc), ensure_ascii=False, separators=(",", ":"))


def to_pretty_json(doc: dict) -> str:
    """Serialise a document to pretty-printed JSON (2-space indent) for local files."""
    return json.dumps(clean_doc(doc), ensure_ascii=False, indent=2)


class LocalWriter:
    """Writes JSON files to the local filesystem mirroring the blob path structure."""

    def __init__(self, base_dir: str) -> None:
        self.base_dir = Path(base_dir)

    def write(self, blob_path: str, doc: dict) -> Path:
        """Write doc as pretty JSON to base_dir/blob_path.

        Creates parent directories as needed.
        Returns the Path of the written file.
        """
        # Strip leading blob prefix segments that are already in base_dir
        local_path = self.base_dir / blob_path
        local_path.parent.mkdir(parents=True, exist_ok=True)
        local_path.write_text(to_pretty_json(doc), encoding="utf-8")
        return local_path
