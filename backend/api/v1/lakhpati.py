from __future__ import annotations
import math
from datetime import datetime, timezone
from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import JSONResponse

from core.config import settings
from core.auth import optional_auth
from core.exceptions import (
    InvalidLevelError,
    InvalidPageError,
    MissingParameterError,
    ReportNotFoundError,
)
from services.path_resolver import VALID_LEVELS, PathResolver

router = APIRouter(tags=["lakhpati"])

VALID_OVERVIEW_LEVELS = ["national", "state", "district", "block", "panchayat", "village"]
VALID_LIVELIHOOD_LEVELS = ["state", "district", "block"]
VALID_SOCIAL_LEVELS = ["state", "district"]
VALID_INCOME_LEVELS = ["state"]


def get_report_service():
    from app.main import get_report_service as _get
    return _get()


def _enforce_state_scope(user: Optional[dict], requested_state_code: Optional[str]) -> None:
    """Enforce geographic scope based on user role.
    
    - national role: can access any state
    - state role: can only access their assigned stateCode
    - district/block role: can only access their assigned state
    - None (unauthenticated): allowed in dummy/dev mode only
    """
    if user is None:
        return  # unauthenticated allowed in dev/dummy mode
    role = user.get("role", "national")
    if role == "national":
        return
    user_state = user.get("stateCode") or user.get("state_code")
    if user_state and requested_state_code and user_state != requested_state_code:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={"error": {
                "code": "ACCESS_RESTRICTED",
                "message": f"Your account is restricted to state {user_state}.",
                "details": {"your_state": user_state, "requested_state": requested_state_code},
            }},
        )

def get_resolver() -> PathResolver:
    return PathResolver(base_prefix=settings.BLOB_BASE_PREFIX)


def _now() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def _build_meta(
    report_name: str,
    fy: str | None,
    quarter: str | None,
    level: str,
    state_code: str | None = None,
) -> dict:
    return {
        "dashboard": "lakhpati_dashboard",
        "report_name": report_name,
        "financial_year": fy or "",
        "quarter": quarter or "",
        "level": level,
        "state_code": state_code,
        "generated_at": _now(),
        "schema_version": "1.0",
    }


def _wrap(data: dict, report_name: str, fy: str | None, quarter: str | None, level: str, state_code: str | None = None) -> dict:
    """Wrap raw blob JSON in standard envelope, or pass through if already wrapped."""
    if "meta" in data:
        return data
    return {
        "meta": _build_meta(report_name, fy, quarter, level, state_code),
        "kpis": data.get("kpis"),
        "data": data.get("data", []),
    }


from core.auth import optional_auth

# ---------------------------------------------------------------------------
# Metadata
# ---------------------------------------------------------------------------
@router.get("/metadata")
async def get_metadata(
    fy: Optional[str] = Query(None),
    quarter: Optional[str] = Query(None),
    svc=Depends(get_report_service),
    resolver: PathResolver = Depends(get_resolver),
    _user: Optional[dict] = Depends(optional_auth),
):
    blob_path = resolver.resolve_metadata(fy, quarter)
    data = await svc.get(blob_path)
    return _wrap(data, "DASHBOARD_METADATA", fy, quarter, "national")


# ---------------------------------------------------------------------------
# Filters
# ---------------------------------------------------------------------------
@router.get("/filters")
async def get_filters(
    fy: Optional[str] = Query(None),
    quarter: Optional[str] = Query(None),
    svc=Depends(get_report_service),
    resolver: PathResolver = Depends(get_resolver),
):
    blob_path = resolver.resolve_filter_master(fy, quarter)
    data = await svc.get(blob_path)
    return _wrap(data, "FILTER_MASTER", fy, quarter, "national")


# ---------------------------------------------------------------------------
# Overview
# ---------------------------------------------------------------------------
@router.get("/overview")
async def get_overview(
    fy: str = Query(...),
    quarter: str = Query(...),
    level: str = Query(...),
    state_code: Optional[str] = Query(None),
    district_id: Optional[str] = Query(None),
    block_id: Optional[str] = Query(None),
    panchayat_id: Optional[str] = Query(None),
    svc=Depends(get_report_service),
    resolver: PathResolver = Depends(get_resolver),
):
    if level not in VALID_OVERVIEW_LEVELS:
        raise InvalidLevelError(level=level, valid_levels=VALID_OVERVIEW_LEVELS)

    # Validate required geo params per level
    if level != "national" and not state_code:
        raise MissingParameterError(param_name="state_code", level=level)
    if level in ("block", "panchayat", "village") and not district_id:
        raise MissingParameterError(param_name="district_id", level=level)
    if level in ("block", "panchayat", "village") and not block_id:
        raise MissingParameterError(param_name="block_id", level=level)
    if level in ("panchayat", "village") and not panchayat_id:
        raise MissingParameterError(param_name="panchayat_id", level=level)

    blob_path = resolver.resolve_overview(
        fy=fy, quarter=quarter, level=level,
        state_code=state_code, district_id=district_id,
        block_id=block_id, panchayat_id=panchayat_id,
    )
    data = await svc.get(blob_path)
    prefix = level.upper() + "_LAKHPATI_OVERVIEW_REPORT"
    return _wrap(data, prefix, fy, quarter, level, state_code)


