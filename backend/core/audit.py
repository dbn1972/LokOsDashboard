"""
API access audit logger.

Writes structured audit events for security-sensitive operations.
In production, route these to Azure Monitor, SIEM, or a dedicated audit table.
"""
from __future__ import annotations

import json
import logging
from datetime import datetime, timezone
from typing import Optional

_audit_log = logging.getLogger("audit")


def log_access(
    *,
    method: str,
    path: str,
    user_id: Optional[str],
    user_role: Optional[str],
    state_code: Optional[str],
    status_code: int,
    client_ip: str,
    duration_ms: int,
) -> None:
    """Log an API access event."""
    event = {
        "ts": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "event": "api_access",
        "method": method,
        "path": path,
        "user_id": user_id,
        "user_role": user_role,
        "state_code": state_code,
        "status_code": status_code,
        "client_ip": client_ip,
        "duration_ms": duration_ms,
    }
    _audit_log.info(json.dumps(event, ensure_ascii=False))


def log_auth_event(
    *,
    event_type: str,  # login_success | login_failure | logout
    email: str,
    client_ip: str,
    user_id: Optional[str] = None,
) -> None:
    """Log an authentication event."""
    event = {
        "ts": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "event": event_type,
        "email": email,
        "user_id": user_id,
        "client_ip": client_ip,
    }
    _audit_log.info(json.dumps(event, ensure_ascii=False))
