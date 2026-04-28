# Data Pipeline Guide

## Overview

The Lakhpati Didi data pipeline is a nightly batch job that:
1. Connects to Azure Synapse Analytics
2. Reads flat tables (`dbo.dar_fy_24_25`, `dbo.dar_fy_25_26`, etc.)
3. Computes all KPIs and aggregations using pandas
4. Writes 18 categories of pre-aggregated JSON files to Azure Blob Storage
5. The FastAPI backend reads these JSON files directly — it never queries Synapse

---

## Source Tables

| Table | Financial Year | Description |
|---|---|---|
| `dbo.dar_fy_24_25` | 2024-2025 | Annual report data for FY 2024-25 |
| `dbo.dar_fy_25_26` | 2025-2026 | Annual report data for FY 2025-26 |
| `dbo.dar_survey_data` | All years | Survey baseline data |
| `dbo.member_profile` | All years | Member master profile data |

### FY Table Schema

```
Geography:    state_id, state_name, district_id, district_name, block_id, block_name,
              panchayat_id, panchayat_name, village_id, village_name
Member/SHG:   member_id, member_code, member_name, shg_code, shg_name
Demographics: age, gender, pvtg, pwd, social_category, Highest_Education_Level, active_status
Lakhpati:     is_lakhpati_verified, is_pld, pld_approve_date
Income:       q1_income, q2_income, q3_income, q4_income, annual_income, quarters_entered
Approval:     q1_approve_date, q2_approve_date, q3_approve_date, q4_approve_date
Livelihood:   ah_q1_income...ah_q4_income, af_q1_income...af_q4_income,
              cb_q1_income...cb_q4_income, ntfp_q1_income...ntfp_q4_income,
              manufacturing_q1_income...manufacturing_q4_income,
              trading_q1_income...trading_q4_income,
              services_q1_income...services_q4_income,
              wages_q1_income...wages_q4_income,
              regular_source_q1_income...regular_source_q4_income
Flags:        involved_in_farming, involved_in_non_farming, involved_in_other,
              involved_in_animal_husbandry, involved_in_crop_based, involved_in_aqua_farming,
              involved_in_ntfp, involved_in_manufacturing, involved_in_trading,
              involved_in_services, involved_in_wages, involved_in_regular_source
```

---

## Business Rules

| Rule | Implementation |
|---|---|
| Income-based Lakhpati | `annual_income >= 100000` |
| Verified Lakhpati | `is_lakhpati_verified = 1` |
| Potential Lakhpati Didi (PLD) | `is_pld = 1` |
| Reporting completion % | `mean(quarters_entered / 4 * 100)` |
| Null income | Treated as 0 |
| FY 2024-2025 | Uses `dbo.dar_fy_24_25` |
| FY 2025-2026 | Uses `dbo.dar_fy_25_26` |

---

## Running the Batch Job

### Dummy mode (no Synapse required)

```bash
cd lakhpati_json_generator
python -m lakhpati_json_generator.main \
  --financial-year 2025-2026 \
  --quarter Q4 \
  --dummy true \
  --write-local true \
  --write-blob false
```

Output: `output/prod/lakhpati_dashboard/2025-2026/Q4/...`

### Against real Synapse (single state test)

```bash
export SYNAPSE_SERVER=your-workspace.sql.azuresynapse.net
export SYNAPSE_DATABASE=your_database
export SYNAPSE_USERNAME=your_user
export SYNAPSE_PASSWORD=your_password
export AZURE_STORAGE_CONNECTION_STRING="DefaultEndpointsProtocol=https;..."

python -m lakhpati_json_generator.main \
  --financial-year 2025-2026 \
  --quarter Q4 \
  --states AP \
  --write-blob true \
  --write-local false
```

### Full production run

```bash
python -m lakhpati_json_generator.main \
  --financial-year 2025-2026 \
  --quarter Q4 \
  --write-blob true \
  --write-local false
```

---

## Generated JSON Files