# ---------------------------------------------------------------------------
# Livelihood
# ---------------------------------------------------------------------------
@router.get("/livelihood")
async def get_livelihood(
    fy: str = Query(...),
    quarter: str = Query(...),
    level: str = Query(...),
    state_code: str = Query(...),
    district_id: Optional[str] = Query(None),
    svc=Depends(get_report_service),
    resolver: PathResolver = Depends(get_resolver),
):
    if level not in VALID_LIVELIHOOD_LEVELS:
        raise InvalidLevelError(level=level, valid_levels=VALID_LIVELIHOOD_LEVELS)
    if level == "block" and not district_id:
        raise MissingParameterError(param_name="district_id", level=level)

    blob_path = resolver.resolve_livelihood(
        fy=fy, quarter=quarter, level=level,
        state_code=state_code, district_id=district_id,
    )
    data = await svc.get(blob_path)
    return _wrap(data, f"{level.upper()}_LAKHPATI_LIVELIHOOD_REPORT", fy, quarter, level, state_code)


# ---------------------------------------------------------------------------
# Social Inclusion
# ---------------------------------------------------------------------------
@router.get("/social-inclusion")
async def get_social_inclusion(
    fy: str = Query(...),
    quarter: str = Query(...),
    level: str = Query(...),
    state_code: str = Query(...),
    district_id: Optional[str] = Query(None),
    svc=Depends(get_report_service),
    resolver: PathResolver = Depends(get_resolver),
):
    if level not in VALID_SOCIAL_LEVELS:
        raise InvalidLevelError(level=level, valid_levels=VALID_SOCIAL_LEVELS)

    blob_path = resolver.resolve_social_inclusion(
        fy=fy, quarter=quarter, state_code=state_code, district_id=district_id,
    )
    data = await svc.get(blob_path)
    return _wrap(data, "DISTRICT_LAKHPATI_SOCIAL_INCLUSION_REPORT", fy, quarter, level, state_code)


# ---------------------------------------------------------------------------
# Quarterly Income
# ---------------------------------------------------------------------------
@router.get("/quarterly-income")
async def get_quarterly_income(
    fy: str = Query(...),
    quarter: str = Query(...),
    level: str = Query(...),
    state_code: str = Query(...),
    district_id: Optional[str] = Query(None),
    svc=Depends(get_report_service),
    resolver: PathResolver = Depends(get_resolver),
):
    valid = ["state", "district"]
    if level not in valid:
        raise InvalidLevelError(level=level, valid_levels=valid)

    blob_path = resolver.resolve_quarterly_income(fy=fy, quarter=quarter, state_code=state_code)
    data = await svc.get(blob_path)
    report_name = f"{level.upper()}_LAKHPATI_QUARTERLY_INCOME_REPORT"
    return _wrap(data, report_name, fy, quarter, level, state_code)


# ---------------------------------------------------------------------------
# Members Search
# ---------------------------------------------------------------------------
@router.get("/members")
async def get_members(
    fy: str = Query(...),
    quarter: str = Query(...),
    state_code: str = Query(...),
    district_id: str = Query(...),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    search: Optional[str] = Query(None),
    svc=Depends(get_report_service),
    resolver: PathResolver = Depends(get_resolver),
    user: Optional[dict] = Depends(optional_auth),
):
    _enforce_state_scope(user, state_code)
    blob_path = resolver.resolve_member_search(
        fy=fy, quarter=quarter, state_code=state_code, district_id=district_id,
    )
    raw = await svc.get(blob_path)
    all_members: list[dict] = raw.get("data", raw) if isinstance(raw, dict) else raw

    # Apply search filter
    if search:
        q = search.lower()
        all_members = [
            m for m in all_members
            if q in str(m.get("member_name", "")).lower()
            or q in str(m.get("member_code", "")).lower()
        ]

    total_records = len(all_members)
    total_pages = max(1, math.ceil(total_records / page_size))

    if page > total_pages and total_records > 0:
        raise InvalidPageError(page=page, total_pages=total_pages)

    start = (page - 1) * page_size
    end = start + page_size
    page_data = all_members[start:end]

    return {
        "meta": _build_meta("MEMBER_LAKHPATI_SEARCH_INDEX", fy, quarter, "district", state_code),
        "pagination": {
            "page": page,
            "page_size": page_size,
            "total_records": total_records,
            "total_pages": total_pages,
        },
        "data": page_data,
    }


# ---------------------------------------------------------------------------
# Member Detail
# ---------------------------------------------------------------------------
@router.get("/members/{member_code}")
async def get_member_detail(
    member_code: str,
    fy: str = Query(...),
    quarter: str = Query(...),
    state_code: str = Query(...),
    district_id: str = Query(...),
    svc=Depends(get_report_service),
    resolver: PathResolver = Depends(get_resolver),
):
    blob_path = resolver.resolve_member_detail(
        fy=fy, quarter=quarter, state_code=state_code,
        district_id=district_id, member_code=member_code,
    )
    try:
        data = await svc.get(blob_path)
    except ReportNotFoundError:
        return JSONResponse(
            status_code=404,
            content={
                "error": {
                    "code": "MEMBER_NOT_FOUND",
                    "message": f"Member '{member_code}' not found.",
                    "details": {"member_code": member_code},
                }
            },
        )
    return _wrap(data, f"MEMBER_{member_code}", fy, quarter, "member", state_code)


# ---------------------------------------------------------------------------
# Raw Report (debug only)
# ---------------------------------------------------------------------------
@router.get("/report/raw")
async def get_raw_report(
    path: str = Query(...),
    svc=Depends(get_report_service),
):
    if not settings.ENABLE_RAW_REPORT_ENDPOINT:
        return JSONResponse(
            status_code=404,
            content={"error": {"code": "ENDPOINT_DISABLED", "message": "Raw report endpoint is disabled.", "details": {}}},
        )
    data = await svc.get(path)
    return data
