# Design Document: Lakhpati Didi Backend API

## Overview

The Lakhpati Didi Backend API is a FastAPI service that serves pre-aggregated JSON report files to the Lakhpati Didi Dashboard frontend. It has no database and no ORM — it is a pure JSON-serving layer that reads files from Azure Blob Storage (production) or a local `app/data/dummy/` directory (development/testing) and returns them wrapped in a standard response envelope.

The API is a drop-in replacement for the existing MSW mock API. The React frontend switches from MSW to this backend by changing only the `VITE_API_BASE_URL` environment variable. All response shapes are compatible with the existing `mock-api-data/` JSON fixtures.

**Key design goals:**
- Zero-database: no ORM, no migrations, no connection pooling
- Dual-mode: `DATA_MODE=dummy` for local dev, `DATA_MODE=azure_blob` for production
- Deterministic path resolution: every (fy, quarter, level, geo IDs) tuple maps to exactly one blob path
- In-memory TTL cache to avoid redundant blob reads within a worker process
- Standard response envelope across all endpoints so the frontend can handle responses uniformly

---

## Architecture

```mermaid
graph TD
    FE[React Frontend] -->|HTTP GET| API[FastAPI App]
    API --> MW[Middleware: CORS + Request Logger]
    MW --> R[Router: /api/v1/lakhpati]
    R --> RS[ReportService]
    RS --> PR[PathResolver]
    RS --> C[In-Memory TTL Cache]
    C -->|cache miss| MODE{DATA_MODE}
    MODE -->|dummy| DR[DummyReader]
    MODE -->|azure_blob| BR[BlobReader]
    DR --> LD[app/data/dummy/*.json]
    BR --> AZ[Azure Blob Storage]
```

The request flow is:

1. FastAPI receives a GET request through CORS + logging middleware.
2. The route handler validates query parameters via Pydantic models.
3. The route handler calls `ReportService.get_report(report_type, params)`.
4. `ReportService` calls `PathResolver.resolve(report_type, params)` to get the blob path.
5. `ReportService` checks the in-memory cache keyed by blob path.
6. On cache miss, `ReportService` delegates to `DummyReader` or `BlobReader` based on `DATA_MODE`.
7. The reader returns a parsed Python dict; `ReportService` stores it in cache and returns it.
8. The route handler wraps the result in the standard response envelope and returns it.

---

## Components and Interfaces

### PathResolver (`services/path_resolver.py`)

Stateless utility that constructs blob paths. No I/O, no side effects.

```python
LEVEL_PREFIX = {
    "national":  "NATIONAL",
    "state":     "STATE",
    "district":  "DISTRICT",
    "block":     "BLOCK",
    "panchayat": "PANCHAYAT",
    "village":   "VILLAGE",
}

REPORT_FILE = {
    "overview":         "{level_prefix}_LAKHPATI_OVERVIEW_REPORT.json",
    "livelihood_state": "STATE_LAKHPATI_LIVELIHOOD_REPORT.json",
    "livelihood_block": "BLOCK_LAKHPATI_LIVELIHOOD_REPORT.json",
    "social_inclusion": "DISTRICT_LAKHPATI_SOCIAL_INCLUSION_REPORT.json",
    "quarterly_income": "STATE_LAKHPATI_QUARTERLY_INCOME_REPORT.json",
    "member_search":    "MEMBER_LAKHPATI_SEARCH_INDEX.json",
    "member_detail":    "members/{member_code}.json",
    "metadata":         "DASHBOARD_METADATA.json",
    "filter_master":    "FILTER_MASTER.json",
}
```

**Path construction rules by level:**

| Level | Segments after `{base_prefix}/{fy}/{quarter}/` |
|---|---|
| national | `INDIA/{file}` |
| state | `{state_code}/{file}` |
| district | `{state_code}/{file}` (district-scoped file, no district_id in path) |
| block | `{state_code}/{district_id}/{file}` |
| panchayat | `{state_code}/{district_id}/{block_id}/{file}` |
| village | `{state_code}/{district_id}/{block_id}/{panchayat_id}/{file}` |

Note: `social_inclusion` and `quarterly_income` always use state-level paths regardless of the `level` param. `member_search` and `member_detail` use `{state_code}/{district_id}/` prefix.

**Interface:**

