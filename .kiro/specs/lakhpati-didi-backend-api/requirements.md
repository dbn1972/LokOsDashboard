# Requirements Document

## Introduction

The Lakhpati Didi Backend API is a production-quality FastAPI service that powers the Lakhpati Didi Dashboard. Pre-aggregated JSON report files are generated from Azure Synapse flat tables and stored in Azure Blob Storage. The backend reads these prepared JSON files and returns them to the dashboard frontend — it does not query Synapse directly.

The backend must also support a dummy/local data mode so frontend developers can integrate without real Azure Blob access. All endpoints must be compatible with the existing MSW mock API contract used by the React frontend, enabling a seamless switch from MSW to the real backend by changing only the base URL.

The geographic hierarchy for data is: National → State → District → Block → Panchayat → Village. Data is organized by financial year (FY) and quarter (Q1–Q4, where Q1 = April–June).

---

## Glossary

- **API**: The FastAPI backend application described in this document.
- **Blob_Reader**: The service component that reads JSON files from Azure Blob Storage.
- **Dummy_Reader**: The service component that reads JSON files from the local `app/data/dummy/` directory.
- **Path_Resolver**: The service component that constructs the Azure Blob Storage path for a given set of query parameters.
- **Report_Service**: The orchestration service that selects between Blob_Reader and Dummy_Reader based on DATA_MODE, applies caching, and returns the parsed JSON.
- **DATA_MODE**: A configuration value (`dummy` or `azure_blob`) that controls which reader is used.
- **FY**: Financial Year — April to March (e.g., `2025-2026` = April 2025 to March 2026).
- **Quarter**: One of Q1 (Apr–Jun), Q2 (Jul–Sep), Q3 (Oct–Dec), Q4 (Jan–Mar).
- **Level**: The geographic aggregation level for a report — one of `national`, `state`, `district`, `block`, `panchayat`, or `village`.
- **State_Code**: A short uppercase code identifying a state (e.g., `AP` for Andhra Pradesh, `UP` for Uttar Pradesh, `INDIA` for national).
- **Report_File**: A pre-aggregated JSON file stored in Azure Blob Storage or the local dummy directory.
- **Cache**: An in-memory TTL cache that stores parsed JSON responses to avoid repeated Blob reads.
- **PLD**: Potential Lakhpati Didi — a woman identified as a candidate to achieve ₹1,00,000+ annual income.
- **Lakhpati_Didi**: A woman currently earning ₹1,00,000 or more annually.
- **SHG**: Self Help Group — a community savings and credit group of rural women.
- **Member_Code**: A unique identifier for an individual SHG member (e.g., `M001`).
- **CORS**: Cross-Origin Resource Sharing — HTTP headers that allow the React frontend to call the API from a different origin.
- **TTL**: Time-to-live — the duration in seconds for which a cached entry remains valid.

---

## Requirements

### Requirement 1: Health Check Endpoint

**User Story:** As a DevOps engineer, I want a health check endpoint, so that I can verify the API is running and monitor its status in deployment pipelines.

#### Acceptance Criteria

1. THE API SHALL expose a `GET /api/v1/health` endpoint that returns HTTP 200.
2. WHEN the health endpoint is called, THE API SHALL return a JSON response containing: `status` (string, value `"ok"`), `app_env` (string, current environment), `data_mode` (string, current DATA_MODE value), and `timestamp` (ISO 8601 UTC string).
3. THE API SHALL return the health response within 100ms under normal operating conditions.
4. IF the API process is running but Azure Blob Storage is unreachable, THEN THE API SHALL still return HTTP 200 from the health endpoint with `status: "ok"` — the health check reflects process liveness, not dependency health.

---

### Requirement 2: Dashboard Metadata Endpoint

**User Story:** As a frontend developer, I want a metadata endpoint, so that I can retrieve available financial years, quarters, and configuration for the dashboard without hardcoding them.

#### Acceptance Criteria

