# Design Document — Lakhpati Synapse JSON Generator

## Overview

The Lakhpati Synapse JSON Generator is a nightly Python batch job (`lakhpati_json_generator/`) that:

1. Connects to Azure Synapse Analytics and loads three flat tables into in-memory pandas DataFrames.
2. Cleans and standardises the raw data (type coercion, null-fill, derived columns).
3. Runs a suite of vectorised pandas transformers to produce 18 categories of dashboard-ready JSON reports.
4. Validates every document before writing.
5. Uploads the JSON files to Azure Blob Storage at deterministic paths that the FastAPI backend reads directly.
6. Writes a `JOB_STATUS.json` summarising the run outcome.

The script is invoked via CLI (`python -m lakhpati_json_generator.main`) and supports a `--dummy` mode for local development without any Azure credentials.

### Design Goals

- **No runtime Synapse queries from the API** — the FastAPI backend is a pure JSON reader; all aggregation happens here.
- **Deterministic paths** — `PathBuilder` produces the same path for the same inputs every time, matching `backend/services/path_resolver.py` exactly.
- **Fail-fast on infrastructure errors, continue on per-geography errors** — a bad Synapse connection aborts the run; a bad district does not.
- **Testable without credentials** — dummy mode + mocked blob client means the full pipeline runs in CI with zero Azure dependencies.

---

## Architecture

```mermaid
flowchart TD
    CLI["CLI (main.py)\n--fy --quarter --states\n--dummy --write-blob --write-local"]
    CFG["Config (config.py)\nenv vars + pydantic-settings"]
    SC["SynapseClient\nsynapse_client.py"]
    CLEAN["Cleaner\nutils/cleaning.py"]
    TX["Transformer Registry\ntransformers/"]
    VAL["Validator\nutils/validation.py"]
    BC["BlobClient\nblob_client.py"]
    LW["LocalWriter\nutils/json_utils.py"]
    PB["PathBuilder\npath_builder.py"]
    JS["JOB_STATUS.json"]

    CLI --> CFG
    CFG --> SC
    SC -->|"raw DataFrames\n(fy_df, survey_df, profile_df)"| CLEAN
    CLEAN -->|"clean_df"| TX
    TX -->|"(path, doc)"| VAL
    VAL -->|"valid doc"| PB
    PB -->|"blob path"| BC
    PB -->|"local path"| LW
    BC --> JS
    LW --> JS
```

### Data Flow Summary

```
CLI args → Config → SynapseClient.load() → clean_df
  → for each state:
      for each transformer:
          doc = transformer.transform(clean_df, geo_context)
          validate(doc)
          path = PathBuilder.build(report_type, geo_context)
          BlobClient.upload(path, doc)   # if write_blob
          LocalWriter.write(path, doc)   # if write_local
  → write JOB_STATUS.json
```

---

## Components and Interfaces

### `main.py` — Orchestrator

Entry point. Parses CLI args, builds `Config`, instantiates all components, drives the per-state loop, and writes `JOB_STATUS.json`.

```python
def main() -> int:
    """Returns 0 on success, 1 on partial failure."""
```

**Per-state loop logic:**

```
states = config.states or clean_df["state_code"].unique()
for state_code in states:
    state_df = clean_df[clean_df["state_code"] == state_code]
    for district_id in state_df["district_id"].unique():
        district_df = state_df[state_df["district_id"] == district_id]
        # run district-level transformers
        for block_id in district_df["block_id"].unique():
            # run block-level transformers
            ...
```

---

### `config.py` — Configuration

Uses `pydantic-settings` `BaseSettings`. All fields map 1-to-1 to environment variables.

```python
class Settings(BaseSettings):
    app_env: str = "production"
    default_financial_year: str
    default_quarter: str
    synapse_server: str = ""
    synapse_database: str = ""
    synapse_username: str = ""
    synapse_password: SecretStr = SecretStr("")
    synapse_driver: str = "ODBC Driver 18 for SQL Server"
    azure_storage_connection_string: SecretStr = SecretStr("")
    azure_storage_container: str = "lokos"
    blob_base_prefix: str = "prod/lakhpati_dashboard"
    local_output_dir: str = "output"
    write_to_blob: bool = True
    write_to_local: bool = False
    log_level: str = "INFO"
    script_version: str = "1.0.0"
    schema_version: str = "1.0"
    dummy_mode: bool = False

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
```