```python
class PathResolver:
    def __init__(self, base_prefix: str): ...

    def resolve_overview(self, fy: str, quarter: str, level: str,
                         state_code: str | None, district_id: str | None,
                         block_id: str | None, panchayat_id: str | None) -> str: ...

    def resolve_livelihood(self, fy: str, quarter: str, level: str,
                           state_code: str, district_id: str | None) -> str: ...

    def resolve_social_inclusion(self, fy: str, quarter: str, state_code: str) -> str: ...

    def resolve_quarterly_income(self, fy: str, quarter: str, state_code: str) -> str: ...

    def resolve_member_search(self, fy: str, quarter: str,
                              state_code: str, district_id: str) -> str: ...

    def resolve_member_detail(self, fy: str, quarter: str,
                              state_code: str, district_id: str,
                              member_code: str) -> str: ...

    def resolve_metadata(self, fy: str | None, quarter: str | None) -> str: ...

    def resolve_filter_master(self, fy: str | None, quarter: str | None) -> str: ...
```

All `resolve_*` methods are pure functions: same inputs → same output, no I/O.

---

### BlobReader (`services/blob_reader.py`)

Reads JSON blobs from Azure Blob Storage using `azure-storage-blob`.

```python
class BlobReader:
    def __init__(self, connection_string: str, container: str): ...

    async def read(self, blob_path: str) -> dict: ...
    # Raises ReportNotFoundError if blob does not exist
    # Raises BlobConnectionError if connection fails
    # Never logs connection_string
```

The `BlobServiceClient` is instantiated once at startup and reused. The `read()` method downloads the blob bytes, decodes as UTF-8, and parses as JSON.

---

### DummyReader (`services/dummy_reader.py`)

Reads JSON files from the local `app/data/dummy/` directory. No network access required.

```python
class DummyReader:
    def __init__(self, dummy_dir: Path): ...

    async def read(self, blob_path: str) -> dict: ...
    # 1. Strip BLOB_BASE_PREFIX from blob_path → relative path
    # 2. Try: dummy_dir / relative_path
    # 3. Fallback: dummy_dir / Path(blob_path).name
    # 4. Raises ReportNotFoundError with both attempted paths if neither exists
```

The fallback (step 3) allows a single flat dummy file (e.g., `NATIONAL_LAKHPATI_OVERVIEW_REPORT.json`) to serve all geographic variants without duplicating files.

---

### ReportService (`services/report_service.py`)

Orchestrates path resolution, caching, and reader delegation.

```python
class ReportService:
    def __init__(self, reader: BlobReader | DummyReader,
                 path_resolver: PathResolver,
                 cache_ttl: int): ...

    async def get(self, blob_path: str) -> dict: ...
    # 1. Check cache[blob_path] — return if not expired
    # 2. Call reader.read(blob_path)
    # 3. Store result in cache with timestamp
    # 4. Return result
```

The cache is a plain `dict[str, tuple[dict, float]]` where the float is the `time.monotonic()` insertion timestamp. No external cache library is needed.

---

### Cache Layer

```python
# Internal structure inside ReportService
_cache: dict[str, tuple[dict, float]] = {}
# key   = blob_path (str)
# value = (parsed_json, inserted_at_monotonic)

def _is_expired(self, inserted_at: float) -> bool:
    return (time.monotonic() - inserted_at) > self.cache_ttl
```

Properties:
- Per-worker-process, in-memory only
- No persistence across restarts
- No distributed coordination needed
- TTL configurable via `CACHE_TTL_SECONDS` (default 300s)

---

### Exception Hierarchy (`core/exceptions.py`)

```python
class LakhpatiAPIError(Exception): ...

class ReportNotFoundError(LakhpatiAPIError):
    def __init__(self, blob_path: str, attempted_paths: list[str] | None = None): ...

class BlobConnectionError(LakhpatiAPIError):
    def __init__(self, message: str): ...  # never include connection string

class InvalidLevelError(LakhpatiAPIError):
    def __init__(self, level: str, valid_levels: list[str]): ...

class MissingParameterError(LakhpatiAPIError):
    def __init__(self, param_name: str, level: str): ...

class InvalidPageError(LakhpatiAPIError):
    def __init__(self, page: int, total_pages: int): ...
```

---

### FastAPI App (`app/main.py`)

```python
app = FastAPI(title="Lakhpati Didi API", version="1.0.0")

# Middleware (applied in order)
app.add_middleware(CORSMiddleware, ...)
app.add_middleware(RequestLoggingMiddleware)

# Exception handlers
app.add_exception_handler(ReportNotFoundError, report_not_found_handler)
app.add_exception_handler(InvalidLevelError, invalid_level_handler)
app.add_exception_handler(MissingParameterError, missing_param_handler)
app.add_exception_handler(InvalidPageError, invalid_page_handler)
app.add_exception_handler(BlobConnectionError, blob_connection_handler)
app.add_exception_handler(RequestValidationError, validation_error_handler)
app.add_exception_handler(Exception, generic_error_handler)

# Routers
app.include_router(health_router, prefix="/api/v1")
app.include_router(lakhpati_router, prefix="/api/v1/lakhpati")
```