| File | Path | Description |
|---|---|---|
| `DASHBOARD_METADATA.json` | `{prefix}/{fy}/{quarter}/` | Available FYs, quarters, config |
| `FILTER_MASTER.json` | `{prefix}/{fy}/{quarter}/` | State/district/block lists |
| `JOB_STATUS.json` | `{prefix}/{fy}/{quarter}/` | Run status, file counts, errors |
| `NATIONAL_LAKHPATI_OVERVIEW_REPORT.json` | `.../INDIA/` | National KPIs + state rows |
| `STATE_LAKHPATI_OVERVIEW_REPORT.json` | `.../{state}/` | State KPIs + district rows |
| `DISTRICT_LAKHPATI_OVERVIEW_REPORT.json` | `.../{state}/` | All districts under state |
| `BLOCK_LAKHPATI_OVERVIEW_REPORT.json` | `.../{state}/{district}/` | All blocks under district |
| `PANCHAYAT_LAKHPATI_OVERVIEW_REPORT.json` | `.../{state}/{district}/{block}/` | All panchayats |
| `VILLAGE_LAKHPATI_OVERVIEW_REPORT.json` | `.../{state}/{district}/{block}/{panchayat}/` | All villages |
| `STATE_LAKHPATI_LIVELIHOOD_REPORT.json` | `.../{state}/` | 12 livelihood categories |
| `DISTRICT_LAKHPATI_LIVELIHOOD_REPORT.json` | `.../{state}/` | District-level livelihood |
| `BLOCK_LAKHPATI_LIVELIHOOD_REPORT.json` | `.../{state}/{district}/` | Block-level livelihood |
| `STATE_LAKHPATI_SOCIAL_INCLUSION_REPORT.json` | `.../{state}/` | 7 demographic distributions |
| `DISTRICT_LAKHPATI_SOCIAL_INCLUSION_REPORT.json` | `.../{state}/` | District demographics |
| `STATE_LAKHPATI_QUARTERLY_INCOME_REPORT.json` | `.../{state}/` | Q1-Q4 income metrics |
| `DISTRICT_LAKHPATI_QUARTERLY_INCOME_REPORT.json` | `.../{state}/` | District quarterly income |
| `MEMBER_LAKHPATI_SEARCH_INDEX.json` | `.../{state}/{district}/` | 30+ member summary rows |
| `members/{member_code}.json` | `.../{state}/{district}/members/` | Full member detail |

---

## Scheduling

The batch job is designed to be invoked by any external scheduler. It has no internal scheduler.

### Azure Data Factory (Recommended)

1. Create a pipeline with a Python activity
2. Set trigger: Daily at 02:00 IST (20:30 UTC)
3. Pass parameters: `--financial-year 2025-2026 --quarter Q4`
4. Monitor via `JOB_STATUS.json` in Blob Storage

### Azure Function Timer Trigger

```python
import subprocess
import azure.functions as func

def main(mytimer: func.TimerRequest) -> None:
    subprocess.run([
        "python", "-m", "lakhpati_json_generator.main",
        "--financial-year", "2025-2026",
        "--quarter", "Q4",
        "--write-blob", "true",
    ], check=True)
```

### VM Cron Job

```bash
# /etc/cron.d/lakhpati-batch
30 20 * * * lakhpati-user cd /app/lakhpati_json_generator && \
  python -m lakhpati_json_generator.main \
  --financial-year 2025-2026 --quarter Q4 \
  --write-blob true --write-local false \
  >> /var/log/lakhpati-batch.log 2>&1
```

---

## Monitoring

After each run, check `JOB_STATUS.json`:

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

Set up an Azure Monitor alert if `status != "success"` or `total_errors > 0`.

---

## Adding a New Financial Year

When a new FY table is added to Synapse (e.g., `dbo.dar_fy_26_27`):

1. Add the mapping in `lakhpati_json_generator/synapse_client.py`:
   ```python
   FY_TABLE_MAP: dict[str, str] = {
       "2024-2025": "dbo.dar_fy_24_25",
       "2025-2026": "dbo.dar_fy_25_26",
       "2026-2027": "dbo.dar_fy_26_27",  # ← add this
   }
   ```

2. Update `DEFAULT_FINANCIAL_YEAR` in the batch job environment

3. Run the batch job for the new FY:
   ```bash
   python -m lakhpati_json_generator.main --financial-year 2026-2027 --quarter Q1
   ```

4. Update `FILTER_MASTER.json` — it will automatically include the new FY after the next run

---

## Data Quality Checks

The batch job validates every JSON document before writing:
- `meta` field exists with all required sub-fields
- `generated_at` is a valid ISO 8601 timestamp
- `data` is a list or dict
- All KPI values are numeric
- No `NaN` or `Infinity` values
- No numpy/pandas types (all converted to native Python)

If validation fails, the document is skipped and the error is recorded in `JOB_STATUS.json`.

---

## Troubleshooting

| Problem | Cause | Fix |
|---|---|---|
| `Synapse connection failed` | Wrong credentials or network | Check `SYNAPSE_*` env vars, verify VPN/firewall |
| `Unsupported financial year` | FY not in `FY_TABLE_MAP` | Add mapping in `synapse_client.py` |
| `REPORT_NOT_FOUND` on backend | Blob file not generated | Run batch job or use `DATA_MODE=dummy` |
| `JOB_STATUS.json` shows errors | Per-geography transformer failure | Check `errors[]` array for specific geography and report |
| Large run time | Full national run with all states | Use `--states AP,UP` to test subset first |