CLI arguments override `Settings` values after construction. `SecretStr` ensures passwords never appear in `repr()` or logs.

---

### `synapse_client.py` — SynapseClient

Responsible for loading raw DataFrames. In dummy mode it returns small in-code DataFrames with no network calls.

```python
class SynapseClient:
    FY_TABLE_MAP: dict[str, str] = {
        "2024-2025": "dbo.dar_fy_24_25",
        "2025-2026": "dbo.dar_fy_25_26",
    }

    def __init__(self, settings: Settings, dummy: bool = False) -> None: ...

    def load(self, financial_year: str) -> tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
        """Returns (fy_df, survey_df, profile_df).
        Raises SystemExit on connection failure (fail-fast).
        """

    def _build_connection_string(self) -> str:
        """Never logs password."""

    def _dummy_dataframes(self) -> tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
        """Returns minimal in-code DataFrames covering ≥2 states, ≥2 districts,
        ≥2 blocks, with at least one member satisfying each special flag."""
```

**FY → table mapping** is a plain dict lookup; unsupported FY raises `SystemExit` with a message listing valid keys.

---

### `blob_client.py` — BlobClient

Wraps `azure-storage-blob` with tenacity retry.

```python
class BlobClient:
    def __init__(self, settings: Settings) -> None: ...

    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=1, max=4),
        reraise=True,
    )
    def upload(self, blob_path: str, content: str) -> None:
        """Uploads UTF-8 JSON string. Content-Type: application/json. Overwrite=True."""

    def is_enabled(self) -> bool:
        """Returns settings.write_to_blob."""
```

When `write_to_blob=False`, `upload()` is a no-op. The connection string is never logged.

---

### `path_builder.py` — PathBuilder

Pure, stateless path construction. Mirrors `backend/services/path_resolver.py` exactly so the FastAPI backend and the generator always agree on paths.

```python
class PathBuilder:
    def __init__(self, base_prefix: str) -> None:
        self.base_prefix = base_prefix.rstrip("/")

    def _base(self, fy: str, quarter: str) -> str:
        return f"{self.base_prefix}/{fy}/{quarter}"

    # One method per report type — see Data Models section for full list
    def overview(self, fy, quarter, level, state_code=None, ...) -> str: ...
    def livelihood(self, fy, quarter, level, state_code, district_id=None) -> str: ...
    def social_inclusion(self, fy, quarter, level, state_code, district_id=None) -> str: ...
    def quarterly_income(self, fy, quarter, level, state_code) -> str: ...
    def member_search(self, fy, quarter, state_code, district_id) -> str: ...
    def member_detail(self, fy, quarter, state_code, district_id, member_code) -> str: ...
    def metadata(self, fy, quarter) -> str: ...
    def filter_master(self, fy, quarter) -> str: ...
    def job_status(self, fy, quarter) -> str: ...
```

All methods guarantee: no double slashes, no leading slash, no trailing slash.

---

### `transformers/` — Transformer Suite

#### `transformers/base.py` — BaseTransformer

```python
from abc import ABC, abstractmethod
import pandas as pd

class BaseTransformer(ABC):
    """All transformers share the same interface."""

    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    @abstractmethod
    def transform(self, df: pd.DataFrame, context: GeoContext) -> dict:
        """Accepts a pre-filtered DataFrame and geographic context.
        Returns a JSON-serialisable dict (envelope not yet applied).
        """

    def wrap(self, report_name: str, context: GeoContext, kpis: dict | None, data: list | dict) -> dict:
        """Applies the standard JSON envelope."""
        return {
            "meta": {
                "dashboard": "lakhpati_dashboard",
                "report_name": report_name,
                "financial_year": context.fy,
                "quarter": context.quarter,
                "level": context.level,
                "state_code": context.state_code,
                "generated_at": utc_now_iso(),
                "source": "dummy" if self.settings.dummy_mode else "azure_synapse",
                "schema_version": self.settings.schema_version,
            },
            "kpis": kpis,
            "data": data,
        }
```

`GeoContext` is a small dataclass:

```python
@dataclass
class GeoContext:
    fy: str
    quarter: str
    level: str                    # national | state | district | block | panchayat | village
    state_code: str | None = None
    district_id: str | None = None
    block_id: str | None = None
    panchayat_id: str | None = None
```

#### `transformers/overview_transformer.py` — OverviewTransformer