1. THE API SHALL expose a `GET /api/v1/lakhpati/metadata` endpoint that accepts optional query parameters `fy` (financial year string, e.g., `2025-2026`) and `quarter` (e.g., `Q4`).
2. WHEN the metadata endpoint is called, THE API SHALL read the `DASHBOARD_METADATA.json` report file using the Path_Resolver and Report_Service.
3. THE API SHALL return the parsed JSON content of `DASHBOARD_METADATA.json` wrapped in the standard response envelope containing `meta`, `kpis`, and `data` fields.
4. IF the metadata report file is not found, THEN THE API SHALL return HTTP 404 with a structured error response containing `error.code: "REPORT_NOT_FOUND"`, `error.message`, and `error.details.blob_path`.

---

### Requirement 3: Filter Master Endpoint

**User Story:** As a frontend developer, I want a filters endpoint, so that I can populate filter dropdowns (states, districts, financial years, quarters) dynamically from the API.

#### Acceptance Criteria

1. THE API SHALL expose a `GET /api/v1/lakhpati/filters` endpoint that accepts optional query parameters `fy` and `quarter`.
2. WHEN the filters endpoint is called, THE API SHALL read the `FILTER_MASTER.json` report file using the Path_Resolver and Report_Service.
3. THE API SHALL return the parsed JSON content wrapped in the standard response envelope.
4. IF the filters report file is not found, THEN THE API SHALL return HTTP 404 with a structured error response.

---

### Requirement 4: Overview Report Endpoint

**User Story:** As a dashboard user, I want an overview endpoint, so that I can retrieve aggregated Lakhpati Didi KPIs and member counts for any geographic level.

#### Acceptance Criteria

1. THE API SHALL expose a `GET /api/v1/lakhpati/overview` endpoint that accepts query parameters: `fy` (required), `quarter` (required), `level` (required, one of `national`, `state`, `district`, `block`, `panchayat`, `village`), `state_code` (required when level is not `national`), `district_id` (required when level is `district`, `block`, `panchayat`, or `village`), `block_id` (required when level is `block`, `panchayat`, or `village`), and `panchayat_id` (required when level is `panchayat` or `village`).
2. WHEN the overview endpoint is called with `level=national`, THE Path_Resolver SHALL construct the blob path: `{BLOB_BASE_PREFIX}/{fy}/{quarter}/INDIA/NATIONAL_LAKHPATI_OVERVIEW_REPORT.json`.
3. WHEN the overview endpoint is called with `level=state`, THE Path_Resolver SHALL construct the blob path: `{BLOB_BASE_PREFIX}/{fy}/{quarter}/{state_code}/STATE_LAKHPATI_OVERVIEW_REPORT.json`.
4. WHEN the overview endpoint is called with `level=district`, THE Path_Resolver SHALL construct the blob path: `{BLOB_BASE_PREFIX}/{fy}/{quarter}/{state_code}/DISTRICT_LAKHPATI_OVERVIEW_REPORT.json`.
5. WHEN the overview endpoint is called with `level=block`, THE Path_Resolver SHALL construct the blob path: `{BLOB_BASE_PREFIX}/{fy}/{quarter}/{state_code}/{district_id}/BLOCK_LAKHPATI_OVERVIEW_REPORT.json`.
6. WHEN the overview endpoint is called with `level=panchayat`, THE Path_Resolver SHALL construct the blob path: `{BLOB_BASE_PREFIX}/{fy}/{quarter}/{state_code}/{district_id}/{block_id}/PANCHAYAT_LAKHPATI_OVERVIEW_REPORT.json`.
7. WHEN the overview endpoint is called with `level=village`, THE Path_Resolver SHALL construct the blob path: `{BLOB_BASE_PREFIX}/{fy}/{quarter}/{state_code}/{district_id}/{block_id}/{panchayat_id}/VILLAGE_LAKHPATI_OVERVIEW_REPORT.json`.
8. IF an invalid `level` value is provided, THEN THE API SHALL return HTTP 400 with `error.code: "INVALID_LEVEL"` and a message listing valid level values.
9. IF a required geographic parameter is missing for the requested level, THEN THE API SHALL return HTTP 400 with `error.code: "MISSING_PARAMETER"` and a message identifying the missing parameter.
10. IF the resolved report file is not found, THEN THE API SHALL return HTTP 404 with `error.code: "REPORT_NOT_FOUND"`.

---

### Requirement 5: Livelihood Report Endpoint

