"""
Brute-force protection for login endpoint.

Tracks failed login attempts per IP. Locks out after MAX_ATTEMPTS
within WINDOW_SECONDS. Resets on successful login.

For production, replace with Redis-backed storage.
"""
from __future__ import annotations

import time
from collections import defaultdict
from fastapi import HTTPException, status

MAX_ATTEMPTS = 5
WINDOW_SECONDS = 900  # 15 minutes
LOCKOUT_SECONDS = 900  # 15 minutes

# {ip: [(timestamp, email), ...]}
_attempts: dict[str, list[tuple[float, str]]] = defaultdict(list)
# {ip: lockout_until}
_lockouts: dict[str, float] = {}


def check_brute_force(ip: str, email: str) -> None:
    """Raise 429 if the IP is locked out. Call before validating credentials."""
    now = time.monotonic()

    # Check lockout
    if ip in _lockouts and _lockouts[ip] > now:
        remaining = int(_lockouts[ip] - now)
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail={"error": {
                "code": "ACCOUNT_LOCKED",
                "message": f"Too many failed attempts. Try again in {remaining} seconds.",
                "details": {"retry_after_seconds": remaining},
            }},
        )

    # Clean old attempts outside window
    _attempts[ip] = [(t, e) for t, e in _attempts[ip] if now - t < WINDOW_SECONDS]


def record_failure(ip: str, email: str) -> None:
    """Record a failed login attempt. Lock out if threshold exceeded."""
    now = time.monotonic()
    _attempts[ip].append((now, email))
    if len(_attempts[ip]) >= MAX_ATTEMPTS:
        _lockouts[ip] = now + LOCKOUT_SECONDS
        _attempts[ip] = []


def record_success(ip: str) -> None:
    """Clear failed attempts on successful login."""
    _attempts.pop(ip, None)
    _lockouts.pop(ip, None)
