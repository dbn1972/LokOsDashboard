"""Logging setup for the Lakhpati Synapse JSON Generator.

Usage:
    from lakhpati_json_generator.logger import get_logger
    log = get_logger(__name__)
    log.info("Processing state %s", state_code)

IMPORTANT: Never pass SYNAPSE_PASSWORD or AZURE_STORAGE_CONNECTION_STRING
values to any log call. Use SecretStr throughout to prevent accidental leakage.
"""
from __future__ import annotations

import logging
import os

_configured = False


def _configure(log_level: str = "INFO") -> None:
    global _configured
    if _configured:
        return
    level = getattr(logging, log_level.upper(), logging.INFO)
    handler = logging.StreamHandler()
    handler.setFormatter(
        logging.Formatter("%(asctime)s %(levelname)s %(name)s — %(message)s")
    )
    root = logging.getLogger()
    root.handlers = [handler]
    root.setLevel(level)
    _configured = True


def get_logger(name: str, log_level: str | None = None) -> logging.Logger:
    """Return a configured logger.

    log_level defaults to the LOG_LEVEL environment variable (default INFO).
    """
    level = log_level or os.environ.get("LOG_LEVEL", "INFO")
    _configure(level)
    return logging.getLogger(name)
