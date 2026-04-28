"""Base transformer and GeoContext dataclass."""
from __future__ import annotations

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Any, Optional

import pandas as pd

from lakhpati_json_generator.config import Settings
from lakhpati_json_generator.utils.date_utils import utc_now_iso


@dataclass
class GeoContext:
    fy: str
    quarter: str
    level: str
    state_code: Optional[str] = None
    district_id: Optional[str] = None
    block_id: Optional[str] = None
    panchayat_id: Optional[str] = None


class BaseTransformer(ABC):
    """All transformers share this interface."""

    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    @abstractmethod
    def transform(self, df: pd.DataFrame, context: GeoContext) -> dict:
        """Accept a pre-filtered DataFrame and geographic context.
        Return a JSON-serialisable dict (envelope already applied via self.wrap()).
        """

    def wrap(
        self,
        report_name: str,
        context: GeoContext,
        kpis: Optional[dict],
        data: Any,
    ) -> dict:
        """Apply the standard JSON envelope."""
        source = "dummy" if self.settings.dummy_mode else "azure_synapse"
        return {
            "meta": {
                "dashboard": "lakhpati_dashboard",
                "report_name": report_name,
                "financial_year": context.fy,
                "quarter": context.quarter,
                "level": context.level,
                "state_code": context.state_code,
                "generated_at": utc_now_iso(),
                "source": source,
                "schema_version": self.settings.schema_version,
            },
            "kpis": kpis,
            "data": data,
        }
