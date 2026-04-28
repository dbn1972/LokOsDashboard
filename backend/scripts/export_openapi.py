"""Export the FastAPI OpenAPI spec to a JSON file.

Usage:
    DATA_MODE=dummy python scripts/export_openapi.py
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
os.environ.setdefault("DATA_MODE", "dummy")
os.environ.setdefault("DEFAULT_FINANCIAL_YEAR", "2025-2026")
os.environ.setdefault("DEFAULT_QUARTER", "Q4")
os.environ.setdefault("WRITE_TO_BLOB", "false")

from app.main import app

spec = app.openapi()
output_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "openapi.json")
with open(output_path, "w", encoding="utf-8") as f:
    json.dump(spec, f, indent=2, ensure_ascii=False)

print(f"OpenAPI spec written to {output_path}")
print(f"Endpoints: {len(spec.get('paths', {}))}")
