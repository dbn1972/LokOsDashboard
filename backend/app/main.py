from __future__ import annotations
import json
import logging
import logging.config
import time
import re
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from core.config import settings
from core.exceptions import (
    BlobConnectionError,
    InvalidLevelError,
    InvalidPageError,
    MissingParameterError,
    ReportNotFoundError,
)

# ---------------------------------------------------------------------------
# Structured JSON logging
# ---------------------------------------------------------------------------

class JsonFormatter(logging.Formatter):
    """Emit log records as single-line JSON for structured log aggregation."""

    def format(self, record: logging.LogRecord) -> str:
        log: dict = {
            "ts": self.formatTime(record, "%Y-%m-%dT%H:%M:%S"),
            "level": record.levelname,
            "logger": record.name,
            "msg": record.getMessage(),
        }
        if record.exc_info:
            log["exc"] = self.formatException(record.exc_info)
        return json.dumps(log, ensure_ascii=False)


def _configure_logging() -> None:
    handler = logging.StreamHandler()
    handler.setFormatter(JsonFormatter())
    root = logging.getLogger()
    root.handlers = [handler]
    root.setLevel(logging.INFO)


_configure_logging()
logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Singleton ReportService
# ---------------------------------------------------------------------------
_report_service = None


def _build_report_service():
    from services.path_resolver import PathResolver
    from services.report_service import ReportService

    resolver = PathResolver(base_prefix=settings.BLOB_BASE_PREFIX)

    if settings.DATA_MODE == "dummy":
        from services.dummy_reader import DummyReader
        dummy_dir = Path(__file__).parent / "data" / "dummy"
        reader = DummyReader(dummy_dir=dummy_dir, base_prefix=settings.BLOB_BASE_PREFIX)
    else:
        from services.blob_reader import BlobReader
        reader = BlobReader(
            connection_string=settings.AZURE_STORAGE_CONNECTION_STRING,
            container=settings.AZURE_STORAGE_CONTAINER,
        )

    return ReportService(
        reader=reader,
        path_resolver=resolver,
        cache_ttl=settings.CACHE_TTL_SECONDS,
    )


@asynccontextmanager
async def lifespan(app: FastAPI):
    global _report_service
    _report_service = _build_report_service()
    logger.info(f"Lakhpati API started | mode={settings.DATA_MODE} | env={settings.APP_ENV}")
    yield


def get_report_service():
    return _report_service


# ---------------------------------------------------------------------------
# App
# ---------------------------------------------------------------------------
app = FastAPI(
    title="Lakhpati Didi API",
    version="1.0.0",
    description="Backend API for the Lakhpati Didi Dashboard",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_methods=["GET", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)


@app.middleware("http")
async def security_headers_middleware(request: Request, call_next):
    """Add security headers to all responses."""
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"
    if settings.APP_ENV == "prod":
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    return response


@app.middleware("http")
async def input_size_middleware(request: Request, call_next):
    """Reject oversized request bodies to prevent DoS."""
    MAX_BODY_SIZE = 1_048_576  # 1 MB
    content_length = request.headers.get("content-length")
    if content_length and int(content_length) > MAX_BODY_SIZE:
        return JSONResponse(
            status_code=413,
            content={"error": {"code": "PAYLOAD_TOO_LARGE", "message": "Request body too large.", "details": {}}},
        )
    return await call_next(request)


# Request logging middleware
@app.middleware("http")
async def request_logging_middleware(request: Request, call_next):
    start = time.monotonic()
    # Redact sensitive query params
    query = str(request.url.query)
    for param in ("token", "key"):
        query = re.sub(rf"({param}=)[^&]*", rf"\1[REDACTED]", query, flags=re.IGNORECASE)

    # Apply rate limiting to all routes
    from core.rate_limit import _limiter, get_client_ip
    try:
        _limiter.check(get_client_ip(request))
    except Exception:
        from fastapi.responses import JSONResponse as _JR
        return _JR(
            status_code=429,
            content={"error": {"code": "RATE_LIMITED", "message": "Too many requests. Please slow down.", "details": {}}},
        )

    response = await call_next(request)
    elapsed_ms = int((time.monotonic() - start) * 1000)
    logger.info(
        "request",
        extra={},
    )
    # Emit structured access log
    logging.getLogger("access").info(json.dumps({
        "method": request.method,
        "path": request.url.path,
        "query": query,
        "status": response.status_code,
        "duration_ms": elapsed_ms,
        "client": request.client.host if request.client else None,
    }))
    return response


# ---------------------------------------------------------------------------
# Exception handlers
# ---------------------------------------------------------------------------
@app.exception_handler(ReportNotFoundError)
async def report_not_found_handler(request: Request, exc: ReportNotFoundError):
    return JSONResponse(
        status_code=404,
        content={"error": {"code": "REPORT_NOT_FOUND", "message": str(exc), "details": {"blob_path": exc.blob_path}}},
    )


@app.exception_handler(InvalidLevelError)
async def invalid_level_handler(request: Request, exc: InvalidLevelError):
    return JSONResponse(
        status_code=400,
        content={"error": {"code": "INVALID_LEVEL", "message": str(exc), "details": {"provided": exc.level, "valid_levels": exc.valid_levels}}},
    )


@app.exception_handler(MissingParameterError)
async def missing_param_handler(request: Request, exc: MissingParameterError):
    return JSONResponse(
        status_code=400,
        content={"error": {"code": "MISSING_PARAMETER", "message": str(exc), "details": {"param": exc.param_name, "level": exc.level}}},
    )


@app.exception_handler(InvalidPageError)
async def invalid_page_handler(request: Request, exc: InvalidPageError):
    return JSONResponse(
        status_code=400,
        content={"error": {"code": "INVALID_PAGE", "message": str(exc), "details": {"page": exc.page, "total_pages": exc.total_pages}}},
    )


@app.exception_handler(BlobConnectionError)
async def blob_connection_handler(request: Request, exc: BlobConnectionError):
    logger.error(f"Blob connection error: {exc.message}")
    return JSONResponse(
        status_code=500,
        content={"error": {"code": "BLOB_CONNECTION_ERROR", "message": "Storage connection failed.", "details": {}}},
    )


@app.exception_handler(RequestValidationError)
async def validation_error_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=422,
        content={"error": {"code": "VALIDATION_ERROR", "message": "Request validation failed.", "details": {"errors": exc.errors()}}},
    )


@app.exception_handler(Exception)
async def generic_error_handler(request: Request, exc: Exception):
    logger.exception("Unhandled exception")
    # Never expose stack traces or internal details in production
    message = "An unexpected error occurred." if settings.APP_ENV == "prod" else str(exc)
    return JSONResponse(
        status_code=500,
        content={"error": {"code": "INTERNAL_ERROR", "message": message, "details": {}}},
    )


# ---------------------------------------------------------------------------
# Routers
# ---------------------------------------------------------------------------
from api.v1.health import router as health_router
from api.v1.lakhpati import router as lakhpati_router
from api.v1.metrics import router as metrics_router
from api.v1.auth import router as auth_router
from api.v1.mfa import router as mfa_router
from core.csrf import generate_csrf_token

app.include_router(auth_router, prefix="/api/v1")
app.include_router(mfa_router, prefix="/api/v1")
app.include_router(health_router, prefix="/api/v1")
app.include_router(lakhpati_router, prefix="/api/v1/lakhpati")
app.include_router(metrics_router, prefix="/api/v1")


@app.get("/api/v1/csrf-token")
async def get_csrf_token():
    """Return a CSRF token for use in state-changing requests."""
    return {"csrf_token": generate_csrf_token()}
