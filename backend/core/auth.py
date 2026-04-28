"""
JWT authentication middleware for the Lakhpati Didi API.

In production, replace the SECRET_KEY with a strong random value stored in
Azure Key Vault or environment secrets — never hardcode in source.

Usage:
    from core.auth import require_auth, optional_auth
    
    @router.get("/protected")
    async def endpoint(user = Depends(require_auth)):
        ...
"""
from __future__ import annotations

import os
import sys
import time
from typing import Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

import base64
import hashlib
import hmac
import json

_bearer = HTTPBearer(auto_error=False)

_DEFAULT_SECRET = "lakhpati-dev-secret-change-in-production"
SECRET_KEY = os.environ.get("JWT_SECRET_KEY", _DEFAULT_SECRET)
ALGORITHM = "HS256"
TOKEN_EXPIRE_HOURS = 8

# Fail fast in production if the default secret is still in use
_app_env = os.environ.get("APP_ENV", "dev")
if _app_env == "prod" and SECRET_KEY == _DEFAULT_SECRET:
    print("FATAL: JWT_SECRET_KEY must be set to a strong random value in production. "
          "Generate one with: python -c \"import secrets; print(secrets.token_hex(32))\"",
          file=sys.stderr)
    sys.exit(1)


def _b64url_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def _b64url_decode(s: str) -> bytes:
    padding = 4 - len(s) % 4
    return base64.urlsafe_b64decode(s + "=" * padding)


def create_token(payload: dict) -> str:
    """Create a signed JWT token."""
    header = _b64url_encode(json.dumps({"alg": ALGORITHM, "typ": "JWT"}).encode())
    payload = {**payload, "iat": int(time.time()), "exp": int(time.time()) + TOKEN_EXPIRE_HOURS * 3600}
    body = _b64url_encode(json.dumps(payload).encode())
    sig_input = f"{header}.{body}".encode()
    sig = hmac.new(SECRET_KEY.encode(), sig_input, hashlib.sha256).digest()
    return f"{header}.{body}.{_b64url_encode(sig)}"


def verify_token(token: str) -> dict:
    """Verify and decode a JWT token. Raises ValueError on failure."""
    try:
        parts = token.split(".")
        if len(parts) != 3:
            raise ValueError("Invalid token format")
        header_b64, body_b64, sig_b64 = parts
        sig_input = f"{header_b64}.{body_b64}".encode()
        expected_sig = hmac.new(SECRET_KEY.encode(), sig_input, hashlib.sha256).digest()
        actual_sig = _b64url_decode(sig_b64)
        if not hmac.compare_digest(expected_sig, actual_sig):
            raise ValueError("Invalid signature")
        payload = json.loads(_b64url_decode(body_b64))
        if payload.get("exp", 0) < time.time():
            raise ValueError("Token expired")
        return payload
    except (ValueError, KeyError, json.JSONDecodeError) as e:
        raise ValueError(f"Token verification failed: {e}") from e


# ---------------------------------------------------------------------------
# FastAPI dependencies
# ---------------------------------------------------------------------------

def require_auth(credentials: Optional[HTTPAuthorizationCredentials] = Depends(_bearer)) -> dict:
    """Require a valid JWT Bearer token. Returns the decoded payload."""
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={"error": {"code": "UNAUTHORIZED", "message": "Authentication required.", "details": {}}},
            headers={"WWW-Authenticate": "Bearer"},
        )
    try:
        return verify_token(credentials.credentials)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={"error": {"code": "INVALID_TOKEN", "message": str(e), "details": {}}},
            headers={"WWW-Authenticate": "Bearer"},
        )


def optional_auth(credentials: Optional[HTTPAuthorizationCredentials] = Depends(_bearer)) -> Optional[dict]:
    """Optionally validate a JWT token. Returns payload or None."""
    if not credentials:
        return None
    try:
        return verify_token(credentials.credentials)
    except ValueError:
        return None
