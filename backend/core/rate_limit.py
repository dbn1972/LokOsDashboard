"""
Simple in-memory sliding-window rate limiter.
For production, replace with Redis-backed slowapi or Azure API Management.
"""
from __future__ import annotations
import time
from collections import defaultdict, deque
from fastapi import Request, HTTPException


class RateLimiter:
    def __init__(self, max_requests: int = 60, window_seconds: int = 60) -> None:
        self.max_requests = max_requests
        self.window = window_seconds
        self._buckets: dict[str, deque] = defaultdict(deque)

    def check(self, key: str) -> None:
        now = time.monotonic()
        bucket = self._buckets[key]
        # Remove timestamps outside the window
        while bucket and bucket[0] < now - self.window:
            bucket.popleft()
        if len(bucket) >= self.max_requests:
            raise HTTPException(
                status_code=429,
                detail={"error": {"code": "RATE_LIMITED", "message": "Too many requests. Please slow down.", "details": {}}},
            )
        bucket.append(now)


# Singleton — 120 requests per minute per IP
_limiter = RateLimiter(max_requests=120, window_seconds=60)


def get_client_ip(request: Request) -> str:
    forwarded = request.headers.get("X-Forwarded-For")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def rate_limit(request: Request) -> None:
    """FastAPI dependency — raises 429 if limit exceeded."""
    _limiter.check(get_client_ip(request))
