# Lakhpati Synapse JSON Generator

Nightly Python batch job that reads Lakhpati Didi program data from Azure Synapse Analytics, computes all dashboard KPIs and aggregations, and writes pre-aggregated JSON files to Azure Blob Storage.

The FastAPI dashboard backend reads these JSON files directly — it never queries Synapse.

## Architecture

```
Azure Synapse → SynapseClient → clean_dataframe() → Transformers → Validator → BlobClient → Azure Blob Storage
                                                                              ↓
                                                                         LocalWriter → output/
```

## Prerequisites

- Python 3.11+
- ODBC Driver 18 for SQL Server (for real Synapse mode)
- pip

## Installation

```bash
cd lakhpati_json_generator
pip install -r requirements.txt
```

## Running in Dummy Mode (no Synapse required)

```bash
python -m lakhpati_json_generator.main \
  --financial-year 2025-2026 \
  --quarter Q4 \
  --dummy true \
  --write-local true \
  --write-blob false
```

Output files are written to `output/prod/lakhpati_dashboard/2025-2026/Q4/...`

## Running Against Synapse

```bash
export SYNAPSE_SERVER=your-workspace.sql.azuresynapse.net
export SYNAPSE_DATABASE=your_database
export SYNAPSE_USERNAME=your_user
export SYNAPSE_PASSWORD=your_password
export AZURE_STORAGE_CONNECTION_STRING="DefaultEndpointsProtocol=https;..."
export AZURE_STORAGE_CONTAINER=lokos

python -m lakhpati_json_generator.main \
  --financial-year 2025-2026 \
  --quarter Q4 \
  --write-blob true \
  --write-local false
```

## CLI Arguments

| Argument | Description | Default |
|---|---|---|
| `--financial-year` | FY to process (e.g. `2025-2026`) | `DEFAULT_FINANCIAL_YEAR` env var |
| `--quarter` | Quarter to process (`Q1`–`Q4`) | `DEFAULT_QUARTER` env var |
| `--states` | Comma-separated state codes to process (e.g. `AP,UP`) | All states |
| `--dummy` | `true`/`false` — use in-code DataFrames, no Synapse | `false` |
| `--write-local` | `true`/`false` — write JSON to local filesystem | `false` |
| `--write-blob` | `true`/`false` — upload JSON to Azure Blob Storage | `true` |

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `APP_ENV` | Environment name | `prod` |
| `DEFAULT_FINANCIAL_YEAR` | Default FY | `2025-2026` |
| `DEFAULT_QUARTER` | Default quarter | `Q4` |
| `SYNAPSE_SERVER` | Synapse SQL endpoint | — |
| `SYNAPSE_DATABASE` | Synapse database name | — |
| `SYNAPSE_USERNAME` | SQL username | — |
| `SYNAPSE_PASSWORD` | SQL password (never logged) | — |
| `SYNAPSE_DRIVER` | ODBC driver name | `ODBC Driver 18 for SQL Server` |
| `AZURE_STORAGE_CONNECTION_STRING` | Blob Storage connection string (never logged) | — |
| `AZURE_STORAGE_CONTAINER` | Blob container name | `lokos` |
| `BLOB_BASE_PREFIX` | Base path prefix in Blob | `prod/lakhpati_dashboard` |
| `LOCAL_OUTPUT_DIR` | Local output directory | `output` |
| `WRITE_TO_BLOB` | Upload to Blob Storage | `true` |
| `WRITE_TO_LOCAL` | Write to local filesystem | `false` |
| `LOG_LEVEL` | Logging level | `INFO` |
| `SCRIPT_VERSION` | Script version tag | `1.0.0` |
| `SCHEMA_VERSION` | JSON schema version | `1.0` |

## Blob Path Convention

| Report | Path |
|---|---|
| Dashboard Metadata | `{prefix}/{fy}/{quarter}/DASHBOARD_METADATA.json` |
| Filter Master | `{prefix}/{fy}/{quarter}/FILTER_MASTER.json` |
| Job Status | `{prefix}/{fy}/{quarter}/JOB_STATUS.json` |
| National Overview | `{prefix}/{fy}/{quarter}/INDIA/NATIONAL_LAKHPATI_OVERVIEW_REPORT.json` |
| State Overview | `{prefix}/{fy}/{quarter}/{state}/STATE_LAKHPATI_OVERVIEW_REPORT.json` |
| District Overview | `{prefix}/{fy}/{quarter}/{state}/DISTRICT_LAKHPATI_OVERVIEW_REPORT.json` |
| Block Overview | `{prefix}/{fy}/{quarter}/{state}/{district}/BLOCK_LAKHPATI_OVERVIEW_REPORT.json` |
| Panchayat Overview | `{prefix}/{fy}/{quarter}/{state}/{district}/{block}/PANCHAYAT_LAKHPATI_OVERVIEW_REPORT.json` |
| Village Overview | `{prefix}/{fy}/{quarter}/{state}/{district}/{block}/{panchayat}/VILLAGE_LAKHPATI_OVERVIEW_REPORT.json` |
| State Livelihood | `{prefix}/{fy}/{quarter}/{state}/STATE_LAKHPATI_LIVELIHOOD_REPORT.json` |
| District Livelihood | `{prefix}/{fy}/{quarter}/{state}/DISTRICT_LAKHPATI_LIVELIHOOD_REPORT.json` |
| Block Livelihood | `{prefix}/{fy}/{quarter}/{state}/{district}/BLOCK_LAKHPATI_LIVELIHOOD_REPORT.json` |
| State Social Inclusion | `{prefix}/{fy}/{quarter}/{state}/STATE_LAKHPATI_SOCIAL_INCLUSION_REPORT.json` |
| District Social Inclusion | `{prefix}/{fy}/{quarter}/{state}/DISTRICT_LAKHPATI_SOCIAL_INCLUSION_REPORT.json` |
| State Quarterly Income | `{prefix}/{fy}/{quarter}/{state}/STATE_LAKHPATI_QUARTERLY_INCOME_REPORT.json` |
| District Quarterly Income | `{prefix}/{fy}/{quarter}/{state}/DISTRICT_LAKHPATI_QUARTERLY_INCOME_REPORT.json` |
| Member Search Index | `{prefix}/{fy}/{quarter}/{state}/{district}/MEMBER_LAKHPATI_SEARCH_INDEX.json` |
| Member Detail | `{prefix}/{fy}/{quarter}/{state}/{district}/members/{member_code}.json` |

## Running Tests

```bash
pytest tests/ -v
```

All tests run without Azure credentials or a Synapse connection.

## Scheduling

Run nightly via any of:
- Azure Data Factory pipeline
- Azure Function Timer Trigger
- Azure Batch
- VM cron job: `0 2 * * * python -m lakhpati_json_generator.main --financial-year 2025-2026 --quarter Q4`
- GitHub Actions self-hosted runner

The script is CLI-friendly — any scheduler can invoke it.
