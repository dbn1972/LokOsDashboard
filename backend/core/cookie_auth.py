"""
Cookie-based auth helpers for production deployments.

When USE_COOKIE_AUTH=true, the backend sets an httpOnly cookie instead of
returning the token in the response body. The frontend reads the cookie
automatically — no localStorage required.

This is more secure than localStorage (immune to XSS token theft).
Enable in production by setting USE_COOKIE_AUTH=true in environment.
"""
from __future__ import annotations

import os
from fastapi import Response

COOKIE_NAME = "lakhpati_auth"
USE_COOKIE_AUTH = os.environ.get("USE_COOKIE_AUTH", "false").lower() == "true"
COOKIE_SECURE = os.environ.get("APP_ENV", "dev") == "prod"
COOKIE_SAMESITE = "strict"
COOKIE_MAX_AGE = 8 * 3600  # 8 hours


def set_auth_cookie(response: Response, token: str) -> None:
    """Set the JWT as an httpOnly cookie on the response."""
    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite=COOKIE_SAMESITE,
        max_age=COOKIE_MAX_AGE,
        path="/",
    )


def clear_auth_cookie(response: Response) -> None:
    """Clear the auth cookie on logout."""
    response.delete_cookie(key=COOKIE_NAME, path="/")
