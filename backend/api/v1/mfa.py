"""
MFA (TOTP) endpoints for the Lakhpati Didi API.

Flow:
1. POST /auth/mfa/setup  → returns TOTP secret + QR code URI
2. POST /auth/mfa/verify → verifies a TOTP code, returns a full JWT on success

In production, store the TOTP secret encrypted in a user database.
This implementation stores secrets in-memory (dev/demo only).
"""
from __future__ import annotations

import os
import time
from typing import Optional

import pyotp
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel

from core.auth import create_token, optional_auth

router = APIRouter(tags=["mfa"])

# In-memory TOTP secret store — replace with encrypted DB in production
_mfa_secrets: dict[str, str] = {}

ISSUER = "Lakhpati Didi Dashboard"


class MFASetupResponse(BaseModel):
    secret: str
    totp_uri: str
    qr_hint: str


class MFAVerifyRequest(BaseModel):
    email: str
    code: str
    temp_token: Optional[str] = None


@router.post("/auth/mfa/setup", response_model=MFASetupResponse)
async def setup_mfa(user: dict = Depends(optional_auth)):
    """Generate a TOTP secret for the authenticated user."""
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED,
                            detail={"error": {"code": "UNAUTHORIZED", "message": "Login required.", "details": {}}})
    email = user.get("email", "user")
    secret = pyotp.random_base32()
    _mfa_secrets[email] = secret
    totp = pyotp.TOTP(secret)
    uri = totp.provisioning_uri(name=email, issuer_name=ISSUER)
    return MFASetupResponse(
        secret=secret,
        totp_uri=uri,
        qr_hint=f"Scan this URI with Google Authenticator or Authy: {uri}",
    )


@router.post("/auth/mfa/verify")
async def verify_mfa(body: MFAVerifyRequest):
    """Verify a TOTP code. Returns a full JWT on success."""
    secret = _mfa_secrets.get(body.email)
    if not secret:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST,
                            detail={"error": {"code": "MFA_NOT_SETUP", "message": "MFA not configured for this user.", "details": {}}})
    totp = pyotp.TOTP(secret)
    if not totp.verify(body.code, valid_window=1):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED,
                            detail={"error": {"code": "INVALID_MFA_CODE", "message": "Invalid or expired MFA code.", "details": {}}})
    # Issue a full JWT with mfa_verified=True
    payload = {"sub": body.email, "email": body.email, "mfa_verified": True, "role": "national"}
    token = create_token(payload)
    return {"status": "success", "data": {"token": token, "mfa_verified": True}}


@router.get("/auth/mfa/status")
async def mfa_status(user: dict = Depends(optional_auth)):
    """Check if MFA is configured for the current user."""
    if not user:
        return {"mfa_enabled": False}
    email = user.get("email", "")
    return {"mfa_enabled": email in _mfa_secrets, "email": email}
