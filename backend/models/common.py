from __future__ import annotations
from typing import Literal
from pydantic import BaseModel, Field


VALID_LEVELS = ["national", "state", "district", "block", "panchayat", "village"]
VALID_QUARTERS = ["Q1", "Q2", "Q3", "Q4"]


class OverviewParams(BaseModel):
    fy: str
    quarter: str
    level: str  # validated manually in endpoint to return custom error
    state_code: str | None = None
    district_id: str | None = None
    block_id: str | None = None
    panchayat_id: str | None = None


class LivehoodParams(BaseModel):
    fy: str
    quarter: str
    level: str  # state or district
    state_code: str
    district_id: str | None = None


class SocialInclusionParams(BaseModel):
    fy: str
    quarter: str
    level: str  # state or district
    state_code: str


class QuarterlyIncomeParams(BaseModel):
    fy: str
    quarter: str
    level: str  # state
    state_code: str


class MemberSearchParams(BaseModel):
    fy: str
    quarter: str
    state_code: str
    district_id: str
    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=20, ge=1, le=100)
    search: str | None = None


class MemberDetailParams(BaseModel):
    fy: str
    quarter: str
    state_code: str
    district_id: str


class MetadataParams(BaseModel):
    fy: str | None = None
    quarter: str | None = None


class FilterParams(BaseModel):
    fy: str | None = None
    quarter: str | None = None