**User Story:** As a program analyst, I want a livelihood endpoint, so that I can retrieve income breakdown by livelihood category (farming, animal husbandry, trading, etc.) for a given geography.

#### Acceptance Criteria

1. THE API SHALL expose a `GET /api/v1/lakhpati/livelihood` endpoint that accepts query parameters: `fy` (required), `quarter` (required), `level` (required, one of `state`, `district`), `state_code` (required), and `district_id` (required when level is `district`).
2. WHEN the livelihood endpoint is called with `level=state`, THE Path_Resolver SHALL construct the blob path: `{BLOB_BASE_PREFIX}/{fy}/{quarter}/{state_code}/STATE_LAKHPATI_LIVELIHOOD_REPORT.json`.
3. WHEN the livelihood endpoint is called with `level=district`, THE Path_Resolver SHALL construct the blob path: `{BLOB_BASE_PREFIX}/{fy}/{quarter}/{state_code}/{district_id}/BLOCK_LAKHPATI_LIVELIHOOD_REPORT.json`.
4. THE API SHALL return the parsed JSON content wrapped in the standard response envelope.
5. IF an unsupported level is provided (e.g., `national`), THEN THE API SHALL return HTTP 400 with `error.code: "INVALID_LEVEL"`.
6. IF the resolved report file is not found, THEN THE API SHALL return HTTP 404 with `error.code: "REPORT_NOT_FOUND"`.

---

### Requirement 6: Social Inclusion Report Endpoint

**User Story:** As a program analyst, I want a social inclusion endpoint, so that I can retrieve demographic breakdowns (social category, PVTG, PWD, education, age group) for a given state.

#### Acceptance Criteria

1. THE API SHALL expose a `GET /api/v1/lakhpati/social-inclusion` endpoint that accepts query parameters: `fy` (required), `quarter` (required), `level` (required, one of `state`, `district`), and `state_code` (required).
2. WHEN the social-inclusion endpoint is called with `level=state`, THE Path_Resolver SHALL construct the blob path: `{BLOB_BASE_PREFIX}/{fy}/{quarter}/{state_code}/DISTRICT_LAKHPATI_SOCIAL_INCLUSION_REPORT.json`.
3. THE API SHALL return the parsed JSON content wrapped in the standard response envelope.
4. IF the resolved report file is not found, THEN THE API SHALL return HTTP 404 with `error.code: "REPORT_NOT_FOUND"`.

---

### Requirement 7: Quarterly Income Report Endpoint

**User Story:** As a program analyst, I want a quarterly income endpoint, so that I can retrieve Q1–Q4 income trends and reporting completion rates for a given state.

#### Acceptance Criteria

1. THE API SHALL expose a `GET /api/v1/lakhpati/quarterly-income` endpoint that accepts query parameters: `fy` (required), `quarter` (required), `level` (required, one of `state`), and `state_code` (required).
2. WHEN the quarterly-income endpoint is called with `level=state`, THE Path_Resolver SHALL construct the blob path: `{BLOB_BASE_PREFIX}/{fy}/{quarter}/{state_code}/STATE_LAKHPATI_QUARTERLY_INCOME_REPORT.json`.
3. THE API SHALL return the parsed JSON content wrapped in the standard response envelope.
4. IF the resolved report file is not found, THEN THE API SHALL return HTTP 404 with `error.code: "REPORT_NOT_FOUND"`.

---

### Requirement 8: Member Search Endpoint

**User Story:** As a field officer, I want a member search endpoint, so that I can search and paginate through SHG members within a given state and district.

#### Acceptance Criteria

