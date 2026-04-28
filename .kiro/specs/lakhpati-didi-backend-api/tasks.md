# Implementation Plan: Lakhpati Didi Backend API

## Overview

Build the FastAPI backend incrementally: project scaffold → core services (PathResolver, readers, cache) → API endpoints → dummy data files → tests → documentation. Each phase is independently runnable and testable before moving to the next.

## Tasks

- [x] 1. Project scaffold and configuration
  - Create the directory structure: `app/`, `api/v1/`, `core/`, `services/`, `models/`, `app/data/dummy/members/`, `tests/`
  - Create `requirements.txt` with: `fastapi`, `uvicorn[standard]`, `pydantic[email]`, `pydantic-settings`, `azure-storage-blob`, `pytest`, `httpx`, `pytest-asyncio`, `hypothesis`
  - Create `.env.example` documenting all env vars: `APP_ENV`, `DATA_MODE`, `AZURE_STORAGE_CONNECTION_STRING`, `AZURE_STORAGE_CONTAINER`, `BLOB_BASE_PREFIX`, `ENABLE_RAW_REPORT_ENDPOINT`, `CACHE_TTL_SECONDS`, `CORS_ORIGINS` with example values and descriptions
  - Create `__init__.py` files in each package directory
  - _Requirements: 17.2, 17.4, 20.1_

- [x] 2. Core configuration and exceptions
  - [x] 2.1 Implement `core/config.py` with `Settings` class using `pydantic-settings`
    - All env vars with documented defaults per Requirement 17.2
    - `model_validator` that raises `ValueError` when `DATA_MODE=azure_blob` and `AZURE_STORAGE_CONNECTION_STRING` is unset
    - `cors_origins_list` property splitting comma-separated string
    - `model_config = SettingsConfigDict(env_file=".env")`
    - _Requirements: 17.1, 17.2, 17.3_
  - [x] 2.2 Implement `core/exceptions.py` with the full exception hierarchy
    - `LakhpatiAPIError` base class
    - `ReportNotFoundError(blob_path, attempted_paths=None)`
    - `BlobConnectionError(message)` — never include connection string
    - `InvalidLevelError(level, valid_levels)`
    - `MissingParameterError(param_name, level)`
    - `InvalidPageError(page, total_pages)`
    - _Requirements: 15.3, 15.4, 15.5_

- [x] 3. Data models
  - [x] 3.1 Implement `models/common.py` with query parameter models
    - `OverviewParams` with `fy`, `quarter`, `level` (Literal), optional geo IDs
    - `MemberSearchParams` with `page`, `page_size` (Field constraints), optional `search`
    - `MemberDetailParams`
    - `LivehoodParams`, `SocialInclusionParams`, `QuarterlyIncomeParams`
    - _Requirements: 4.1, 5.1, 6.1, 7.1, 8.1, 9.1_
  - [x] 3.2 Implement `models/responses.py` with envelope models
    - `MetaField` with all required fields and defaults (`dashboard="lakhpati_dashboard"`, `schema_version="1.0"`)
    - `ReportEnvelope(meta, kpis, data)`
    - `ErrorDetail(code, message, details={})`
    - `ErrorEnvelope(error)`
    - `MemberDetail` with all profile, geography, SHG, income, and verification fields
    - _Requirements: 15.1, 15.2, 15.3, 9.5_

