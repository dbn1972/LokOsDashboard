# Requirements Document

## Introduction

The Lakhpati Synapse JSON Generator is a production-quality Python batch script that runs nightly. It connects to Azure Synapse Analytics, reads Lakhpati Didi program flat tables and views, computes all required KPIs and aggregations, and writes dashboard-ready JSON files to Azure Blob Storage. The FastAPI dashboard backend reads these pre-generated JSON files directly — it never queries Synapse. The script supports CLI arguments for financial year, quarter, and state filtering, as well as a dummy mode for local development and testing without a live Synapse connection.

---

## Glossary

- **Script**: The `lakhpati_json_generator` Python batch application described in this document.
- **Synapse_Client**: The component responsible for connecting to Azure Synapse and loading flat table data into DataFrames.
- **Blob_Client**: The component responsible for uploading JSON files to Azure Blob Storage.
- **Path_Builder**: The component that constructs Azure Blob Storage paths from FY, quarter, and geographic identifiers.
- **Transformer**: A class that accepts a cleaned DataFrame and produces a dashboard-ready JSON structure.
- **FY**: Financial Year — April to March (e.g., `2025-2026` = April 2025 to March 2026).
- **Quarter**: One of Q1 (Apr–Jun), Q2 (Jul–Sep), Q3 (Oct–Dec), Q4 (Jan–Mar).
- **Lakhpati_Didi**: A rural woman earning ₹1,00,000 or more annually.
- **Verified_Lakhpati**: A member where `is_lakhpati_verified = 1`.
- **Income_Based_Lakhpati**: A member where `annual_income >= 100000`.
- **PLD**: Potential Lakhpati Didi — a member where `is_pld = 1`.
- **SHG**: Self Help Group — a community savings and credit group of rural women.
- **Member_Code**: A unique string identifier for an individual SHG member.
- **State_Code**: A short uppercase code identifying a state (e.g., `AP`, `UP`). Derived from `state_id` via a mapping dictionary.
- **Dummy_Mode**: An execution mode where the Script generates JSON from small in-code DataFrames without connecting to Synapse.
- **JSON_Envelope**: The standard JSON structure wrapping all output files: `{ "meta": {}, "kpis": {}, "data": [] }`.
- **JOB_STATUS**: A JSON file written at the end of each run recording success/failure counts and any per-geography errors.
- **BLOB_BASE_PREFIX**: The base path prefix in Blob Storage, default `prod/lakhpati_dashboard`.
- **Container**: The Azure Blob Storage container name, default `lokos`.

---

## Requirements

### Requirement 1: CLI Entry Point and Argument Parsing

**User Story:** As a DevOps engineer, I want to invoke the script from the command line with explicit financial year, quarter, and optional filters, so that I can run targeted nightly jobs and ad-hoc backfills.

#### Acceptance Criteria

1. THE Script SHALL accept a `--financial-year` CLI argument (e.g., `2025-2026`) that specifies which FY to process.
2. THE Script SHALL accept a `--quarter` CLI argument (e.g., `Q4`) that specifies which quarter to process.
3. WHEN `--financial-year` or `--quarter` is not provided, THE Script SHALL fall back to the `DEFAULT_FINANCIAL_YEAR` and `DEFAULT_QUARTER` environment variables respectively.
4. THE Script SHALL accept an optional `--states` CLI argument (comma-separated state codes, e.g., `AP,AN`) to restrict processing to specific states.
5. THE Script SHALL accept an optional `--dummy` CLI argument (`true`/`false`) that enables dummy mode, overriding the `DUMMY_MODE` environment variable.
6. THE Script SHALL accept an optional `--write-local` CLI argument (`true`/`false`) that enables writing JSON files to the local filesystem.
7. THE Script SHALL accept an optional `--write-blob` CLI argument (`true`/`false`) that enables uploading JSON files to Azure Blob Storage.
8. IF `--financial-year` is not provided and `DEFAULT_FINANCIAL_YEAR` is not set, THEN THE Script SHALL exit with a non-zero status code and a descriptive error message.
9. IF `--quarter` is not provided and `DEFAULT_QUARTER` is not set, THEN THE Script SHALL exit with a non-zero status code and a descriptive error message.