Dependency injection via FastAPI's `Depends`:

```python
def get_report_service() -> ReportService:
    # Returns singleton ReportService built from settings at startup
    return _report_service

# In route handlers:
async def overview(params: OverviewParams = Depends(),
                   svc: ReportService = Depends(get_report_service)):
    ...
```

---

### Request Logging Middleware

Logs each request as a single structured line:

```
INFO  GET /api/v1/lakhpati/overview fy=2025-2026&quarter=Q4&level=national 200 42ms
```

Redacted fields: `Authorization` header value, any query param named `token` or `key`. The `AZURE_STORAGE_CONNECTION_STRING` is never in request context.

---

## Data Models

### Pydantic Settings (`core/config.py`)

```python
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    APP_ENV: str = "dev"
    DATA_MODE: Literal["dummy", "azure_blob"] = "dummy"
    AZURE_STORAGE_CONNECTION_STRING: str | None = None
    AZURE_STORAGE_CONTAINER: str = "lokos"
    BLOB_BASE_PREFIX: str = "prod/lakhpati_dashboard"
    ENABLE_RAW_REPORT_ENDPOINT: bool = False
    CACHE_TTL_SECONDS: int = 300
    CORS_ORIGINS: str = "http://localhost:3000,http://localhost:5173"

    @model_validator(mode="after")
    def validate_azure_config(self) -> "Settings":
        if self.DATA_MODE == "azure_blob" and not self.AZURE_STORAGE_CONNECTION_STRING:
            raise ValueError(
                "AZURE_STORAGE_CONNECTION_STRING is required when DATA_MODE=azure_blob"
            )
        return self

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",")]

    class Config:
        env_file = ".env"
```

---

### Standard Response Envelope (`models/responses.py`)

All successful report responses follow this shape:

```python
class MetaField(BaseModel):
    dashboard: str = "lakhpati_dashboard"
    report_name: str
    financial_year: str
    quarter: str
    level: str
    state_code: str | None
    generated_at: str          # ISO 8601 UTC, e.g. "2025-04-27T10:30:00Z"
    schema_version: str = "1.0"

class ReportEnvelope(BaseModel):
    meta: MetaField
    kpis: dict | None = None
    data: list | dict
```

Error responses:

```python
class ErrorDetail(BaseModel):
    code: str
    message: str
    details: dict = {}

class ErrorEnvelope(BaseModel):
    error: ErrorDetail
```

**HTTP status → error code mapping:**

| HTTP | `error.code` | Trigger |
|---|---|---|
| 400 | `INVALID_LEVEL` | Unknown level value |
| 400 | `MISSING_PARAMETER` | Required geo param absent |
| 400 | `INVALID_PAGE` | page > total_pages |
| 404 | `REPORT_NOT_FOUND` | Blob/file not found |
| 404 | `MEMBER_NOT_FOUND` | Member detail file not found |
| 404 | `ENDPOINT_DISABLED` | Raw endpoint when disabled |
| 422 | `VALIDATION_ERROR` | Pydantic query param failure |
| 500 | `INTERNAL_ERROR` | Unexpected exception |

---

### Query Parameter Models

```python
class OverviewParams(BaseModel):
    fy: str
    quarter: str
    level: Literal["national","state","district","block","panchayat","village"]
    state_code: str | None = None
    district_id: str | None = None
    block_id: str | None = None
    panchayat_id: str | None = None

class MemberSearchParams(BaseModel):
    fy: str
    quarter: str
    state_code: str
    district_id: str
    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=20, ge=1, le=100)
    search: str | None = None

class MemberDetailParams(BaseModel):
    fy: str
    quarter: str
    state_code: str
    district_id: str
```

---

### Member Detail Shape (Requirement 9.5)

```python
class MemberDetail(BaseModel):
    # Profile
    member_code: str
    member_name: str
    age: int
    gender: str
    social_category: str
    education: str
    pvtg: bool
    pwd: bool
    # Geography
    state_name: str
    district_name: str
    block_name: str
    panchayat_name: str
    village_name: str
    # SHG
    shg_code: str
    shg_name: str
    # Quarterly income
    q1_income: float
    q2_income: float
    q3_income: float
    q4_income: float
    annual_income: float
    # Livelihood source income
    ah: float        # Animal Husbandry
    af: float        # Aqua Farming
    cb: float        # Crop Based
    ntfp: float
    manufacturing: float
    trading: float
    services: float
    wages: float
    regular_source: float
    # Verification
    is_lakhpati_verified: bool
    is_pld: bool
    pld_approve_date: str | None
    active_status: str
```