Handles all six geographic levels. Receives a DataFrame already filtered to the parent scope (e.g., state-level receives the full state DataFrame; district-level receives the state DataFrame and groups by district).

**KPI aggregation** (vectorised, single `groupby`):

```python
agg = df.groupby(group_col).agg(
    total_members=("member_code", "nunique"),
    total_shgs=("shg_code", "nunique"),
    pld_members=("is_potential_lakhpati", "sum"),
    verified_lakhpati=("is_verified_lakhpati", "sum"),
    income_based_lakhpati=("is_income_lakhpati", "sum"),
    total_annual_income=("annual_income", "sum"),
    average_annual_income=("annual_income", "mean"),
    pvtg_members=("pvtg", "sum"),
    pwd_members=("pwd", "sum"),
).reset_index()
```

`reporting_completion_percent` is computed as a separate `groupby` mean on `(quarters_entered / 4 * 100)` and merged in.

#### `transformers/livelihood_transformer.py` — LivelihoodTransformer

Handles state, district, and block levels.

**Livelihood column mapping** (defined as a module-level constant):

```python
LIVELIHOOD_MAP: list[dict] = [
    {
        "category": "Animal Husbandry",
        "income_cols": ["ah_q1_income", "ah_q2_income", "ah_q3_income", "ah_q4_income"],
        "flag_col": "involved_in_animal_husbandry",
    },
    {
        "category": "Aqua Farming",
        "income_cols": ["af_q1_income", "af_q2_income", "af_q3_income", "af_q4_income"],
        "flag_col": "involved_in_aqua_farming",
    },
    {
        "category": "Crop Based",
        "income_cols": ["cb_q1_income", "cb_q2_income", "cb_q3_income", "cb_q4_income"],
        "flag_col": "involved_in_crop_based",
    },
    {
        "category": "NTFP",
        "income_cols": ["ntfp_q1_income", "ntfp_q2_income", "ntfp_q3_income", "ntfp_q4_income"],
        "flag_col": "involved_in_ntfp",
    },
    {
        "category": "Manufacturing",
        "income_cols": ["manufacturing_q1_income", "manufacturing_q2_income",
                        "manufacturing_q3_income", "manufacturing_q4_income"],
        "flag_col": "involved_in_manufacturing",
    },
    {
        "category": "Trading",
        "income_cols": ["trading_q1_income", "trading_q2_income",
                        "trading_q3_income", "trading_q4_income"],
        "flag_col": "involved_in_trading",
    },
    {
        "category": "Services",
        "income_cols": ["services_q1_income", "services_q2_income",
                        "services_q3_income", "services_q4_income"],
        "flag_col": "involved_in_services",
    },
    {
        "category": "Wages",
        "income_cols": ["wages_q1_income", "wages_q2_income",
                        "wages_q3_income", "wages_q4_income"],
        "flag_col": "involved_in_wages",
    },
    {
        "category": "Regular Source",
        "income_cols": ["regular_source_q1_income", "regular_source_q2_income",
                        "regular_source_q3_income", "regular_source_q4_income"],
        "flag_col": "involved_in_regular_source",
    },
    # Aggregate categories — use annual_income as approximation
    {
        "category": "Farming",
        "income_cols": None,          # uses annual_income
        "flag_col": "involved_in_farming",
    },
    {
        "category": "Non-Farming",
        "income_cols": None,
        "flag_col": "involved_in_non_farming",
    },
]
```

For each entry, the transformer:
1. Filters `df` to rows where `flag_col == 1`.
2. Computes `total_income` = sum of `income_cols` (or `annual_income` for aggregate categories).
3. Computes `members_involved` = count of filtered rows.
4. Computes `average_income` = `total_income / members_involved` (0 if denominator is 0).
5. Computes `lakhpati_members` = count where `is_income_lakhpati == True` in filtered rows.

KPIs: `total_livelihood_members` (any flag = 1), `multi_livelihood_members` (sum of flags > 1), `top_livelihood` (category with highest `members_involved`).

#### `transformers/quarterly_income_transformer.py` — QuarterlyIncomeTransformer

Handles state and district levels. Iterates over Q1–Q4:

```python
QUARTER_MAP = {
    "Q1": {"income": "q1_income", "approve_date": "q1_approve_date", "period_fn": q1_period},
    "Q2": {"income": "q2_income", "approve_date": "q2_approve_date", "period_fn": q2_period},
    "Q3": {"income": "q3_income", "approve_date": "q3_approve_date", "period_fn": q3_period},
    "Q4": {"income": "q4_income", "approve_date": "q4_approve_date", "period_fn": q4_period},
}
```

For each quarter:
- `total_income` = `df[income_col].sum()`
- `members_reported` = `((df[income_col] > 0) | df[approve_date_col].notna()).sum()`
- `average_income` = `df.loc[df[income_col] > 0, income_col].mean()` (0 if empty)
- `approved_records` = `df[approve_date_col].notna().sum()`
- `approval_completion_percent` = `approved_records / total_members * 100`
- `lakhpati_on_track` = members where cumulative income through this quarter × (4/N) ≥ 100 000

#### `transformers/social_inclusion_transformer.py` — SocialInclusionTransformer

Handles state and district levels. Produces a `data` dict (not a list) with seven distribution arrays. Each distribution is computed via a single `groupby` + `agg`:

```python
def _distribution(df, group_col, label_col=None) -> list[dict]:
    grp = df.groupby(group_col).agg(
        members=("member_code", "nunique"),
        verified_lakhpati=("is_verified_lakhpati", "sum"),
        income_based_lakhpati=("is_income_lakhpati", "sum"),
        average_annual_income=("annual_income", "mean"),
    ).reset_index()
    grp["percent"] = grp["members"] / grp["members"].sum() * 100
    return grp.to_dict("records")
```

Distributions: `social_category_distribution`, `pvtg_distribution`, `pwd_distribution`, `gender_distribution`, `education_distribution`, `age_group_distribution`, `active_status_distribution`.

#### `transformers/member_transformer.py` — MemberTransformer

Handles two outputs per district:

1. **Search index** (`MEMBER_LAKHPATI_SEARCH_INDEX.json`) — one row per member with summary fields.
2. **Member detail** (`members/{member_code}.json`) — full profile, geography, SHG, quarterly income, livelihood source income, livelihood flags, verification.

Member detail `data` is a dict (not a list) with keys: `profile`, `geography`, `shg`, `quarterly_income`, `livelihood_source_income`, `livelihood_flags`, `verification`.

#### `transformers/filter_transformer.py` — FilterTransformer

Builds `FILTER_MASTER.json` from the unique values in `clean_df`. Groups districts by state, blocks by district. Includes `valid_fy_quarter_combinations` from config.

#### `transformers/metadata_transformer.py` — MetadataTransformer

Builds `DASHBOARD_METADATA.json` from config values and the current run timestamp.

---

## Data Models

### JSON Envelope (all reports)

```json
{
  "meta": {
    "dashboard": "lakhpati_dashboard",
    "report_name": "STATE_LAKHPATI_OVERVIEW_REPORT",
    "financial_year": "2025-2026",
    "quarter": "Q4",
    "level": "state",
    "state_code": "UP",
    "generated_at": "2026-04-27T00:00:00Z",
    "source": "azure_synapse",
    "schema_version": "1.0"
  },
  "kpis": { ... },
  "data": [ ... ]
}
```

### Blob Path Table (all 18 report types)