---

### Requirement 2: Financial Year to Synapse Table Mapping

**User Story:** As a data engineer, I want the script to automatically select the correct Synapse table based on the financial year argument, so that data from different fiscal years is never mixed.

#### Acceptance Criteria

1. WHEN `--financial-year 2024-2025` is specified, THE Synapse_Client SHALL query `dbo.dar_fy_24_25`.
2. WHEN `--financial-year 2025-2026` is specified, THE Synapse_Client SHALL query `dbo.dar_fy_25_26`.
3. IF an unsupported financial year is provided, THEN THE Script SHALL exit with a non-zero status code and a message listing supported financial years.
4. FOR ALL supported financial years, THE Script SHALL map the FY string to exactly one table name (deterministic, no side effects).

---

### Requirement 3: Synapse Connection and Data Loading

**User Story:** As a data engineer, I want the script to connect to Azure Synapse and load all required flat tables into memory, so that all downstream transformations operate on consistent in-memory DataFrames.

#### Acceptance Criteria

1. THE Synapse_Client SHALL connect to Azure Synapse using the `SYNAPSE_SERVER`, `SYNAPSE_DATABASE`, `SYNAPSE_USERNAME`, `SYNAPSE_PASSWORD`, and `SYNAPSE_DRIVER` environment variables.
2. THE Synapse_Client SHALL load the FY table (selected per Requirement 2) into a pandas DataFrame.
3. THE Synapse_Client SHALL load `dbo.dar_survey_data` into a pandas DataFrame.
4. THE Synapse_Client SHALL load `dbo.member_profile` into a pandas DataFrame.
5. IF the Synapse connection fails, THEN THE Script SHALL log the error and exit with a non-zero status code (fail fast — do not proceed with partial data).
6. THE Synapse_Client SHALL never log or expose the `SYNAPSE_PASSWORD` value in any log output or error message.
7. WHEN `--dummy true` is specified, THE Synapse_Client SHALL return small in-code DataFrames without establishing any network connection.

---

### Requirement 4: Data Cleaning and Standardisation

**User Story:** As a data engineer, I want all raw Synapse data cleaned and standardised before transformation, so that downstream KPI calculations are consistent and free of null/type errors.

#### Acceptance Criteria

1. THE Script SHALL convert all ID columns (`state_id`, `district_id`, `block_id`, `panchayat_id`, `village_id`, `member_id`) to string type.
2. THE Script SHALL replace null values in all income columns (`q1_income` through `q4_income`, `annual_income`, and all livelihood income columns) with `0`.
3. THE Script SHALL derive `state_code` from `state_id` using a mapping dictionary defined in `utils/cleaning.py`.
4. THE Script SHALL normalise `gender` values to a canonical set (e.g., `Male`, `Female`, `Other`, `Unknown`).
5. THE Script SHALL normalise `social_category` values to a canonical set (e.g., `SC`, `ST`, `OBC`, `General`, `Unknown`).
6. THE Script SHALL create an `age_group` column with bands: `Below 25`, `25-35`, `36-45`, `46-60`, `Above 60`, `Unknown` (null or non-numeric age → `Unknown`).
7. THE Script SHALL create an `income_band` column with bands: `Below 50k`, `50k-1L`, `1L-2L`, `2L-5L`, `Above 5L`.
8. THE Script SHALL create boolean columns `is_income_lakhpati` (`annual_income >= 100000`), `is_verified_lakhpati` (`is_lakhpati_verified = 1`), and `is_potential_lakhpati` (`is_pld = 1`).

---

### Requirement 5: KPI Aggregation

**User Story:** As a program analyst, I want accurate KPI values computed at every geographic level, so that the dashboard displays correct counts and averages for national, state, district, block, panchayat, and village views.

#### Acceptance Criteria

