"""
Simple in-process metrics endpoint.
Returns request counts, error counts, and uptime.
Not a replacement for Prometheus/Azure Monitor — use those in production.
"""
from __future__ import annotations
import time
from datetime import datetime, timezone
from fastapi import APIRouter

router = APIRouter(tags=["metrics"])

_start_time = time.monotonic()
_counters: dict[str, int] = {
    "requests_total": 0,
    "errors_4xx": 0,
    "errors_5xx": 0,
}


def increment(key: str) -> None:
    _counters[key] = _counters.get(key, 0) + 1


@router.get("/metrics")
async def get_metrics():
    uptime_seconds = int(time.monotonic() - _start_time)
    return {
        "uptime_seconds": uptime_seconds,
        "started_at": datetime.fromtimestamp(
            time.time() - uptime_seconds, tz=timezone.utc
        ).isoformat(),
        "counters": _counters,
    }
