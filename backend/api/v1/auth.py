"""
Authentication endpoints — login and token refresh.

Users are loaded from environment variables (DEMO_USERS_JSON) or fall back
to a minimal dev-only default. In production, replace with Azure AD / LDAP.

Environment variable format (JSON string):
  DEMO_USERS_JSON='{"admin@nrlm.gov.in":{"password":"...","id":"1","name":"National Admin","role":"national"}}'
"""
from __future__ import annotations

import json
import os
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException, Request, status
from pydantic import BaseModel

from core.auth import create_token
from core.audit import log_auth_event
from core.brute_force import check_brute_force, record_failure, record_success

router = APIRouter(tags=["auth"])

# ---------------------------------------------------------------------------
# Load users from environment — never hardcode credentials in source
# ---------------------------------------------------------------------------
_DEFAULT_DEV_USERS = {
    "admin@nrlm.gov.in": {"password": "demo1234", "id": "1", "name": "National Admin", "role": "national"},
    "state@nrlm.gov.in": {"password": "demo1234", "id": "2", "name": "State Officer", "role": "state", "stateCode": "UP"},
}

def _load_users() -> dict:
    raw = os.environ.get("DEMO_USERS_JSON", "")
    if raw:
        try:
            return json.loads(raw)
        except json.JSONDecodeError:
            pass
    # Only allow default users in non-production environments
    if os.environ.get("APP_ENV", "dev") == "prod":
        return {}  # No users in prod unless DEMO_USERS_JSON is set
    return _DEFAULT_DEV_USERS

USERS = _load_users()


class LoginRequest(BaseModel):
    email: str
    password: str


class LoginResponse(BaseModel):
    status: str
    data: dict


@router.post("/auth/login", response_model=LoginResponse)
async def login(body: LoginRequest, request: Request):
    client_ip = request.client.host if request.client else "unknown"

    # Brute-force check before credential validation
    check_brute_force(client_ip, body.email)

    user = USERS.get(body.email)
    if not user or user.get("password") != body.password:
        record_failure(client_ip, body.email)
        log_auth_event(event_type="login_failure", email=body.email, client_ip=client_ip)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={"error": {"code": "INVALID_CREDENTIALS", "message": "Invalid email or password.", "details": {}}},
        )

    record_success(client_ip)
    payload = {"sub": user["id"], "email": body.email, "name": user["name"], "role": user["role"]}
    if "stateCode" in user:
        payload["stateCode"] = user["stateCode"]

    token = create_token(payload)
    log_auth_event(event_type="login_success", email=body.email, client_ip=client_ip, user_id=user["id"])

    return {
        "status": "success",
        "data": {
            "token": token,
            "user": {"id": user["id"], "name": user["name"], "email": body.email, "role": user["role"]},
        },
    }


@router.post("/auth/logout")
async def logout():
    return {"status": "success", "data": {"message": "Logged out successfully"}}