1. THE Script SHALL compute `total_members` as the count of distinct `member_code` values within the geographic group.
2. THE Script SHALL compute `total_shgs` as the count of distinct `shg_code` values within the geographic group.
3. THE Script SHALL compute `pld_members` as the count of members where `is_pld = 1`.
4. THE Script SHALL compute `verified_lakhpati` as the count of members where `is_lakhpati_verified = 1`.
5. THE Script SHALL compute `income_based_lakhpati` as the count of members where `annual_income >= 100000`.
6. THE Script SHALL compute `total_annual_income` as the sum of `annual_income` across the group (null treated as 0).
7. THE Script SHALL compute `average_annual_income` as the mean of `annual_income` across the group (null treated as 0).
8. THE Script SHALL compute `reporting_completion_percent` as the mean of `(quarters_entered / 4 * 100)` across the group.
9. THE Script SHALL compute `pvtg_members` as the count of members where `pvtg = 1`.
10. THE Script SHALL compute `pwd_members` as the count of members where `pwd = 1`.

---

### Requirement 6: Livelihood Income Aggregation

**User Story:** As a program analyst, I want livelihood income broken down by category at state and district level, so that I can identify which income sources contribute most to Lakhpati achievement.

#### Acceptance Criteria

1. THE Script SHALL compute total income per livelihood category by summing all four quarterly income columns for that category (e.g., Animal Husbandry = `ah_q1_income + ah_q2_income + ah_q3_income + ah_q4_income`).
2. THE Script SHALL compute livelihood totals for all nine categories: Animal Husbandry (`ah`), Aqua Farming (`af`), Crop Based (`cb`), NTFP (`ntfp`), Manufacturing (`manufacturing`), Trading (`trading`), Services (`services`), Wages (`wages`), Regular Source (`regular_source`).
3. THE Script SHALL compute `members_involved` per livelihood category using the corresponding involvement flag column (e.g., `involved_in_animal_husbandry`).
4. THE Script SHALL compute `average_income` per livelihood category as `total_income / members_involved` (0 if `members_involved = 0`).
5. THE Script SHALL compute `lakhpati_members` per livelihood category as the count of members in that category where `is_income_lakhpati = True`.
6. THE Script SHALL include Farming, Non-Farming, and Other as additional categories using `involved_in_farming`, `involved_in_non_farming`, and `involved_in_other` flags, with `annual_income` as the income approximation.

---

### Requirement 7: Quarterly Income Aggregation

**User Story:** As a program analyst, I want Q1–Q4 income metrics per state, so that I can track income reporting progress and approval rates across quarters.

#### Acceptance Criteria

1. FOR EACH quarter N in {1, 2, 3, 4}, THE Script SHALL compute `total_income` as the sum of `qN_income` across the group.
2. FOR EACH quarter N, THE Script SHALL compute `members_reported` as the count of members where `qN_income > 0` OR `qN_approve_date` is not null.
3. FOR EACH quarter N, THE Script SHALL compute `average_income` as the mean of `qN_income` among members where `qN_income > 0`.
4. FOR EACH quarter N, THE Script SHALL compute `approved_records` as the count of members where `qN_approve_date` is not null.
5. FOR EACH quarter N, THE Script SHALL compute `approval_completion_percent` as `approved_records / total_members * 100`.

---

### Requirement 8: Social Inclusion Aggregation

**User Story:** As a program analyst, I want demographic breakdowns at state and district level, so that I can assess program reach across marginalised groups.

#### Acceptance Criteria

1. THE Script SHALL produce a `social_category_distribution` array where each row contains: `category`, `members`, `verified_lakhpati`, `income_based_lakhpati`, `average_annual_income`.
2. THE Script SHALL produce a `pvtg_distribution` array with rows for PVTG and non-PVTG members, each containing the same five fields as above.
3. THE Script SHALL produce a `pwd_distribution` array with rows for PWD and non-PWD members.
4. THE Script SHALL produce a `gender_distribution` array with one row per normalised gender value.
5. THE Script SHALL produce an `education_distribution` array with one row per `Highest_Education_Level` value.
6. THE Script SHALL produce an `age_group_distribution` array with one row per age band defined in Requirement 4.6.
7. THE Script SHALL produce an `active_status_distribution` array with one row per `active_status` value.

