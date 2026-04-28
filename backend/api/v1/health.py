from __future__ import annotations
from datetime import datetime, timezone

from fastapi import APIRouter, Depends

from core.config import Settings

router = APIRouter(tags=["health"])


def get_settings() -> Settings:
    from core.config import settings
    return settings


@router.get("/health")
async def health_check(settings: Settings = Depends(get_settings)):
    return {
        "status": "ok",
        "service": "lakhpati-dashboard-api",
        "app_env": settings.APP_ENV,
        "data_mode": settings.DATA_MODE,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
