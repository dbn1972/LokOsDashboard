# Implementation Plan: Lakhpati Synapse JSON Generator

## Overview

Build a production-quality Python batch job (`lakhpati_json_generator/`) that reads from Azure Synapse Analytics, computes all Lakhpati Didi KPIs, and writes 18 categories of dashboard-ready JSON files to Azure Blob Storage. The job is invoked via CLI and supports a `--dummy` mode for local development and CI without any Azure credentials.

Implementation language: **Python 3.11+**

## Tasks

- [x] 1. Project scaffold
  - Create the `lakhpati_json_generator/` directory with all sub-packages: `transformers/`, `utils/`, `tests/`
  - Create `lakhpati_json_generator/__init__.py`, `transformers/__init__.py`, `utils/__init__.py`, `tests/__init__.py` as empty init files
  - Create `requirements.txt` with: `pandas`, `numpy`, `pyodbc`, `azure-storage-blob`, `python-dotenv`, `pydantic-settings`, `tenacity`, `pytest`, `hypothesis`
  - Create `.env.example` documenting all environment variables from Requirement 15.2 with example values and descriptions
  - _Requirements: 15.3, 19.1_

- [x] 2. Config (`config.py`)
  - Implement `Settings(BaseSettings)` with all fields from Requirement 15.2 mapped 1-to-1 to environment variables
  - Use `pydantic.SecretStr` for `synapse_password` and `azure_storage_connection_string`
  - Set `model_config = SettingsConfigDict(env_file=".env", extra="ignore")`
  - Add startup validation: if `write_to_blob=True` and `azure_storage_connection_string` is empty, raise a descriptive `ValueError`
  - _Requirements: 15.1, 15.2, 15.4_

- [x] 3. Logger (`logger.py`)
  - Implement `get_logger(name)` that returns a `logging.Logger` configured with `LOG_LEVEL` from `Settings`
  - Use a structured format: `%(asctime)s %(levelname)s %(name)s — %(message)s`
  - Ensure `SYNAPSE_PASSWORD` and `AZURE_STORAGE_CONNECTION_STRING` values are never passed to any log call (enforced by using `SecretStr` throughout)
  - _Requirements: 16.1, 16.6_

- [x] 4. Utility modules
  - [x] 4.1 Implement `utils/date_utils.py`
    - `utc_now_iso() -> str` — returns current UTC time as ISO 8601 string (e.g. `2026-04-27T00:00:00Z`)
    - `fy_period_label(fy: str, quarter: str) -> str` — returns a human-readable label
    - _Requirements: 9.2_

  - [x] 4.2 Implement `utils/cleaning.py`
    - Define `STATE_ID_TO_CODE: dict[str, str]` mapping all Indian state IDs to uppercase state codes
    - Implement `clean_dataframe(df: pd.DataFrame) -> pd.DataFrame`:
      - Cast ID columns (`state_id`, `district_id`, `block_id`, `panchayat_id`, `village_id`, `member_id`) to `str`
      - Fill nulls in all income columns (q1–q4, annual, all 36 livelihood quarterly columns) with `0`
      - Derive `state_code` from `state_id` via `STATE_ID_TO_CODE`
      - Normalise `gender` to `{Male, Female, Other, Unknown}`
      - Normalise `social_category` to `{SC, ST, OBC, General, Unknown}`
      - Add `age_group` column: `Below 25 | 25-35 | 36-45 | 46-60 | Above 60 | Unknown`
      - Add `income_band` column: `Below 50k | 50k-1L | 1L-2L | 2L-5L | Above 5L`
      - Add boolean columns `is_income_lakhpati`, `is_verified_lakhpati`, `is_potential_lakhpati`
    - _Requirements: 4.1–4.8_

  - [x] 4.3 Implement `utils/json_utils.py`
    - `clean_doc(doc) -> dict` — recursively replaces `np.integer`, `np.floating`, `np.bool_`, `np.ndarray`, `pd.NA`, `float('nan')`, `float('inf')`, `float('-inf')` with native Python types or `None`
    - `LocalWriter` class with `write(path: str, doc: dict, base_dir: str) -> None` — mirrors blob path under `base_dir`, writes pretty-printed JSON (2-space indent)
    - `to_compact_json(doc: dict) -> str` — returns compact JSON string (no indentation) for blob upload
    - _Requirements: 9.3, 9.4, 9.5, 9.6, 12.7_

  - [x] 4.4 Implement `utils/validation.py`
    - `validate_document(doc: dict) -> bool`:
      - Checks `meta` field exists
      - Checks `meta.generated_at` is a valid ISO 8601 string
      - Checks `data` is a `list`
      - Checks all KPI values in `kpis` are numeric (int or float)
      - Checks no `NaN` or `Infinity` values remain
      - Checks no numpy/pandas types remain
    - Returns `False` and logs the specific failure reason for any check that fails
    - _Requirements: 13.1–13.6_