---

### Requirement 9: JSON Envelope and Schema

**User Story:** As a backend developer, I want every generated JSON file to follow the standard envelope format, so that the FastAPI backend can parse all files uniformly without per-report logic.

#### Acceptance Criteria

1. THE Script SHALL wrap every output JSON file in an envelope with top-level fields: `meta` (object), `kpis` (object or null), and `data` (array).
2. THE `meta` field SHALL contain: `dashboard` (value `"lakhpati_dashboard"`), `report_name` (string), `financial_year` (string), `quarter` (string), `level` (string), `state_code` (string or null), `generated_at` (ISO 8601 UTC timestamp), `source` (value `"azure_synapse"` or `"dummy"` in dummy mode), and `schema_version` (value `"1.0"`).
3. THE Script SHALL convert all numpy and pandas scalar types (e.g., `np.int64`, `np.float64`, `pd.NA`) to native Python types before serialisation.
4. THE Script SHALL replace all `NaN`, `Infinity`, and `-Infinity` float values with `null` before serialisation.
5. THE Script SHALL write compact JSON (no indentation) when uploading to Blob Storage.
6. THE Script SHALL write pretty-printed JSON (2-space indentation) when writing to the local filesystem.

---

### Requirement 10: Blob Path Construction

**User Story:** As a data engineer, I want all output files stored at deterministic, well-structured Blob paths, so that the FastAPI backend can resolve any report path without ambiguity.

#### Acceptance Criteria

1. THE Path_Builder SHALL construct paths using the pattern: `{BLOB_BASE_PREFIX}/{fy}/{quarter}/{state_code}/[{district_id}/][{block_id}/][{panchayat_id}/]{report_file_name}.json`.
2. THE Path_Builder SHALL store `DASHBOARD_METADATA.json` at `{BLOB_BASE_PREFIX}/{fy}/{quarter}/DASHBOARD_METADATA.json`.
3. THE Path_Builder SHALL store `FILTER_MASTER.json` at `{BLOB_BASE_PREFIX}/{fy}/{quarter}/FILTER_MASTER.json`.
4. THE Path_Builder SHALL store `JOB_STATUS.json` at `{BLOB_BASE_PREFIX}/{fy}/{quarter}/JOB_STATUS.json`.
5. THE Path_Builder SHALL store national-level reports under `{BLOB_BASE_PREFIX}/{fy}/{quarter}/INDIA/`.
6. THE Path_Builder SHALL store state-level reports under `{BLOB_BASE_PREFIX}/{fy}/{quarter}/{state_code}/`.
7. THE Path_Builder SHALL store district-level reports under `{BLOB_BASE_PREFIX}/{fy}/{quarter}/{state_code}/` (district reports are per-state files containing all districts).
8. THE Path_Builder SHALL store block-level reports under `{BLOB_BASE_PREFIX}/{fy}/{quarter}/{state_code}/{district_id}/`.
9. THE Path_Builder SHALL store panchayat-level reports under `{BLOB_BASE_PREFIX}/{fy}/{quarter}/{state_code}/{district_id}/{block_id}/`.
10. THE Path_Builder SHALL store village-level reports under `{BLOB_BASE_PREFIX}/{fy}/{quarter}/{state_code}/{district_id}/{block_id}/{panchayat_id}/`.
11. THE Path_Builder SHALL store member detail files at `{BLOB_BASE_PREFIX}/{fy}/{quarter}/{state_code}/{district_id}/members/{member_code}.json`.
12. THE Path_Builder SHALL store member search index files at `{BLOB_BASE_PREFIX}/{fy}/{quarter}/{state_code}/{district_id}/MEMBER_LAKHPATI_SEARCH_INDEX.json`.
13. FOR ALL valid input combinations, THE Path_Builder SHALL produce paths with no double slashes, no leading slash, and no trailing slash.

---

### Requirement 11: Report File Generation