| Report | Level | Path pattern |
|---|---|---|
| `DASHBOARD_METADATA.json` | global | `{prefix}/{fy}/{quarter}/DASHBOARD_METADATA.json` |
| `FILTER_MASTER.json` | global | `{prefix}/{fy}/{quarter}/FILTER_MASTER.json` |
| `JOB_STATUS.json` | global | `{prefix}/{fy}/{quarter}/JOB_STATUS.json` |
| `NATIONAL_LAKHPATI_OVERVIEW_REPORT.json` | national | `{prefix}/{fy}/{quarter}/INDIA/NATIONAL_LAKHPATI_OVERVIEW_REPORT.json` |
| `STATE_LAKHPATI_OVERVIEW_REPORT.json` | state | `{prefix}/{fy}/{quarter}/{state}/STATE_LAKHPATI_OVERVIEW_REPORT.json` |
| `DISTRICT_LAKHPATI_OVERVIEW_REPORT.json` | district | `{prefix}/{fy}/{quarter}/{state}/DISTRICT_LAKHPATI_OVERVIEW_REPORT.json` |
| `BLOCK_LAKHPATI_OVERVIEW_REPORT.json` | block | `{prefix}/{fy}/{quarter}/{state}/{district}/BLOCK_LAKHPATI_OVERVIEW_REPORT.json` |
| `PANCHAYAT_LAKHPATI_OVERVIEW_REPORT.json` | panchayat | `{prefix}/{fy}/{quarter}/{state}/{district}/{block}/PANCHAYAT_LAKHPATI_OVERVIEW_REPORT.json` |
| `VILLAGE_LAKHPATI_OVERVIEW_REPORT.json` | village | `{prefix}/{fy}/{quarter}/{state}/{district}/{block}/{panchayat}/VILLAGE_LAKHPATI_OVERVIEW_REPORT.json` |
| `STATE_LAKHPATI_LIVELIHOOD_REPORT.json` | state | `{prefix}/{fy}/{quarter}/{state}/STATE_LAKHPATI_LIVELIHOOD_REPORT.json` |
| `DISTRICT_LAKHPATI_LIVELIHOOD_REPORT.json` | district | `{prefix}/{fy}/{quarter}/{state}/DISTRICT_LAKHPATI_LIVELIHOOD_REPORT.json` |
| `BLOCK_LAKHPATI_LIVELIHOOD_REPORT.json` | block | `{prefix}/{fy}/{quarter}/{state}/{district}/BLOCK_LAKHPATI_LIVELIHOOD_REPORT.json` |
| `STATE_LAKHPATI_SOCIAL_INCLUSION_REPORT.json` | state | `{prefix}/{fy}/{quarter}/{state}/STATE_LAKHPATI_SOCIAL_INCLUSION_REPORT.json` |
| `DISTRICT_LAKHPATI_SOCIAL_INCLUSION_REPORT.json` | district | `{prefix}/{fy}/{quarter}/{state}/DISTRICT_LAKHPATI_SOCIAL_INCLUSION_REPORT.json` |
| `STATE_LAKHPATI_QUARTERLY_INCOME_REPORT.json` | state | `{prefix}/{fy}/{quarter}/{state}/STATE_LAKHPATI_QUARTERLY_INCOME_REPORT.json` |
| `DISTRICT_LAKHPATI_QUARTERLY_INCOME_REPORT.json` | district | `{prefix}/{fy}/{quarter}/{state}/DISTRICT_LAKHPATI_QUARTERLY_INCOME_REPORT.json` |
| `MEMBER_LAKHPATI_SEARCH_INDEX.json` | district | `{prefix}/{fy}/{quarter}/{state}/{district}/MEMBER_LAKHPATI_SEARCH_INDEX.json` |
| `members/{member_code}.json` | member | `{prefix}/{fy}/{quarter}/{state}/{district}/members/{member_code}.json` |

### JOB_STATUS.json

```json
{
  "run_id": "20260427T000000Z-lakhpati",
  "financial_year": "2025-2026",
  "quarter": "Q4",
  "started_at": "2026-04-27T00:00:00Z",
  "completed_at": "2026-04-27T00:12:34Z",
  "status": "success",
  "total_files_written": 342,
  "total_errors": 0,
  "errors": []
}
```

`errors` array entries:

```json
{
  "geography": "state=UP district=D003",
  "report": "BLOCK_LAKHPATI_OVERVIEW_REPORT",
  "error": "KeyError: 'block_id'"
}
```

### Cleaned DataFrame Schema

Key columns after `utils/cleaning.py`:

| Column | Type | Notes |
|---|---|---|
| `member_code` | `str` | PK |
| `shg_code` | `str` | |
| `state_id` | `str` | raw |
| `state_code` | `str` | derived via mapping dict |
| `district_id` | `str` | |
| `block_id` | `str` | |
| `panchayat_id` | `str` | |
| `village_id` | `str` | |
| `annual_income` | `float` | nulls → 0 |
| `q1_income`–`q4_income` | `float` | nulls → 0 |
| `ah_q1_income`–`regular_source_q4_income` | `float` | nulls → 0 (36 columns) |
| `is_income_lakhpati` | `bool` | `annual_income >= 100000` |
| `is_verified_lakhpati` | `bool` | `is_lakhpati_verified == 1` |
| `is_potential_lakhpati` | `bool` | `is_pld == 1` |
| `gender` | `str` | normalised |
| `social_category` | `str` | normalised |
| `age_group` | `str` | banded |
| `income_band` | `str` | banded |
| `pvtg` | `int` | 0/1 |
| `pwd` | `int` | 0/1 |
| `quarters_entered` | `int` | 0–4 |