1. THE API SHALL expose a `GET /api/v1/lakhpati/members` endpoint that accepts query parameters: `fy` (required), `quarter` (required), `state_code` (required), `district_id` (required), `page` (optional integer, default 1, minimum 1), `page_size` (optional integer, default 20, minimum 1, maximum 100), and `search` (optional string for filtering by member name or member code).
2. WHEN the members endpoint is called, THE Path_Resolver SHALL construct the blob path: `{BLOB_BASE_PREFIX}/{fy}/{quarter}/{state_code}/{district_id}/MEMBER_LAKHPATI_SEARCH_INDEX.json`.
3. THE API SHALL read the full member search index from the resolved path and apply server-side pagination.
4. WHEN a `search` parameter is provided, THE API SHALL filter the member list to records where `member_name` or `member_code` contains the search string (case-insensitive).
5. THE API SHALL return a response containing: `meta` (standard meta fields), `pagination` (object with `page`, `page_size`, `total_records`, `total_pages`), and `data` (array of member records for the current page).
6. WHEN `page` exceeds the total number of pages, THE API SHALL return HTTP 400 with `error.code: "INVALID_PAGE"`.
7. IF the member search index file is not found, THEN THE API SHALL return HTTP 404 with `error.code: "REPORT_NOT_FOUND"`.

---

### Requirement 9: Member Detail Endpoint

**User Story:** As a field officer, I want a member detail endpoint, so that I can retrieve the full profile, income, livelihood, and verification status for a specific SHG member.

#### Acceptance Criteria

1. THE API SHALL expose a `GET /api/v1/lakhpati/members/{member_code}` endpoint that accepts path parameter `member_code` and query parameters: `fy` (required), `quarter` (required), `state_code` (required), and `district_id` (required).
2. WHEN the member detail endpoint is called, THE Path_Resolver SHALL construct the blob path: `{BLOB_BASE_PREFIX}/{fy}/{quarter}/{state_code}/{district_id}/members/{member_code}.json`.
3. THE API SHALL return the parsed JSON content of the member detail file wrapped in the standard response envelope.
4. IF the member detail file is not found, THEN THE API SHALL return HTTP 404 with `error.code: "MEMBER_NOT_FOUND"` and `error.details.member_code`.
5. THE member detail response SHALL include: member profile (member_code, member_name, age, gender, social_category, education, pvtg, pwd), geography (state_name, district_name, block_name, panchayat_name, village_name), SHG info (shg_code, shg_name), quarterly income (q1_income through q4_income, annual_income), livelihood source income (ah, af, cb, ntfp, manufacturing, trading, services, wages, regular_source), and verification status (is_lakhpati_verified, is_pld, pld_approve_date, active_status).

---

### Requirement 10: Raw Report Endpoint

**User Story:** As a developer, I want a raw report endpoint, so that I can fetch any blob report by its full path for debugging and integration testing.

#### Acceptance Criteria

1. THE API SHALL expose a `GET /api/v1/lakhpati/report/raw` endpoint that accepts a required query parameter `path` (the full blob path relative to the container root).
2. WHEN `ENABLE_RAW_REPORT_ENDPOINT` is `false` or not set, THE API SHALL return HTTP 404 for all requests to this endpoint.
3. WHEN `ENABLE_RAW_REPORT_ENDPOINT` is `true`, THE API SHALL read the file at the specified path using the Report_Service and return the raw JSON content.
4. IF the specified path is not found, THEN THE API SHALL return HTTP 404 with `error.code: "REPORT_NOT_FOUND"`.

---

### Requirement 11: Blob Path Resolution

**User Story:** As a backend developer, I want a deterministic path resolver, so that every combination of FY, quarter, level, and geographic IDs maps to exactly one blob path with no ambiguity.

#### Acceptance Criteria

1. THE Path_Resolver SHALL construct blob paths using the pattern: `{BLOB_BASE_PREFIX}/{fy}/{quarter}/{state_code}/[{district_id}/][{block_id}/][{panchayat_id}/]{report_file_name}.json`.
2. THE Path_Resolver SHALL use `INDIA` as the state_code segment for national-level paths.
3. THE Path_Resolver SHALL include only the geographic ID segments required for the requested level — no trailing slashes or empty segments.
4. FOR ALL valid combinations of (fy, quarter, level, state_code, district_id, block_id, panchayat_id), THE Path_Resolver SHALL produce a path that is a valid Azure Blob Storage path (no double slashes, no leading slash, no spaces).
5. THE Path_Resolver SHALL map report types to file names as follows: overview → `{LEVEL_PREFIX}_LAKHPATI_OVERVIEW_REPORT.json`, livelihood → `{LEVEL_PREFIX}_LAKHPATI_LIVELIHOOD_REPORT.json`, social_inclusion → `DISTRICT_LAKHPATI_SOCIAL_INCLUSION_REPORT.json`, quarterly_income → `STATE_LAKHPATI_QUARTERLY_INCOME_REPORT.json`, member_search → `MEMBER_LAKHPATI_SEARCH_INDEX.json`, member_detail → `members/{member_code}.json`.
6. THE Path_Resolver SHALL map level values to level prefixes as follows: `national` → `NATIONAL`, `state` → `STATE`, `district` → `DISTRICT`, `block` → `BLOCK`, `panchayat` → `PANCHAYAT`, `village` → `VILLAGE`.
7. FOR ALL valid input combinations, THE Path_Resolver SHALL produce the same path when called multiple times with the same inputs (deterministic, no side effects).