**User Story:** As a data engineer, I want all 18 required report types generated per run, so that the dashboard backend has a complete, consistent set of JSON files for every FY/quarter combination.

#### Acceptance Criteria

1. THE Script SHALL generate `DASHBOARD_METADATA.json` containing available financial years, quarters, last run timestamp, and script version.
2. THE Script SHALL generate `FILTER_MASTER.json` containing the full list of states (with codes and names), districts per state, blocks per district, and valid FY/quarter combinations.
3. THE Script SHALL generate `NATIONAL_LAKHPATI_OVERVIEW_REPORT.json` with national KPIs and a `data` array of state-level rows.
4. THE Script SHALL generate one `STATE_LAKHPATI_OVERVIEW_REPORT.json` per state with state KPIs and a `data` array of district-level rows.
5. THE Script SHALL generate one `DISTRICT_LAKHPATI_OVERVIEW_REPORT.json` per state with a `data` array of all district rows for that state.
6. THE Script SHALL generate one `BLOCK_LAKHPATI_OVERVIEW_REPORT.json` per district with a `data` array of block rows.
7. THE Script SHALL generate one `PANCHAYAT_LAKHPATI_OVERVIEW_REPORT.json` per block with a `data` array of panchayat rows.
8. THE Script SHALL generate one `VILLAGE_LAKHPATI_OVERVIEW_REPORT.json` per panchayat with a `data` array of village rows.
9. THE Script SHALL generate one `STATE_LAKHPATI_LIVELIHOOD_REPORT.json` per state.
10. THE Script SHALL generate one `DISTRICT_LAKHPATI_LIVELIHOOD_REPORT.json` per state (containing all districts).
11. THE Script SHALL generate one `BLOCK_LAKHPATI_LIVELIHOOD_REPORT.json` per district.
12. THE Script SHALL generate one `STATE_LAKHPATI_SOCIAL_INCLUSION_REPORT.json` per state.
13. THE Script SHALL generate one `DISTRICT_LAKHPATI_SOCIAL_INCLUSION_REPORT.json` per state (containing all districts).
14. THE Script SHALL generate one `STATE_LAKHPATI_QUARTERLY_INCOME_REPORT.json` per state.
15. THE Script SHALL generate one `DISTRICT_LAKHPATI_QUARTERLY_INCOME_REPORT.json` per state.
16. THE Script SHALL generate one `MEMBER_LAKHPATI_SEARCH_INDEX.json` per district containing all member summary rows for that district.
17. THE Script SHALL generate one `members/{member_code}.json` per member containing the full member profile, geography, SHG info, quarterly income, livelihood source income, and verification status.
18. THE Script SHALL generate `JOB_STATUS.json` at the end of every run recording: `run_id`, `financial_year`, `quarter`, `started_at`, `completed_at`, `status` (`success` or `partial_failure`), `total_files_written`, `total_errors`, and an `errors` array of per-geography error objects.

---

### Requirement 12: Blob Upload

**User Story:** As a DevOps engineer, I want all generated JSON files uploaded to Azure Blob Storage with correct content type and retry logic, so that the dashboard backend always has fresh, accessible data after each nightly run.

#### Acceptance Criteria

1. THE Blob_Client SHALL upload files to the container specified by `AZURE_STORAGE_CONTAINER` (default `lokos`) using the `AZURE_STORAGE_CONNECTION_STRING` environment variable.
2. THE Blob_Client SHALL set `Content-Type: application/json` on every uploaded blob.
3. THE Blob_Client SHALL overwrite any existing blob at the same path.
4. THE Blob_Client SHALL retry failed uploads up to 3 times with exponential backoff (1s, 2s, 4s) before recording the failure.
5. THE Script SHALL log the full blob path of every successfully uploaded file.
6. WHEN `WRITE_TO_BLOB=false`, THE Blob_Client SHALL skip all upload operations without error.
7. WHEN `WRITE_TO_LOCAL=true`, THE Script SHALL write JSON files to the `LOCAL_OUTPUT_DIR` directory mirroring the blob path structure.