- [x] 5. PathBuilder (`path_builder.py`)
  - Implement `PathBuilder(base_prefix: str)` with `self.base_prefix = base_prefix.rstrip("/")`
  - Implement one method per report type matching the Blob Path Table in the design exactly:
    - `overview(fy, quarter, level, state_code=None, district_id=None, block_id=None, panchayat_id=None) -> str`
    - `livelihood(fy, quarter, level, state_code, district_id=None) -> str`
    - `social_inclusion(fy, quarter, level, state_code, district_id=None) -> str`
    - `quarterly_income(fy, quarter, level, state_code) -> str`
    - `member_search(fy, quarter, state_code, district_id) -> str`
    - `member_detail(fy, quarter, state_code, district_id, member_code) -> str`
    - `metadata(fy, quarter) -> str`
    - `filter_master(fy, quarter) -> str`
    - `job_status(fy, quarter) -> str`
  - All methods must guarantee: no `//`, no leading `/`, no trailing `/`
  - _Requirements: 10.1–10.13_

- [x] 6. Checkpoint — test PathBuilder
  - [ ]* 6.1 Write `tests/test_path_builder.py`
    - Parametrised example-based tests: one assertion per report type verifying the exact expected path string against the Blob Path Table
    - **Property 11: PathBuilder produces structurally valid paths for all inputs**
    - **Validates: Requirements 10.1–10.13, 18.4**
    - Use `hypothesis.given()` over `st.text(min_size=1)` for fy/quarter/state_code/district_id/block_id/panchayat_id; assert no `//`, no leading `/`, no trailing `/`; `@settings(max_examples=200)`
    - _Requirements: 18.1, 18.4_
  - Ensure all tests pass before proceeding. Ask the user if questions arise.

- [x] 7. SynapseClient (`synapse_client.py`)
  - Define `FY_TABLE_MAP: dict[str, str] = {"2024-2025": "dbo.dar_fy_24_25", "2025-2026": "dbo.dar_fy_25_26"}`
  - Implement `SynapseClient(settings: Settings, dummy: bool = False)`
  - Implement `load(financial_year: str) -> tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]`:
    - In real mode: connect via `pyodbc` using `SYNAPSE_*` env vars; load FY table, `dbo.dar_survey_data`, `dbo.member_profile`; on failure log error (never log password) and `sys.exit(1)`
    - In dummy mode: call `_dummy_dataframes()` with no network calls
  - Implement `_build_connection_string() -> str` — uses `.get_secret_value()` only here, never logged
  - Implement `_dummy_dataframes()` returning DataFrames with ≥10 rows, ≥2 states, ≥2 districts, ≥2 blocks, and at least one member satisfying each of: `is_lakhpati_verified=1`, `annual_income>=100000`, `is_pld=1`, `pvtg=1`, `pwd=1`
  - _Requirements: 2.1–2.4, 3.1–3.7, 17.1–17.5_

- [x] 8. BlobClient (`blob_client.py`)
  - Implement `BlobClient(settings: Settings)`
  - Implement `upload(blob_path: str, content: str) -> None` decorated with `@retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=1, max=4), reraise=True)`:
    - Uploads UTF-8 string to `azure_storage_container` at `blob_path`
    - Sets `content_type="application/json"` and `overwrite=True`
    - Logs the full blob path on success
    - Is a no-op when `write_to_blob=False`
  - Implement `is_enabled() -> bool`
  - Never log the connection string value
  - _Requirements: 12.1–12.6_

- [x] 9. Transformer base and GeoContext (`transformers/base.py`)
  - Define `@dataclass GeoContext` with fields: `fy`, `quarter`, `level`, `state_code=None`, `district_id=None`, `block_id=None`, `panchayat_id=None`
  - Implement `BaseTransformer(ABC)` with `__init__(self, settings: Settings)` and abstract `transform(df, context) -> dict`
  - Implement `wrap(report_name, context, kpis, data) -> dict` applying the standard JSON envelope (meta + kpis + data) using `utc_now_iso()` and `settings.dummy_mode`
  - _Requirements: 9.1, 9.2_

