from __future__ import annotations
from typing import Any
from pydantic import BaseModel, Field


class MetaField(BaseModel):
    dashboard: str = "lakhpati_dashboard"
    report_name: str
    financial_year: str
    quarter: str
    level: str
    state_code: str | None = None
    generated_at: str  # ISO 8601 UTC
    schema_version: str = "1.0"


class ReportEnvelope(BaseModel):
    meta: MetaField
    kpis: dict[str, Any] | None = None
    data: list[Any] | dict[str, Any] = Field(default_factory=list)


class ErrorDetail(BaseModel):
    code: str
    message: str
    details: dict[str, Any] = Field(default_factory=dict)


class ErrorEnvelope(BaseModel):
    error: ErrorDetail


class PaginationMeta(BaseModel):
    page: int
    page_size: int
    total_records: int
    total_pages: int


class MembersResponse(BaseModel):
    meta: MetaField
    pagination: PaginationMeta
    data: list[dict[str, Any]]


class MemberDetail(BaseModel):
    # Profile
    member_code: str
    member_name: str
    age: int
    gender: str
    social_category: str
    education: str
    pvtg: bool
    pwd: bool
    # Geography
    state_name: str
    district_name: str
    block_name: str
    panchayat_name: str
    village_name: str
    # SHG
    shg_code: str
    shg_name: str
    # Quarterly income
    q1_income: float
    q2_income: float
    q3_income: float
    q4_income: float
    annual_income: float
    # Livelihood source income
    ah: float = 0.0        # Animal Husbandry
    af: float = 0.0        # Aqua Farming
    cb: float = 0.0        # Crop Based
    ntfp: float = 0.0
    manufacturing: float = 0.0
    trading: float = 0.0
    services: float = 0.0
    wages: float = 0.0
    regular_source: float = 0.0
    # Verification
    is_lakhpati_verified: bool
    is_pld: bool
    pld_approve_date: str | None = None
    active_status: str