---

### Requirement 13: Validation Before Write

**User Story:** As a data engineer, I want every JSON document validated before it is written or uploaded, so that malformed or incomplete files never reach the dashboard backend.

#### Acceptance Criteria

1. THE Script SHALL verify that every output document contains a `meta` field before writing.
2. THE Script SHALL verify that `meta.generated_at` is present and is a valid ISO 8601 string.
3. THE Script SHALL verify that the `data` field is a list (not null, not a dict).
4. THE Script SHALL verify that all KPI values in the `kpis` field are numeric (int or float, not string, not null unless the field is explicitly nullable).
5. THE Script SHALL verify that no `NaN` or `Infinity` values remain in the document after cleaning.
6. THE Script SHALL verify that all numpy/pandas types have been converted to native Python types.
7. IF validation fails for a document, THEN THE Script SHALL log the validation error, skip writing that document, and record the failure in `JOB_STATUS.json`.

---

### Requirement 14: Error Handling and Partial Failure

**User Story:** As a DevOps engineer, I want the script to continue processing remaining geographies when one fails, so that a single bad state or district does not abort the entire nightly run.

#### Acceptance Criteria

1. IF the Synapse connection fails at startup, THEN THE Script SHALL exit immediately with a non-zero status code (fail fast).
2. IF generating or uploading a report for a specific geography fails, THEN THE Script SHALL log the error, record it in the `errors` array of `JOB_STATUS.json`, and continue processing remaining geographies.
3. THE Script SHALL set `JOB_STATUS.status` to `"partial_failure"` if any per-geography errors occurred, and `"success"` if all files were written without error.
4. THE Script SHALL always write `JOB_STATUS.json` at the end of the run, even if the run encountered errors.
5. THE Script SHALL exit with status code `0` on full success and `1` on partial failure.

---

### Requirement 15: Configuration Management

**User Story:** As a DevOps engineer, I want all configuration managed via environment variables with documented defaults, so that the script can be deployed to different environments without code changes.

#### Acceptance Criteria

1. THE Script SHALL read configuration from environment variables defined in `config.py` using `python-dotenv` or `pydantic-settings`.
2. THE Script SHALL support the following environment variables: `APP_ENV`, `DEFAULT_FINANCIAL_YEAR`, `DEFAULT_QUARTER`, `SYNAPSE_SERVER`, `SYNAPSE_DATABASE`, `SYNAPSE_USERNAME`, `SYNAPSE_PASSWORD`, `SYNAPSE_DRIVER`, `AZURE_STORAGE_CONNECTION_STRING`, `AZURE_STORAGE_CONTAINER` (default `lokos`), `BLOB_BASE_PREFIX` (default `prod/lakhpati_dashboard`), `LOCAL_OUTPUT_DIR`, `WRITE_TO_BLOB` (default `true`), `WRITE_TO_LOCAL` (default `false`), `LOG_LEVEL` (default `INFO`), `SCRIPT_VERSION`, and `SCHEMA_VERSION` (default `1.0`).
3. THE Script SHALL provide a `.env.example` file documenting all supported environment variables with example values and descriptions.
4. IF `WRITE_TO_BLOB=true` and `AZURE_STORAGE_CONNECTION_STRING` is not set, THEN THE Script SHALL exit with a non-zero status code and a descriptive error message at startup.

---

### Requirement 16: Logging

**User Story:** As a DevOps engineer, I want structured, levelled log output from every run, so that I can monitor progress, diagnose failures, and audit which files were written.

#### Acceptance Criteria

1. THE Script SHALL use Python's `logging` module configured via `logger.py` with the log level set from `LOG_LEVEL`.
2. THE Script SHALL log the start of each run with: `financial_year`, `quarter`, `dummy_mode`, `write_to_blob`, `write_to_local`.
3. THE Script SHALL log a progress message for each state being processed.
4. THE Script SHALL log the full blob path of every file successfully written or uploaded.
5. THE Script SHALL log errors at `ERROR` level with the geography context (state, district, etc.) and exception message.
6. THE Script SHALL never log the values of `SYNAPSE_PASSWORD` or `AZURE_STORAGE_CONNECTION_STRING`.