---

### Requirement 12: Azure Blob Reader

**User Story:** As a backend developer, I want an Azure Blob reader service, so that the API can fetch pre-aggregated JSON report files from Azure Blob Storage in production.

#### Acceptance Criteria

1. WHEN `DATA_MODE=azure_blob`, THE API SHALL use the Blob_Reader to fetch report files from Azure Blob Storage using the `azure-storage-blob` Python SDK.
2. THE Blob_Reader SHALL connect to Azure Blob Storage using the `AZURE_STORAGE_CONNECTION_STRING` environment variable.
3. THE Blob_Reader SHALL read from the container specified by the `AZURE_STORAGE_CONTAINER` environment variable.
4. IF a blob at the specified path does not exist, THEN THE Blob_Reader SHALL raise a `ReportNotFoundError` with the blob path.
5. IF the Azure Blob Storage connection fails, THEN THE Blob_Reader SHALL raise a `BlobConnectionError` with a message that does not include the connection string value.
6. THE Blob_Reader SHALL parse the blob content as UTF-8 JSON and return the parsed Python object.
7. THE API SHALL never log or expose the `AZURE_STORAGE_CONNECTION_STRING` value in any log output, error message, or API response.

---

### Requirement 13: Dummy Local Reader

**User Story:** As a frontend developer, I want a dummy data mode, so that I can develop and test the frontend without requiring Azure Blob Storage access.

#### Acceptance Criteria

1. WHEN `DATA_MODE=dummy`, THE API SHALL use the Dummy_Reader to fetch report files from the local `app/data/dummy/` directory.
2. THE Dummy_Reader SHALL map blob paths to local file paths by replacing the `{BLOB_BASE_PREFIX}/` prefix with the local dummy directory path.
3. WHEN a requested file is not found at the exact mapped path, THE Dummy_Reader SHALL attempt a filename-only fallback by searching for a file with the same name in the `app/data/dummy/` root directory.
4. IF the file is not found at either the mapped path or the fallback path, THEN THE Dummy_Reader SHALL raise a `ReportNotFoundError` with the attempted paths.
5. THE Dummy_Reader SHALL parse the file content as UTF-8 JSON and return the parsed Python object.
6. THE Dummy_Reader SHALL be usable without any Azure credentials or network access.

---

### Requirement 14: In-Memory Caching

**User Story:** As a backend developer, I want in-memory TTL caching for report reads, so that repeated requests for the same report do not trigger redundant Blob Storage reads.

#### Acceptance Criteria

1. THE Report_Service SHALL cache the parsed JSON result of each successful report read in memory, keyed by the full blob path.
2. THE Cache SHALL expire entries after `CACHE_TTL_SECONDS` seconds (configurable via environment variable, default 300).
3. WHEN a cached entry exists and has not expired, THE Report_Service SHALL return the cached value without calling the Blob_Reader or Dummy_Reader.
4. WHEN a cached entry has expired, THE Report_Service SHALL fetch the report from the reader, update the cache, and return the fresh value.
5. THE Cache SHALL operate independently per API worker process — no distributed cache is required.
6. THE Cache SHALL not persist across API restarts.

---

### Requirement 15: Standard Response Envelope

**User Story:** As a frontend developer, I want all API responses to follow a consistent envelope format, so that the frontend can handle responses uniformly without per-endpoint parsing logic.

#### Acceptance Criteria