### Livelihood Income Columns (36 total)

```
ah_q1_income, ah_q2_income, ah_q3_income, ah_q4_income
af_q1_income, af_q2_income, af_q3_income, af_q4_income
cb_q1_income, cb_q2_income, cb_q3_income, cb_q4_income
ntfp_q1_income, ntfp_q2_income, ntfp_q3_income, ntfp_q4_income
manufacturing_q1_income, manufacturing_q2_income, manufacturing_q3_income, manufacturing_q4_income
trading_q1_income, trading_q2_income, trading_q3_income, trading_q4_income
services_q1_income, services_q2_income, services_q3_income, services_q4_income
wages_q1_income, wages_q2_income, wages_q3_income, wages_q4_income
regular_source_q1_income, regular_source_q2_income, regular_source_q3_income, regular_source_q4_income
```

---

## Correctness Properties


*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

**Property reflection:** After reviewing all prework items, the following consolidations apply:
- Requirements 5.1–5.10 (KPI aggregation) are combined into one comprehensive property since they all test the same pattern: aggregation formula correctness over a grouped DataFrame.
- Requirements 4.8 (boolean derivations) and 4.6/4.7 (band assignments) are kept separate because they test different derivation logic.
- Requirements 10.1–10.13 and 18.4 are the same path invariant — kept as one property.
- Requirements 9.3 and 9.4 are kept separate: type conversion and NaN cleanup are distinct operations.

### Property 1: FY-to-table mapping is deterministic and injective

*For any* financial year string in the supported set, `SynapseClient.FY_TABLE_MAP[fy]` returns a non-empty string, and no two distinct FY strings map to the same table name.

**Validates: Requirements 2.4**

---

### Property 2: Income column null-fill leaves no nulls

*For any* DataFrame with arbitrary null patterns in income columns, after `clean_dataframe()` every income column (`q1_income` through `q4_income`, `annual_income`, and all 36 livelihood quarterly income columns) contains no null values and no negative values introduced by the fill.

**Validates: Requirements 4.2**

---

### Property 3: Age band assignment is exhaustive and correct

*For any* integer or float age value (including 0, negatives, and very large values), `assign_age_group(age)` returns exactly one of the six canonical band strings (`Below 25`, `25-35`, `36-45`, `46-60`, `Above 60`, `Unknown`), and the returned band matches the correct boundary condition for that age.

**Validates: Requirements 4.6**

---

### Property 4: Income band assignment is exhaustive and correct

*For any* non-negative numeric income value, `assign_income_band(income)` returns exactly one of the five canonical band strings (`Below 50k`, `50k-1L`, `1L-2L`, `2L-5L`, `Above 5L`), and the returned band matches the correct threshold for that value.

**Validates: Requirements 4.7**

---

### Property 5: Boolean flag derivations match their definitions

*For any* member row, the three derived boolean columns must satisfy their exact definitions:
- `is_income_lakhpati == (annual_income >= 100000)`
- `is_verified_lakhpati == (is_lakhpati_verified == 1)`
- `is_potential_lakhpati == (is_pld == 1)`

**Validates: Requirements 4.8**

---

### Property 6: KPI aggregation values match their definitions

*For any* DataFrame grouped by a geographic column, each computed KPI value must equal the result of applying its definition formula to that group:
- `total_members` == `nunique(member_code)`
- `total_shgs` == `nunique(shg_code)`
- `pld_members` == `sum(is_potential_lakhpati)`
- `verified_lakhpati` == `sum(is_verified_lakhpati)`
- `income_based_lakhpati` == `sum(is_income_lakhpati)`
- `total_annual_income` == `sum(annual_income)`
- `average_annual_income` == `mean(annual_income)`
- `pvtg_members` == `sum(pvtg == 1)`
- `pwd_members` == `sum(pwd == 1)`

**Validates: Requirements 5.1–5.10**

---

### Property 7: Livelihood total income equals sum of quarterly columns

*For any* DataFrame and any livelihood category with defined quarterly income columns, the computed `total_income` for that category must equal `sum(q1_col) + sum(q2_col) + sum(q3_col) + sum(q4_col)` over the members involved in that category. Additionally, `average_income == total_income / members_involved` when `members_involved > 0`, and `average_income == 0` when `members_involved == 0`.