- [x] 4. PathResolver service
  - [x] 4.1 Implement `services/path_resolver.py` with `PathResolver` class
    - `LEVEL_PREFIX` and `REPORT_FILE` dicts as class-level constants
    - `__init__(self, base_prefix: str)`
    - All `resolve_*` methods: `resolve_overview`, `resolve_livelihood`, `resolve_social_inclusion`, `resolve_quarterly_income`, `resolve_member_search`, `resolve_member_detail`, `resolve_metadata`, `resolve_filter_master`
    - Path construction rules per the design table (national uses `INDIA/`, district-level files don't include `district_id` in path, etc.)
    - All methods are pure functions — no I/O, no side effects
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7_
  - [ ]* 4.2 Write property test for PathResolver — Property 1: Path format invariants
    - **Property 1: Path format invariants** — for any valid (fy, quarter, level, state_code, ...) the path has no `//`, no leading `/`, no trailing `/`, no whitespace
    - Use `hypothesis` `@given` with `st.from_regex` for fy, `st.sampled_from` for quarter/level, `st.from_regex(r"[A-Z]{2,3}")` for state_code
    - `@settings(max_examples=100)`
    - **Validates: Requirements 11.4, 19.5**
    - _File: `tests/test_path_resolver.py`_
  - [ ]* 4.3 Write property test for PathResolver — Property 2: Path determinism
    - **Property 2: Path determinism** — calling `resolve_*` twice with identical inputs produces identical strings
    - **Validates: Requirements 11.7**
    - _File: `tests/test_path_resolver.py`_
  - [ ]* 4.4 Write unit tests for PathResolver
    - Correct path for each of the 6 levels (national through village) for `resolve_overview`
    - Correct path for each of the 11 report types
    - Verify `INDIA` is used as state_code segment for national level
    - _Requirements: 11.1, 11.2, 11.5, 11.6, 19.1_

- [x] 5. Checkpoint — PathResolver complete
  - Ensure all PathResolver tests pass. Run: `DATA_MODE=dummy pytest tests/test_path_resolver.py -v`

- [x] 6. Reader services
  - [x] 6.1 Implement `services/dummy_reader.py` with `DummyReader` class
    - `__init__(self, dummy_dir: Path)`
    - `async def read(self, blob_path: str) -> dict`
    - Step 1: strip `BLOB_BASE_PREFIX` from blob_path → relative path
    - Step 2: try `dummy_dir / relative_path`
    - Step 3: fallback to `dummy_dir / Path(blob_path).name`
    - Step 4: raise `ReportNotFoundError` with both attempted paths if neither exists
    - Parse file content as UTF-8 JSON
    - No network access, no Azure credentials required
    - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5, 13.6_
  - [x] 6.2 Implement `services/blob_reader.py` with `BlobReader` class
    - `__init__(self, connection_string: str, container: str)` — instantiate `BlobServiceClient` once
    - `async def read(self, blob_path: str) -> dict`
    - Raise `ReportNotFoundError` if blob does not exist (catch `ResourceNotFoundError`)
    - Raise `BlobConnectionError` if connection fails — message must never include the connection string value
    - Parse blob bytes as UTF-8 JSON
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5, 12.6, 12.7_

- [x] 7. ReportService with in-memory TTL cache
  - Implement `services/report_service.py` with `ReportService` class
  - `__init__(self, reader, path_resolver: PathResolver, cache_ttl: int)`
  - `_cache: dict[str, tuple[dict, float]]` — key = blob_path, value = (parsed_json, monotonic_timestamp)
  - `_is_expired(inserted_at: float) -> bool` using `time.monotonic()`
  - `async def get(self, blob_path: str) -> dict` — check cache, delegate to reader on miss, store result
  - Cache is per-worker-process, in-memory only, no persistence across restarts
  - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5, 14.6_

- [x] 8. FastAPI app wiring and middleware
  - [x] 8.1 Implement `app/main.py`
    - Create `FastAPI` app with title and version
    - Add `CORSMiddleware` using `settings.cors_origins_list`, methods `["GET", "OPTIONS"]`, headers `["Content-Type", "Authorization"]`
    - Add request logging middleware: log `METHOD path querystring status_code Xms` — redact `Authorization` header value and any query param named `token` or `key`
    - Register all exception handlers: `ReportNotFoundError` → 404, `InvalidLevelError` → 400, `MissingParameterError` → 400, `InvalidPageError` → 400, `BlobConnectionError` → 500, `RequestValidationError` → 422, `Exception` → 500
    - Generic 500 handler logs stack trace server-side only; response body is always `{"error": {"code": "INTERNAL_ERROR", "message": "An unexpected error occurred.", "details": {}}}`
    - Build singleton `ReportService` at startup via `get_report_service()` dependency
    - Include `health_router` at `/api/v1` and `lakhpati_router` at `/api/v1/lakhpati`
    - _Requirements: 16.1, 16.2, 16.3, 16.4, 16.5, 15.3, 15.6, 15.7_
  - [x] 8.2 Implement `api/v1/health.py`
    - `GET /health` → 200 with `status: "ok"`, `app_env`, `data_mode`, `timestamp` (ISO 8601 UTC)
    - Must respond within 100ms; no dependency on Azure Blob Storage
    - _Requirements: 1.1, 1.2, 1.3, 1.4_

- [x] 9. Lakhpati API endpoints — metadata, filters, overview
  - [x] 9.1 Implement metadata and filters endpoints in `api/v1/lakhpati.py`
    - `GET /metadata` — optional `fy`, `quarter` params; call `svc.get(resolver.resolve_metadata(fy, quarter))`; wrap in `ReportEnvelope`; 404 on `ReportNotFoundError`
    - `GET /filters` — optional `fy`, `quarter` params; call `svc.get(resolver.resolve_filter_master(fy, quarter))`; wrap in `ReportEnvelope`; 404 on `ReportNotFoundError`
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 3.1, 3.2, 3.3, 3.4_
  - [x] 9.2 Implement overview endpoint
    - `GET /overview` — validate `OverviewParams`; raise `InvalidLevelError` for unknown level; raise `MissingParameterError` for missing required geo params per level; call `resolver.resolve_overview(...)`; return wrapped JSON
    - Validate geo param requirements: `state_code` required for non-national, `district_id` required for district/block/panchayat/village, `block_id` required for block/panchayat/village, `panchayat_id` required for panchayat/village
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8, 4.9, 4.10_

- [x] 10. Lakhpati API endpoints — livelihood, social-inclusion, quarterly-income
  - Implement in `api/v1/lakhpati.py` (continuing same router)
  - `GET /livelihood` — validate level is `state` or `district`; raise `InvalidLevelError` for `national` or others; call `resolver.resolve_livelihood(...)`; return wrapped JSON
  - `GET /social-inclusion` — validate level is `state` or `district`; call `resolver.resolve_social_inclusion(...)`; return wrapped JSON
  - `GET /quarterly-income` — validate level is `state`; call `resolver.resolve_quarterly_income(...)`; return wrapped JSON
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 6.1, 6.2, 6.3, 6.4, 7.1, 7.2, 7.3, 7.4_

- [x] 11. Lakhpati API endpoints — members search, member detail, raw report
  - [x] 11.1 Implement members search endpoint
    - `GET /members` — validate `MemberSearchParams`; call `resolver.resolve_member_search(...)`; read full index; apply case-insensitive `search` filter on `member_name` and `member_code`; apply pagination; raise `InvalidPageError` if `page > total_pages`; return response with `meta`, `pagination` object, and `data` array
    - `pagination` object: `page`, `page_size`, `total_records`, `total_pages`
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7_
  - [x] 11.2 Implement member detail endpoint
    - `GET /members/{member_code}` — validate `MemberDetailParams`; call `resolver.resolve_member_detail(...)`; raise `ReportNotFoundError` mapped to 404 with `error.code: "MEMBER_NOT_FOUND"` and `error.details.member_code`
    - Return full member detail wrapped in envelope
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_
  - [x] 11.3 Implement raw report endpoint
    - `GET /report/raw` — if `settings.ENABLE_RAW_REPORT_ENDPOINT` is `False`, return 404 with `error.code: "ENDPOINT_DISABLED"`; otherwise read `path` query param and call `svc.get(path)`
    - _Requirements: 10.1, 10.2, 10.3, 10.4_

- [x] 12. Checkpoint — all endpoints wired
  - Start the app with `DATA_MODE=dummy uvicorn app.main:app --reload` and manually verify `/api/v1/health` returns 200. Ensure all tests pass so far.

- [x] 13. Dummy JSON data files
  - [x] 13.1 Create `app/data/dummy/DASHBOARD_METADATA.json`
    - Pre-wrapped in standard envelope (`meta`, `kpis`, `data`)
    - `data` contains available FYs (e.g., `["2024-2025", "2025-2026"]`), quarters (`["Q1","Q2","Q3","Q4"]`), and dashboard config
    - Fixed `meta.generated_at` timestamp for deterministic tests
    - _Requirements: 18.1_
  - [x] 13.2 Create `app/data/dummy/FILTER_MASTER.json`
    - State list with at least 5 states (code + name)
    - District list for at least one state (e.g., UP) with at least 3 districts
    - Valid FY/quarter combinations
    - _Requirements: 18.2_
  - [x] 13.3 Create `app/data/dummy/NATIONAL_LAKHPATI_OVERVIEW_REPORT.json`
    - `kpis`: `total_members`, `pld_members`, `verified_lakhpati`, `income_based_lakhpati`, `national_average_income`
    - `data`: array of at least 5 state rows each with `state_code`, `state_name`, `total_members`, `pld_members`, `verified_lakhpati`, `income_based_lakhpati`, `average_annual_income`, `reporting_completion_percent`
    - _Requirements: 18.3_
  - [x] 13.4 Create `app/data/dummy/STATE_LAKHPATI_OVERVIEW_REPORT.json` and `DISTRICT_LAKHPATI_OVERVIEW_REPORT.json`
    - State file: state-level KPIs and summary data
    - District file: `data` array of at least 3 district rows each with `district_id`, `district_name`, and all required fields
    - _Requirements: 18.4, 18.5_
  - [x] 13.5 Create `app/data/dummy/BLOCK_LAKHPATI_OVERVIEW_REPORT.json`
    - Block-level overview data with `kpis` and `data` array
    - _Requirements: 18.6_
  - [x] 13.6 Create `app/data/dummy/STATE_LAKHPATI_LIVELIHOOD_REPORT.json` and `BLOCK_LAKHPATI_LIVELIHOOD_REPORT.json`
    - State file: `data` array with at least 10 livelihood categories (Farming, Non-Farming, Animal Husbandry, Crop Based, Aqua Farming, NTFP, Manufacturing, Trading, Services, Wages, Regular Source), each with `livelihood_category`, `members_involved`, `total_income`, `average_income`, `lakhpati_members`
    - Block file: same structure for block-level
    - _Requirements: 18.7_
  - [x] 13.7 Create `app/data/dummy/DISTRICT_LAKHPATI_SOCIAL_INCLUSION_REPORT.json`
    - Contains `social_category_distribution`, `pvtg_distribution`, `pwd_distribution`, `education_distribution`, `age_group_distribution` arrays
    - _Requirements: 18.8_
  - [x] 13.8 Create `app/data/dummy/STATE_LAKHPATI_QUARTERLY_INCOME_REPORT.json`
    - `data` array of 4 quarterly records (Q1–Q4), each with `quarter`, `total_income`, `members_reported`, `average_income`, `approval_completion_percent`
    - _Requirements: 18.9_
  - [x] 13.9 Create `app/data/dummy/MEMBER_LAKHPATI_SEARCH_INDEX.json`
    - `kpis: null`
    - `data` array of at least 30 member records, each with `member_code`, `member_name`, `shg_code`, `shg_name`, `state_name`, `district_name`, `block_name`, `village_name`, `annual_income`, `is_lakhpati_verified`, `is_pld`, `livelihood_type`
    - First record must be `M001` / `Sunita Devi` to match member detail file
    - _Requirements: 18.10_
  - [x] 13.10 Create `app/data/dummy/members/M001.json`
    - Full member detail for `M001` with all fields from `MemberDetail` model: profile, geography, SHG, quarterly income (q1–q4 + annual), livelihood source income (ah, af, cb, ntfp, manufacturing, trading, services, wages, regular_source), verification status
    - _Requirements: 18.11, 9.5_

- [x] 14. Checkpoint — dummy data complete
  - Ensure all 12 dummy files exist and are valid JSON. Run: `DATA_MODE=dummy pytest -v` — all tests should pass.

- [x] 15. Tests — path resolver unit and property tests
  - Implement `tests/test_path_resolver.py`
  - [x] 15.1 Write unit tests for all 6 levels of `resolve_overview`
    - national → `{base}/INDIA/NATIONAL_LAKHPATI_OVERVIEW_REPORT.json`
    - state → `{base}/{state_code}/STATE_LAKHPATI_OVERVIEW_REPORT.json`
    - district, block, panchayat, village — verify correct segments
    - _Requirements: 19.1_
  - [x] 15.2 Write unit tests for all 11 report type paths
    - One test per report type verifying the correct filename and path structure
    - _Requirements: 19.1_
  - [ ]* 15.3 Write property test — Property 1: Path format invariants
    - `@given` with generated fy, quarter, level, state_code, district_id, block_id, panchayat_id
    - Assert no `//`, no leading `/`, no trailing `/`, no whitespace in result
    - `@settings(max_examples=100)`
    - **Property 1 — Validates: Requirements 11.4, 19.5**
  - [ ]* 15.4 Write property test — Property 2: Path determinism
    - `@given` same inputs; call `resolve_overview` twice; assert results are equal
    - `@settings(max_examples=100)`
    - **Property 2 — Validates: Requirements 11.7**

- [x] 16. Tests — API integration tests
  - Implement `tests/test_lakhpati_api.py` using `TestClient` from `fastapi.testclient`
  - All tests use `DATA_MODE=dummy` via `monkeypatch` or `pytest` fixture overriding settings
  - [x] 16.1 Write unit tests for health and overview endpoints
    - `GET /api/v1/health` → 200, response contains `status`, `app_env`, `data_mode`, `timestamp`
    - `GET /api/v1/lakhpati/overview?level=national&fy=2025-2026&quarter=Q4` → 200
    - `GET /api/v1/lakhpati/overview?level=invalid&fy=2025-2026&quarter=Q4` → 400 with `error.code: "INVALID_LEVEL"`
    - `GET /api/v1/lakhpati/overview?level=state&fy=2025-2026&quarter=Q4` (missing state_code) → 400 with `error.code: "MISSING_PARAMETER"`
    - _Requirements: 19.2_
  - [x] 16.2 Write unit tests for members endpoints
    - `GET /api/v1/lakhpati/members?fy=2025-2026&quarter=Q4&state_code=UP&district_id=D001&page=1&page_size=5` → 200, `data` length ≤ 5, `pagination.total_records` = 30
    - `GET /api/v1/lakhpati/members?...&search=sunita` → all returned records contain "sunita" in `member_name` or `member_code` (case-insensitive)
    - `GET /api/v1/lakhpati/members/UNKNOWN?fy=2025-2026&quarter=Q4&state_code=UP&district_id=D001` → 404 with `error.code: "MEMBER_NOT_FOUND"`
    - _Requirements: 19.2_
  - [ ]* 16.3 Write property test — Property 3: Standard response envelope invariant
    - For each report endpoint, generate valid params and assert response has `meta` with all required fields, `kpis` (object or null), `data` (array or object)
    - `@settings(max_examples=50)`
    - **Property 3 — Validates: Requirements 15.1, 15.2, 2.3**
  - [ ]* 16.4 Write property test — Property 4: Error envelope invariant
    - For requests that produce 400/404/422/500, assert response body has `error.code` (non-empty string), `error.message` (non-empty string), `error.details` (object)
    - **Property 4 — Validates: Requirements 15.3**
  - [ ]* 16.5 Write property test — Property 5: Pagination correctness
    - For any N (total records), P (page), S (page_size), assert `len(data) == min(S, max(0, N - (P-1)*S))`, `pagination.total_records == N`, `pagination.total_pages == ceil(N/S)`
    - **Property 5 — Validates: Requirements 8.3, 8.5**
  - [ ]* 16.6 Write property test — Property 6: Search filter completeness and soundness
    - For any non-empty search string Q, every returned record contains Q in `member_name` or `member_code`, and no matching record is absent
    - **Property 6 — Validates: Requirements 8.4**

- [x] 17. Final checkpoint — full test suite
  - Run `DATA_MODE=dummy pytest -v` — all tests must pass with no Azure credentials or network access.
  - Ensure all imports resolve, no circular dependencies, no missing `__init__.py` files.

- [x] 18. README documentation
  - Write `README.md` with:
    - Project overview and architecture summary
    - Prerequisites (Python 3.11+, pip/uv)
    - Installation steps (`pip install -r requirements.txt`)
    - How to run in dummy mode: `DATA_MODE=dummy uvicorn app.main:app --reload`
    - How to run in Azure Blob mode: required env vars, `DATA_MODE=azure_blob uvicorn app.main:app`
    - Example `curl` calls for health, overview (national), members (paginated), member detail
    - Blob path convention explanation with examples for each level
    - Expected JSON response shape (envelope structure)
    - How to run tests: `DATA_MODE=dummy pytest` and `DATA_MODE=dummy pytest --cov=app`
  - _Requirements: 20.2_

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure the project is runnable and testable at each phase
- Property tests use `hypothesis` — run with `DATA_MODE=dummy pytest` (no Azure needed)
- The `DummyReader` filename fallback means a single flat file serves all geographic variants — no need to duplicate dummy files per state/district
- `AZURE_STORAGE_CONNECTION_STRING` must never appear in logs, error messages, or API responses