1. THE API SHALL wrap all successful report responses in a standard envelope with the following top-level fields: `meta` (object), `kpis` (object or null), and `data` (array or object).
2. THE `meta` field SHALL contain: `dashboard` (string, value `"lakhpati_dashboard"`), `report_name` (string), `financial_year` (string), `quarter` (string), `level` (string), `state_code` (string or null), `generated_at` (ISO 8601 UTC string), and `schema_version` (string, value `"1.0"`).
3. THE API SHALL return all error responses in a standard error envelope with a single top-level `error` field containing: `code` (string), `message` (string), and `details` (object, may be empty).
4. THE API SHALL return HTTP 400 for client errors (invalid parameters, missing required fields, invalid level values).
5. THE API SHALL return HTTP 404 when a report file or member record is not found.
6. THE API SHALL return HTTP 422 for request validation errors (Pydantic validation failures on query parameters).
7. THE API SHALL return HTTP 500 for unexpected server errors, with a generic error message that does not expose internal implementation details or stack traces.

---

### Requirement 16: CORS and Middleware

**User Story:** As a frontend developer, I want CORS headers configured on the API, so that the React dashboard running on localhost can call the API during development without browser security errors.

#### Acceptance Criteria

1. THE API SHALL apply CORS middleware allowing origins specified in the `CORS_ORIGINS` environment variable (comma-separated list).
2. THE API SHALL allow the HTTP methods: `GET`, `OPTIONS`.
3. THE API SHALL allow the HTTP headers: `Content-Type`, `Authorization`.
4. THE API SHALL log each incoming request with: HTTP method, path, query string (with sensitive values redacted), response status code, and response time in milliseconds.
5. THE API SHALL not log the value of the `Authorization` header or the `AZURE_STORAGE_CONNECTION_STRING` environment variable.

---

### Requirement 17: Configuration Management

**User Story:** As a DevOps engineer, I want all configuration managed via environment variables with documented defaults, so that the API can be deployed to different environments without code changes.

#### Acceptance Criteria

1. THE API SHALL read all configuration from environment variables using `pydantic-settings`.
2. THE API SHALL support the following environment variables: `APP_ENV` (default `dev`), `DATA_MODE` (default `dummy`, valid values `dummy` or `azure_blob`), `AZURE_STORAGE_CONNECTION_STRING` (no default, required when DATA_MODE is `azure_blob`), `AZURE_STORAGE_CONTAINER` (default `lokos`), `BLOB_BASE_PREFIX` (default `prod/lakhpati_dashboard`), `ENABLE_RAW_REPORT_ENDPOINT` (default `false`), `CACHE_TTL_SECONDS` (default `300`), and `CORS_ORIGINS` (default `http://localhost:3000,http://localhost:5173`).
3. IF `DATA_MODE=azure_blob` and `AZURE_STORAGE_CONNECTION_STRING` is not set, THEN THE API SHALL raise a configuration error at startup and refuse to start.
4. THE API SHALL provide an `.env.example` file documenting all supported environment variables with example values and descriptions.

---

### Requirement 18: Dummy Data Files

**User Story:** As a frontend developer, I want realistic dummy JSON files for all report types, so that I can develop and test all dashboard views without Azure Blob Storage access.

#### Acceptance Criteria