**Validates: Requirements 6.1–6.4**

---

### Property 8: Quarterly income metrics match their definitions

*For any* DataFrame, for each quarter N in {1, 2, 3, 4}:
- `total_income` == `sum(qN_income)`
- `members_reported` == count of rows where `qN_income > 0` OR `qN_approve_date` is not null
- `average_income` == mean of `qN_income` among rows where `qN_income > 0` (0 if no such rows)
- `approved_records` == count of rows where `qN_approve_date` is not null
- `approval_completion_percent` == `approved_records / total_members * 100`

**Validates: Requirements 7.1–7.5**

---

### Property 9: NaN and Infinity values are eliminated after cleanup

*For any* nested dict/list document containing `float('nan')`, `float('inf')`, or `float('-inf')` values at arbitrary nesting depth, after `clean_doc(doc)` no such values remain — all are replaced with `None`.

**Validates: Requirements 9.4**

---

### Property 10: All numpy and pandas types are converted to native Python types

*For any* document dict produced by the transformer pipeline, after `clean_doc(doc)` no value at any nesting depth is an instance of `np.integer`, `np.floating`, `np.bool_`, `np.ndarray`, or `pd.NA`. All numeric values are `int` or `float`; all boolean values are `bool`.

**Validates: Requirements 9.3**

---

### Property 11: PathBuilder produces structurally valid paths for all inputs

*For any* valid combination of `(fy, quarter, level, state_code, district_id, block_id, panchayat_id)`, every path returned by `PathBuilder` must satisfy:
- No double slashes (`//` does not appear)
- No leading slash (does not start with `/`)
- No trailing slash (does not end with `/`)

**Validates: Requirements 10.1–10.13, 18.4**

---

### Property 12: Validator correctly classifies valid and invalid documents

*For any* document that is missing the `meta` field, or contains a non-list `data` field, or contains remaining `NaN`/`Infinity` values, or contains numpy/pandas types, `validate_document(doc)` must return `False`. *For any* document satisfying all structural requirements, `validate_document(doc)` must return `True`.

**Validates: Requirements 13.1–13.6**

---

## Error Handling

### Fail-Fast Errors (abort the run)

| Condition | Behaviour |
|---|---|
| Synapse connection failure | Log error, `sys.exit(1)` |
| Unsupported `--financial-year` | Log supported values, `sys.exit(1)` |
| `WRITE_TO_BLOB=true` but `AZURE_STORAGE_CONNECTION_STRING` not set | Log error, `sys.exit(1)` |
| `--financial-year` and `DEFAULT_FINANCIAL_YEAR` both absent | Log error, `sys.exit(1)` |
| `--quarter` and `DEFAULT_QUARTER` both absent | Log error, `sys.exit(1)` |

### Per-Geography Errors (continue the run)

| Condition | Behaviour |
|---|---|
| Transformer raises any exception for a state/district/block | Log at ERROR with geography context, append to `errors[]`, continue |
| Blob upload fails after 3 retries | Log at ERROR, append to `errors[]`, continue |
| Validation fails for a document | Log at ERROR, skip write, append to `errors[]`, continue |

### JOB_STATUS.json

Always written at the end of the run, even if the run encountered errors. `status` is `"success"` if `len(errors) == 0`, otherwise `"partial_failure"`. Exit code is `0` on success, `1` on partial failure.

### Sensitive Value Protection

`Settings.synapse_password` and `Settings.azure_storage_connection_string` are `pydantic.SecretStr`. They are never passed to `str()`, `repr()`, `format()`, or any logger call. The `_build_connection_string()` method uses `.get_secret_value()` only at the point of constructing the ODBC string, which is never logged.

---

## Testing Strategy

### Framework

- **pytest** — test runner and example-based tests
- **hypothesis** — property-based testing (minimum 100 iterations per property)
- No Azure credentials required for any test

### Test Files

#### `tests/test_path_builder.py`

- Example-based: one parametrised test per report type asserting the exact expected path string.
- Property-based (Property 11): `hypothesis.given()` over `st.text()` for fy/quarter/state_code/district_id/block_id/panchayat_id; assert no `//`, no leading `/`, no trailing `/`.

#### `tests/test_transformers.py`

