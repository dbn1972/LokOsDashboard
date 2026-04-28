"""
CSRF protection utilities.

For GET-only APIs, CSRF risk is low. This module provides a CSRF token
endpoint for future POST/PUT/DELETE operations.

Usage:
    1. Frontend calls GET /api/v1/csrf-token to get a token
    2. Frontend includes X-CSRF-Token header on all state-changing requests
    3. Backend validates the token via validate_csrf_token dependency
"""
from __future__ import annotations

import secrets
import time
from fastapi import HTTPException, Request, status

# In-memory token store — replace with Redis in production
_tokens: dict[str, float] = {}
TOKEN_TTL = 3600  # 1 hour


def generate_csrf_token() -> str:
    token = secrets.token_urlsafe(32)
    _tokens[token] = time.monotonic() + TOKEN_TTL
    return token


def validate_csrf_token(request: Request) -> None:
    """Validate X-CSRF-Token header. Call as a dependency on POST/PUT/DELETE routes."""
    token = request.headers.get("X-CSRF-Token")
    if not token:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={"error": {"code": "CSRF_MISSING", "message": "X-CSRF-Token header required.", "details": {}}},
        )
    expiry = _tokens.get(token)
    if not expiry or expiry < time.monotonic():
        _tokens.pop(token, None)
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={"error": {"code": "CSRF_INVALID", "message": "Invalid or expired CSRF token.", "details": {}}},
        )