- [x] 10. Transformers
  - [x] 10.1 Implement `transformers/overview_transformer.py` — `OverviewTransformer`
    - Handle all six geographic levels (`national`, `state`, `district`, `block`, `panchayat`, `village`)
    - Compute all 10 KPIs from Requirement 5 via a single vectorised `groupby().agg()` call
    - Compute `reporting_completion_percent` as a separate `groupby` mean on `(quarters_entered / 4 * 100)` and merge in
    - Return envelope via `self.wrap()`
    - _Requirements: 5.1–5.10, 11.3–11.8_

  - [x] 10.2 Implement `transformers/livelihood_transformer.py` — `LivelihoodTransformer`
    - Define module-level `LIVELIHOOD_MAP` constant as specified in the design (9 specific + 3 aggregate categories)
    - For each category: filter by `flag_col`, compute `total_income`, `members_involved`, `average_income`, `lakhpati_members`
    - Compute KPIs: `total_livelihood_members`, `multi_livelihood_members`, `top_livelihood`
    - Handle state, district, and block levels
    - _Requirements: 6.1–6.6, 11.9–11.11_

  - [x] 10.3 Implement `transformers/social_inclusion_transformer.py` — `SocialInclusionTransformer`
    - Implement `_distribution(df, group_col) -> list[dict]` helper using `groupby().agg()` for members, verified_lakhpati, income_based_lakhpati, average_annual_income, percent
    - Produce all 7 distribution arrays: `social_category_distribution`, `pvtg_distribution`, `pwd_distribution`, `gender_distribution`, `education_distribution`, `age_group_distribution`, `active_status_distribution`
    - Return `data` as a dict (not a list) containing all 7 arrays
    - Handle state and district levels
    - _Requirements: 8.1–8.7, 11.12–11.13_

  - [x] 10.4 Implement `transformers/quarterly_income_transformer.py` — `QuarterlyIncomeTransformer`
    - Define `QUARTER_MAP` constant mapping Q1–Q4 to their income and approve_date columns
    - For each quarter: compute `total_income`, `members_reported`, `average_income`, `approved_records`, `approval_completion_percent`, `lakhpati_on_track`
    - Handle state and district levels
    - _Requirements: 7.1–7.5, 11.14–11.15_

  - [x] 10.5 Implement `transformers/member_transformer.py` — `MemberTransformer`
    - Produce search index (`MEMBER_LAKHPATI_SEARCH_INDEX.json`): one row per member with summary fields (member_code, name, state, district, block, annual_income, is_verified_lakhpati, is_income_lakhpati)
    - Produce member detail (`members/{member_code}.json`): `data` is a dict with keys `profile`, `geography`, `shg`, `quarterly_income`, `livelihood_source_income`, `livelihood_flags`, `verification`
    - _Requirements: 11.16–11.17_

  - [x] 10.6 Implement `transformers/filter_transformer.py` — `FilterTransformer`
    - Build `FILTER_MASTER.json` from unique values in `clean_df`: full state list (codes + names), districts per state, blocks per district
    - Include `valid_fy_quarter_combinations` from config
    - _Requirements: 11.2_

  - [x] 10.7 Implement `transformers/metadata_transformer.py` — `MetadataTransformer`
    - Build `DASHBOARD_METADATA.json` with: available financial years, quarters, last run timestamp, script version
    - _Requirements: 11.1_

- [x] 11. Checkpoint — test transformers and cleaning
  - [ ]* 11.1 Write `tests/test_cleaning.py`
    - **Property 2: Income column null-fill leaves no nulls**
    - **Validates: Requirements 4.2**
    - `hypothesis.given(dataframes_with_nulls())` — assert no nulls in any income column after `clean_dataframe()`
    - **Property 3: Age band assignment is exhaustive and correct**
    - **Validates: Requirements 4.6**
    - `hypothesis.given(st.one_of(st.integers(), st.floats(), st.none()))` — assert result is one of six canonical bands and matches boundary
    - **Property 4: Income band assignment is exhaustive and correct**
    - **Validates: Requirements 4.7**
    - `hypothesis.given(st.floats(min_value=0, allow_nan=False, allow_infinity=False))` — assert result is one of five canonical bands and matches threshold
    - **Property 5: Boolean flag derivations match their definitions**
    - **Validates: Requirements 4.8**
    - `hypothesis.given(member_rows())` — assert `is_income_lakhpati == (annual_income >= 100000)`, etc.
    - _Requirements: 18.2_

  - [ ]* 11.2 Write `tests/test_transformers.py`
    - **Property 6: KPI aggregation values match their definitions**
    - **Validates: Requirements 5.1–5.10**
    - `hypothesis.given(dataframes(...))` — generate random member DataFrames, run `OverviewTransformer`, assert each KPI equals its definition formula
    - **Property 7: Livelihood total income equals sum of quarterly columns**
    - **Validates: Requirements 6.1–6.4**
    - Generate DataFrames with random livelihood income columns; assert `total_income == sum(quarterly cols)` and `average_income` invariant
    - **Property 8: Quarterly income metrics match their definitions**
    - **Validates: Requirements 7.1–7.5**
    - Generate DataFrames with random `qN_income` and `qN_approve_date` values; assert each quarterly metric equals its definition
    - Example-based: one test per transformer with a fixed small DataFrame asserting the full output structure
    - _Requirements: 18.2_

  - [ ]* 11.3 Write `tests/test_json_schema.py`
    - **Property 9: NaN and Infinity values are eliminated after cleanup**
    - **Validates: Requirements 9.4**
    - `hypothesis.given(nested_dicts_with_nans())` — assert no NaN/Infinity after `clean_doc()`
    - **Property 10: All numpy and pandas types are converted to native Python types**
    - **Validates: Requirements 9.3**
    - Generate dicts containing numpy scalars at random nesting depth; assert all native Python types after `clean_doc()`
    - **Property 12: Validator correctly classifies valid and invalid documents**
    - **Validates: Requirements 13.1–13.6**
    - Generate valid and invalid documents; assert `validate_document()` returns the correct boolean
    - Example-based: assert envelope structure, `meta` fields, `data` is list
    - _Requirements: 18.3_

  - Ensure all tests pass before proceeding. Ask the user if questions arise.