---

### Dummy JSON File Structure

All dummy files live in `app/data/dummy/`. The `DummyReader` first tries the full relative path, then falls back to filename-only lookup in the root dummy directory.

**File inventory:**

| File | Serves |
|---|---|
| `DASHBOARD_METADATA.json` | `/metadata` |
| `FILTER_MASTER.json` | `/filters` |
| `NATIONAL_LAKHPATI_OVERVIEW_REPORT.json` | `/overview?level=national` |
| `STATE_LAKHPATI_OVERVIEW_REPORT.json` | `/overview?level=state` |
| `DISTRICT_LAKHPATI_OVERVIEW_REPORT.json` | `/overview?level=district` |
| `BLOCK_LAKHPATI_OVERVIEW_REPORT.json` | `/overview?level=block` |
| `STATE_LAKHPATI_LIVELIHOOD_REPORT.json` | `/livelihood?level=state` |
| `BLOCK_LAKHPATI_LIVELIHOOD_REPORT.json` | `/livelihood?level=district` |
| `DISTRICT_LAKHPATI_SOCIAL_INCLUSION_REPORT.json` | `/social-inclusion` |
| `STATE_LAKHPATI_QUARTERLY_INCOME_REPORT.json` | `/quarterly-income` |
| `MEMBER_LAKHPATI_SEARCH_INDEX.json` | `/members` |
| `members/M001.json` | `/members/M001` |

Each dummy file is pre-wrapped in the standard envelope (`meta`, `kpis`, `data`). The `meta.generated_at` field uses a fixed timestamp so tests are deterministic.

**`NATIONAL_LAKHPATI_OVERVIEW_REPORT.json` shape:**

```json
{
  "meta": { "dashboard": "lakhpati_dashboard", "report_name": "...", ... },
  "kpis": {
    "total_members": 3200000,
    "pld_members": 945000,
    "verified_lakhpati": 820000,
    "income_based_lakhpati": 125000,
    "national_average_income": 94000
  },
  "data": [
    {
      "state_code": "UP", "state_name": "Uttar Pradesh",
      "total_members": 425000, "pld_members": 125000,
      "verified_lakhpati": 110000, "income_based_lakhpati": 15000,
      "average_annual_income": 92000, "reporting_completion_percent": 87.5
    }
    // ... 4 more states
  ]
}
```

**`MEMBER_LAKHPATI_SEARCH_INDEX.json` shape:**

```json
{
  "meta": { ... },
  "kpis": null,
  "data": [
    {
      "member_code": "M001", "member_name": "Sunita Devi",
      "shg_code": "SHG001", "shg_name": "Shakti Mahila SHG",
      "state_name": "Uttar Pradesh", "district_name": "Lucknow",
      "block_name": "Sarojini Nagar", "village_name": "Rampur",
      "annual_income": 125000, "is_lakhpati_verified": true,
      "is_pld": true, "livelihood_type": "Animal Husbandry"
    }
    // ... 29 more records
  ]
}
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Path format invariants

*For any* valid combination of (fy, quarter, level, state_code, district_id, block_id, panchayat_id), the path produced by `PathResolver` shall contain no double slashes, no leading slash, no trailing slash, and no whitespace characters.

**Validates: Requirements 11.4, 19.5**

---

### Property 2: Path determinism

*For any* valid input tuple, calling `PathResolver.resolve_*()` twice with identical inputs shall produce identical output strings.

**Validates: Requirements 11.7**

---

### Property 3: Standard response envelope invariant

*For any* successful call to any report endpoint (metadata, filters, overview, livelihood, social-inclusion, quarterly-income, members, member detail), the response body shall contain a `meta` object with all required fields, a `kpis` field (object or null), and a `data` field (array or object).

**Validates: Requirements 15.1, 15.2, 2.3**

---

### Property 4: Error envelope invariant

*For any* request that results in an error response (HTTP 400, 404, 422, or 500), the response body shall contain a single top-level `error` field with sub-fields `code` (non-empty string), `message` (non-empty string), and `details` (object).

**Validates: Requirements 15.3**

---

### Property 5: Pagination correctness

*For any* member search index of size N, page number P (1-indexed), and page size S, the returned `data` array shall have length `min(S, max(0, N - (P-1)*S))`, `pagination.total_records` shall equal N, and `pagination.total_pages` shall equal `ceil(N / S)`.

**Validates: Requirements 8.3, 8.5**

---

### Property 6: Search filter completeness and soundness

*For any* member search index and any non-empty search string Q, every record in the returned `data` array shall contain Q (case-insensitive) in either `member_name` or `member_code`, and no record that contains Q in either field shall be absent from the results.

**Validates: Requirements 8.4**

---

## Error Handling

### Exception → HTTP response mapping

```python
@app.exception_handler(ReportNotFoundError)
async def report_not_found_handler(request, exc):
    return JSONResponse(status_code=404, content={
        "error": {
            "code": "REPORT_NOT_FOUND",
            "message": f"Report not found: {exc.blob_path}",
            "details": {"blob_path": exc.blob_path}
        }
    })