1. THE API SHALL include a `DASHBOARD_METADATA.json` dummy file containing available financial years, quarters, and dashboard configuration.
2. THE API SHALL include a `FILTER_MASTER.json` dummy file containing state list, district list for at least one state, and valid FY/quarter combinations.
3. THE API SHALL include a `NATIONAL_LAKHPATI_OVERVIEW_REPORT.json` dummy file containing national KPIs and a `data` array of at least 5 state rows, each with: `state_code`, `state_name`, `total_members`, `pld_members`, `verified_lakhpati`, `income_based_lakhpati`, `average_annual_income`, `reporting_completion_percent`.
4. THE API SHALL include a `STATE_LAKHPATI_OVERVIEW_REPORT.json` dummy file containing state-level KPIs.
5. THE API SHALL include a `DISTRICT_LAKHPATI_OVERVIEW_REPORT.json` dummy file containing a `data` array of at least 3 district rows, each with: `district_id`, `district_name`, `total_members`, `pld_members`, `verified_lakhpati`, `income_based_lakhpati`, `average_annual_income`, `reporting_completion_percent`.
6. THE API SHALL include a `BLOCK_LAKHPATI_OVERVIEW_REPORT.json` dummy file containing block-level overview data.
7. THE API SHALL include a `STATE_LAKHPATI_LIVELIHOOD_REPORT.json` dummy file containing a `data` array with at least 10 livelihood categories (Farming, Non-Farming, Animal Husbandry, Crop Based, Aqua Farming, NTFP, Manufacturing, Trading, Services, Wages, Regular Source), each with: `livelihood_category`, `members_involved`, `total_income`, `average_income`, `lakhpati_members`.
8. THE API SHALL include a `DISTRICT_LAKHPATI_SOCIAL_INCLUSION_REPORT.json` dummy file containing `social_category_distribution`, `pvtg_distribution`, `pwd_distribution`, `education_distribution`, and `age_group_distribution` arrays.
9. THE API SHALL include a `STATE_LAKHPATI_QUARTERLY_INCOME_REPORT.json` dummy file containing a `data` array of 4 quarterly records (Q1–Q4), each with: `quarter`, `total_income`, `members_reported`, `average_income`, `approval_completion_percent`.
10. THE API SHALL include a `MEMBER_LAKHPATI_SEARCH_INDEX.json` dummy file containing a `data` array of at least 30 member records, each with: `member_code`, `member_name`, `shg_code`, `shg_name`, `state_name`, `district_name`, `block_name`, `village_name`, `annual_income`, `is_lakhpati_verified`, `is_pld`, `livelihood_type`.
11. THE API SHALL include a `members/M001.json` dummy file containing the full member detail for member code `M001`, including all profile, geography, SHG, quarterly income, livelihood source income, and verification fields defined in Requirement 9.5.

---

### Requirement 19: Testing

**User Story:** As a backend developer, I want automated tests for path resolution, dummy mode, and API endpoints, so that I can verify correctness and prevent regressions.

#### Acceptance Criteria

1. THE API SHALL include a `tests/test_path_resolver.py` test file that verifies correct path generation for all level values (national, state, district, block, panchayat, village) and all report types.
2. THE API SHALL include a `tests/test_lakhpati_api.py` test file that verifies: the health endpoint returns HTTP 200, the overview endpoint returns HTTP 200 in dummy mode for national level, the overview endpoint returns HTTP 400 for an invalid level, the overview endpoint returns HTTP 404 when the dummy file is missing, the members endpoint returns paginated results, the members endpoint applies search filtering, and the member detail endpoint returns HTTP 404 for an unknown member code.
3. ALL tests SHALL use `pytest` and `httpx` (via FastAPI's `TestClient`).
4. ALL tests SHALL run in `DATA_MODE=dummy` without requiring Azure credentials or network access.
5. FOR ALL valid (fy, quarter, level, state_code) combinations, THE Path_Resolver SHALL produce a path that contains no double slashes, no leading slash, and no trailing slash.

---

### Requirement 20: Project Structure and Documentation

**User Story:** As a developer onboarding to the project, I want a clear project structure and README, so that I can run the API locally and understand how to switch between dummy and Azure modes.

#### Acceptance Criteria

1. THE API project SHALL follow the directory structure: `app/main.py`, `api/v1/lakhpati.py`, `api/v1/health.py`, `core/config.py`, `core/exceptions.py`, `services/blob_reader.py`, `services/dummy_reader.py`, `services/report_service.py`, `services/path_resolver.py`, `models/common.py`, `models/responses.py`, `app/data/dummy/` (dummy JSON files), `tests/test_path_resolver.py`, `tests/test_lakhpati_api.py`, `requirements.txt`, `README.md`, `.env.example`.
2. THE `README.md` SHALL include: project overview, prerequisites (Python 3.11+), installation steps, how to run in dummy mode, how to run in Azure Blob mode, example API calls with curl, blob path convention explanation, expected JSON response shape, and how to run tests.
3. THE `requirements.txt` SHALL include: `fastapi`, `uvicorn[standard]`, `pydantic[email]`, `pydantic-settings`, `azure-storage-blob`, `pytest`, `httpx`, and `pytest-asyncio`.