- [x] 12. Main orchestrator (`main.py`)
  - Implement `main() -> int` (returns `0` on success, `1` on partial failure)
  - Parse CLI args: `--financial-year`, `--quarter`, `--states`, `--dummy`, `--write-local`, `--write-blob`; fall back to env vars; exit with non-zero and descriptive message if FY or quarter cannot be resolved
  - Instantiate `Settings`, override with CLI args, validate (fail-fast checks from Requirement 15.4 and 1.8–1.9)
  - Instantiate `SynapseClient`, `BlobClient`, `PathBuilder`, `LocalWriter`, all transformers
  - Call `synapse_client.load(financial_year)` → `clean_dataframe()` → `clean_df`
  - Generate global reports first: `MetadataTransformer`, `FilterTransformer` → validate → upload/write
  - Generate national overview report
  - Per-state loop: for each `state_code` in `config.states or clean_df["state_code"].unique()`:
    - Log progress (Requirement 16.3)
    - Run state-level transformers (overview, livelihood, social_inclusion, quarterly_income)
    - Per-district loop: run district-level transformers + `MemberTransformer` (search index + member details)
    - Per-district → per-block loop: run block-level transformers
    - Per-block → per-panchayat loop: run panchayat overview
    - Per-panchayat → per-village loop: run village overview
    - Wrap each transformer call in try/except; on error log at ERROR with geography context, append to `errors[]`, continue
  - Write `JOB_STATUS.json` (always, even on errors) with all fields from Requirement 11.18
  - Exit `0` on full success, `1` on partial failure
  - _Requirements: 1.1–1.9, 14.1–14.5, 16.2–16.5_

- [x] 13. Remaining tests
  - [ ]* 13.1 Write `tests/test_blob_client.py`
    - Mock `BlobServiceClient`; assert `upload_blob()` is called with correct path, `content_type="application/json"`, `overwrite=True`
    - Assert `upload()` is a no-op when `write_to_blob=False`
    - _Requirements: 18.7_

  - [ ]* 13.2 Write `tests/test_e2e_dummy.py`
    - Run full pipeline in dummy mode: `--dummy true --write-local true --write-blob false`
    - Assert all 18 report type files exist in the local output directory
    - Assert each file is valid JSON with the correct envelope structure (`meta`, `kpis`, `data`)
    - Assert `meta.source == "dummy"` in every file
    - Assert `JOB_STATUS.json` exists and has `status == "success"`
    - No Azure credentials required
    - _Requirements: 17.3, 17.4, 18.5, 18.6_

- [x] 14. Final checkpoint — full test suite
  - Run `pytest lakhpati_json_generator/tests/ -v` and ensure all tests pass
  - Ensure all tests pass without Azure credentials or a Synapse connection. Ask the user if questions arise.

- [x] 15. README (`README.md`)
  - Write `lakhpati_json_generator/README.md` covering:
    - Project overview and architecture summary
    - Prerequisites (Python 3.11+, ODBC Driver 18)
    - Installation steps (`pip install -r requirements.txt`)
    - How to run in dummy mode: `python -m lakhpati_json_generator.main --dummy true --write-local true --write-blob false`
    - How to run against Synapse: full CLI example with all required env vars
    - CLI argument reference (all 7 args from Requirement 1)
    - Blob path convention table (all 18 report types)
    - Environment variable reference (all vars from Requirement 15.2)
    - How to run tests: `pytest lakhpati_json_generator/tests/ -v`
  - _Requirements: 19.2_

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Checkpoints at tasks 6 and 11 ensure incremental validation before building dependent components
- Property tests use `hypothesis` with `@settings(max_examples=200)` and reference design property numbers
- Unit tests use `pytest` parametrize for example-based coverage
- All tests run without Azure credentials — dummy mode + mocked BlobClient covers the full pipeline