---

### Requirement 17: Dummy Mode

**User Story:** As a developer, I want a dummy mode that generates the same JSON structure from small in-code DataFrames, so that I can test the full pipeline locally without a Synapse connection.

#### Acceptance Criteria

1. WHEN dummy mode is active, THE Synapse_Client SHALL return small in-code DataFrames (minimum 10 member rows covering at least 2 states, 2 districts, 2 blocks) without any network calls.
2. WHEN dummy mode is active, THE Script SHALL set `meta.source` to `"dummy"` in all generated JSON files.
3. WHEN dummy mode is active, THE Script SHALL run the complete transformation and write pipeline (all 18 report types) using the dummy DataFrames.
4. WHEN dummy mode is active with `--write-blob false`, THE Script SHALL complete without requiring `AZURE_STORAGE_CONNECTION_STRING`.
5. THE dummy DataFrames SHALL include at least one member satisfying each of: `is_lakhpati_verified = 1`, `annual_income >= 100000`, `is_pld = 1`, `pvtg = 1`, `pwd = 1`.

---

### Requirement 18: Testing

**User Story:** As a developer, I want automated tests covering path building, KPI aggregation, and end-to-end dummy mode, so that I can verify correctness and prevent regressions.

#### Acceptance Criteria

1. THE Script SHALL include `tests/test_path_builder.py` verifying correct path generation for all 18 report types and all geographic levels.
2. THE Script SHALL include `tests/test_transformers.py` verifying: KPI aggregation (Requirement 5), livelihood aggregation (Requirement 6), quarterly income aggregation (Requirement 7), and social inclusion aggregation (Requirement 8).
3. THE Script SHALL include `tests/test_json_schema.py` verifying: JSON NaN cleanup, numpy/pandas type conversion, envelope structure validation, and local file writer output.
4. FOR ALL valid (fy, quarter, level, state_code, district_id, block_id, panchayat_id) combinations, THE Path_Builder SHALL produce a path with no double slashes, no leading slash, and no trailing slash (property-based test using `hypothesis` or `pytest` parametrize).
5. THE Script SHALL include an end-to-end test that runs the full pipeline in dummy mode with `--write-local true --write-blob false` and asserts that all 18 report types are written to the local output directory.
6. ALL tests SHALL run without requiring Azure credentials or a Synapse connection.
7. THE Script SHALL include a mocked Blob_Client test verifying that upload is called with the correct path, content type, and overwrite flag.

---

### Requirement 19: Project Structure

**User Story:** As a developer onboarding to the project, I want a clear, modular project structure, so that I can locate any component quickly and extend the script with new report types.

#### Acceptance Criteria

1. THE Script project SHALL follow the directory structure: `main.py`, `config.py`, `synapse_client.py`, `blob_client.py`, `path_builder.py`, `logger.py`, `transformers/__init__.py`, `transformers/base.py`, `transformers/overview_transformer.py`, `transformers/livelihood_transformer.py`, `transformers/social_inclusion_transformer.py`, `transformers/quarterly_income_transformer.py`, `transformers/member_transformer.py`, `transformers/filter_transformer.py`, `transformers/metadata_transformer.py`, `utils/__init__.py`, `utils/cleaning.py`, `utils/validation.py`, `utils/json_utils.py`, `utils/date_utils.py`, `tests/test_path_builder.py`, `tests/test_transformers.py`, `tests/test_json_schema.py`, `requirements.txt`, `.env.example`, `README.md`.
2. THE `README.md` SHALL include: project overview, prerequisites (Python 3.11+), installation steps, how to run in dummy mode, how to run against Synapse, CLI argument reference, blob path convention, environment variable reference, and how to run tests.
3. THE `requirements.txt` SHALL include at minimum: `pandas`, `pyodbc`, `azure-storage-blob`, `python-dotenv`, `pydantic-settings`, `pytest`, `hypothesis`, and `numpy`.