- Property 6 (KPI aggregation): `hypothesis.given(dataframes(...))` — generate random member DataFrames, run `OverviewTransformer`, assert each KPI equals its definition.
- Property 7 (livelihood income): generate DataFrames with random livelihood income columns; assert `total_income == sum(quarterly cols)` and `average_income` invariant.
- Property 8 (quarterly income): generate DataFrames with random `qN_income` and `qN_approve_date` values; assert each quarterly metric equals its definition.
- Example-based: one test per transformer with a fixed small DataFrame asserting the full output structure.

#### `tests/test_json_schema.py`

- Property 9 (NaN cleanup): `hypothesis.given(nested_dicts_with_nans())` — assert no NaN/Infinity after `clean_doc()`.
- Property 10 (type conversion): generate dicts containing numpy scalars at random nesting depth; assert all native Python types after `clean_doc()`.
- Property 12 (validator): generate valid and invalid documents; assert `validate_document()` returns the correct boolean.
- Example-based: assert envelope structure, `meta` fields, `data` is list.

#### `tests/test_cleaning.py`

- Property 2 (null-fill): `hypothesis.given(dataframes_with_nulls())` — assert no nulls in income columns after `clean_dataframe()`.
- Property 3 (age bands): `hypothesis.given(st.integers())` — assert band is one of six canonical values and matches boundary.
- Property 4 (income bands): `hypothesis.given(st.floats(min_value=0))` — assert band is one of five canonical values and matches threshold.
- Property 5 (boolean flags): `hypothesis.given(member_rows())` — assert all three boolean derivations match their definitions.

#### `tests/test_e2e_dummy.py`

- End-to-end test: run full pipeline in dummy mode with `--write-local true --write-blob false`; assert all 18 report type files exist in the local output directory and each is valid JSON with the correct envelope structure.

#### `tests/test_blob_client.py`

- Mocked `BlobServiceClient`: assert `upload_blob()` is called with the correct path, `content_type="application/json"`, and `overwrite=True`.
- Assert `upload()` is a no-op when `write_to_blob=False`.

### Property Test Configuration

Each hypothesis test is tagged with a comment referencing the design property:

```python
# Feature: lakhpati-synapse-json-generator, Property 11: PathBuilder produces structurally valid paths
@given(fy=st.text(min_size=1), quarter=st.sampled_from(["Q1","Q2","Q3","Q4"]), ...)
@settings(max_examples=200)
def test_path_builder_no_double_slash(fy, quarter, ...):
    ...
```

### Unit Test Balance

Unit tests focus on:
- Specific path strings for each of the 18 report types (parametrised)
- Fixed-input transformer outputs asserting exact JSON structure
- Error path: missing fields, wrong types, NaN in output
- Blob client mock: correct arguments passed

Property tests handle:
- Input space coverage for path construction, aggregation formulas, type cleanup, band assignments
- Edge cases (empty DataFrames, all-null income, zero members_involved) are covered by hypothesis generators

---

## Project Directory Structure

```
lakhpati_json_generator/
├── main.py                                  # CLI entry point, orchestration loop
├── config.py                                # pydantic-settings Settings class
├── synapse_client.py                        # SynapseClient + dummy DataFrames
├── blob_client.py                           # BlobClient with tenacity retry
├── path_builder.py                          # PathBuilder — pure path construction
├── logger.py                                # logging setup, LOG_LEVEL from config
├── transformers/
│   ├── __init__.py
│   ├── base.py                              # BaseTransformer, GeoContext
│   ├── overview_transformer.py             # All 6 geographic levels
│   ├── livelihood_transformer.py           # State, district, block
│   ├── social_inclusion_transformer.py     # State, district
│   ├── quarterly_income_transformer.py     # State, district
│   ├── member_transformer.py               # Search index + member detail
│   ├── filter_transformer.py               # FILTER_MASTER.json
│   └── metadata_transformer.py             # DASHBOARD_METADATA.json
├── utils/
│   ├── __init__.py
│   ├── cleaning.py                          # clean_dataframe(), state_id→state_code map
│   ├── validation.py                        # validate_document()
│   ├── json_utils.py                        # clean_doc(), LocalWriter
│   └── date_utils.py                        # utc_now_iso(), fy_period_label()
├── tests/
│   ├── __init__.py
│   ├── test_path_builder.py
│   ├── test_transformers.py
│   ├── test_json_schema.py
│   ├── test_cleaning.py
│   ├── test_blob_client.py
│   └── test_e2e_dummy.py
├── requirements.txt
├── .env.example
└── README.md
```