@app.exception_handler(InvalidLevelError)
async def invalid_level_handler(request, exc):
    return JSONResponse(status_code=400, content={
        "error": {
            "code": "INVALID_LEVEL",
            "message": f"Invalid level '{exc.level}'. Valid: {exc.valid_levels}",
            "details": {"provided": exc.level, "valid_levels": exc.valid_levels}
        }
    })

@app.exception_handler(Exception)
async def generic_error_handler(request, exc):
    logger.exception("Unhandled exception")  # logs stack trace server-side only
    return JSONResponse(status_code=500, content={
        "error": {
            "code": "INTERNAL_ERROR",
            "message": "An unexpected error occurred.",
            "details": {}
        }
    })
```

**Security rules:**
- `AZURE_STORAGE_CONNECTION_STRING` is never logged or included in any response.
- Stack traces are logged server-side only; the 500 response body is always generic.
- The `Authorization` header value is redacted in request logs.

---

## Testing Strategy

### Framework

- `pytest` + `httpx` via FastAPI's `TestClient` (synchronous)
- All tests run with `DATA_MODE=dummy` — no Azure credentials or network required
- Property-based tests use `hypothesis` (Python's PBT library)
- Minimum 100 iterations per property test (`@settings(max_examples=100)`)

### Test Files

**`tests/test_path_resolver.py`** — unit tests for `PathResolver`:
- Correct path for each of the 6 levels (national through village)
- Correct path for each of the 11 report types
- No double slashes, no leading slash, no trailing slash for all levels
- Property tests: path format invariants (Property 1), path determinism (Property 2)

**`tests/test_lakhpati_api.py`** — integration tests via `TestClient`:
- `GET /api/v1/health` → 200 with required fields
- `GET /api/v1/lakhpati/overview?level=national&fy=2025-2026&quarter=Q4` → 200
- `GET /api/v1/lakhpati/overview?level=invalid` → 400 with `INVALID_LEVEL`
- `GET /api/v1/lakhpati/overview?level=state` (missing state_code) → 400 with `MISSING_PARAMETER`
- `GET /api/v1/lakhpati/members` with pagination → correct slice and pagination metadata
- `GET /api/v1/lakhpati/members?search=sunita` → filtered results only
- `GET /api/v1/lakhpati/members/UNKNOWN` → 404 with `MEMBER_NOT_FOUND`
- Property tests: envelope invariant (Property 3), error envelope invariant (Property 4), pagination correctness (Property 5), search filter (Property 6)

### Property Test Configuration

Each property test is tagged with a comment referencing the design property:

```python
# Feature: lakhpati-didi-backend-api, Property 1: Path format invariants
@given(
    fy=st.from_regex(r"20\d\d-20\d\d"),
    quarter=st.sampled_from(["Q1","Q2","Q3","Q4"]),
    level=st.sampled_from(["national","state","district","block","panchayat","village"]),
    state_code=st.from_regex(r"[A-Z]{2,3}"),
    ...
)
@settings(max_examples=100)
def test_path_format_invariants(fy, quarter, level, state_code, ...):
    path = resolver.resolve_overview(fy, quarter, level, state_code, ...)
    assert "//" not in path
    assert not path.startswith("/")
    assert not path.endswith("/")
    assert " " not in path
```

### Unit vs Property Test Balance

- Unit tests cover specific examples, error conditions, and integration wiring
- Property tests cover universal invariants (path format, envelope shape, pagination math, search correctness)
- Avoid duplicating coverage: if a property test covers a range, don't write 6 identical unit tests for each level

### Running Tests

```bash
# All tests (dummy mode, no Azure needed)
DATA_MODE=dummy pytest

# Path resolver only
DATA_MODE=dummy pytest tests/test_path_resolver.py -v

# API integration only
DATA_MODE=dummy pytest tests/test_lakhpati_api.py -v

# With coverage
DATA_MODE=dummy pytest --cov=app --cov-report=term-missing
```
