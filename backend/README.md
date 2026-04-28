# Lakhpati Didi Backend API

Production-quality FastAPI backend for the Lakhpati Didi Dashboard. Reads pre-aggregated JSON report files from Azure Blob Storage (or local dummy files) and serves them to the React frontend.

## Architecture

```
FastAPI API → Blob Path Resolver → Azure Blob Reader / Dummy Local Reader → JSON Response
```

- **No database, no ORM** — pure JSON-serving layer
- **Dual mode**: `DATA_MODE=dummy` for local dev, `DATA_MODE=azure_blob` for production
- **In-memory TTL cache** to avoid redundant blob reads
- **Drop-in replacement** for the MSW mock API — switch by changing `VITE_API_BASE_URL`

## Prerequisites

- Python 3.9+
- pip

## Installation

```bash
cd backend
pip install -r requirements.txt
```

## Running Locally

### Dummy Mode (no Azure required)

```bash
DATA_MODE=dummy uvicorn app.main:app --reload
```

The API starts at `http://localhost:8000`. All endpoints return data from `app/data/dummy/`.

### With .env file

```bash
cp .env.example .env
# Edit .env as needed
uvicorn app.main:app --reload
```

## Azure Blob Mode

Set the following in your `.env`:

```env
DATA_MODE=azure_blob
AZURE_STORAGE_CONNECTION_STRING=DefaultEndpointsProtocol=https;AccountName=...
AZURE_STORAGE_CONTAINER=lokos
BLOB_BASE_PREFIX=prod/lakhpati_dashboard
```

Then start:

```bash
uvicorn app.main:app --reload
```

## Running Tests

All tests run in dummy mode — no Azure credentials needed:

```bash
DATA_MODE=dummy pytest tests/ -v
```

With coverage:

```bash
DATA_MODE=dummy pytest tests/ --cov=. --cov-report=term-missing
```

## API Endpoints

### Health Check

```bash
curl http://localhost:8000/api/v1/health
```

### Dashboard Metadata

```bash
curl "http://localhost:8000/api/v1/lakhpati/metadata?fy=2025-2026&quarter=Q4"
```

### Filters

```bash
curl "http://localhost:8000/api/v1/lakhpati/filters?fy=2025-2026&quarter=Q4"
```

### Overview — National

```bash
curl "http://localhost:8000/api/v1/lakhpati/overview?fy=2025-2026&quarter=Q4&level=national"
```

### Overview — State

```bash
curl "http://localhost:8000/api/v1/lakhpati/overview?fy=2025-2026&quarter=Q4&level=state&state_code=UP"
```

### Overview — District list under a state

```bash
curl "http://localhost:8000/api/v1/lakhpati/overview?fy=2025-2026&quarter=Q4&level=district&state_code=UP"
```

### Overview — Block list under a district

```bash
curl "http://localhost:8000/api/v1/lakhpati/overview?fy=2025-2026&quarter=Q4&level=block&state_code=UP&district_id=D001"
```

### Livelihood Analytics

```bash
curl "http://localhost:8000/api/v1/lakhpati/livelihood?fy=2025-2026&quarter=Q4&level=state&state_code=UP"
```

### Social Inclusion

```bash
curl "http://localhost:8000/api/v1/lakhpati/social-inclusion?fy=2025-2026&quarter=Q4&level=state&state_code=UP"
```

### Quarterly Income Trend

```bash
curl "http://localhost:8000/api/v1/lakhpati/quarterly-income?fy=2025-2026&quarter=Q4&level=state&state_code=UP"
```

### Member Search (paginated)

```bash
curl "http://localhost:8000/api/v1/lakhpati/members?fy=2025-2026&quarter=Q4&state_code=UP&district_id=D001&page=1&page_size=10&search=sunita"
```

### Member Detail

```bash
curl "http://localhost:8000/api/v1/lakhpati/members/M001?fy=2025-2026&quarter=Q4&state_code=UP&district_id=D001"
```

### Raw Report (debug, requires ENABLE_RAW_REPORT_ENDPOINT=true)

```bash
curl "http://localhost:8000/api/v1/lakhpati/report/raw?path=prod/lakhpati_dashboard/2025-2026/Q4/UP/STATE_LAKHPATI_OVERVIEW_REPORT.json"
```

## Blob Path Convention

```
prod/lakhpati_dashboard/{fy}/{quarter}/{state_code}/[{district_id}/][{block_id}/][{panchayat_id}/]{report_file}.json
```

| Level | Example Path |
|---|---|
| National | `prod/lakhpati_dashboard/2025-2026/Q4/INDIA/NATIONAL_LAKHPATI_OVERVIEW_REPORT.json` |
| State | `prod/lakhpati_dashboard/2025-2026/Q4/AP/STATE_LAKHPATI_OVERVIEW_REPORT.json` |
| District list | `prod/lakhpati_dashboard/2025-2026/Q4/AP/DISTRICT_LAKHPATI_OVERVIEW_REPORT.json` |
| Block list | `prod/lakhpati_dashboard/2025-2026/Q4/AP/2001/BLOCK_LAKHPATI_OVERVIEW_REPORT.json` |
| Panchayat list | `prod/lakhpati_dashboard/2025-2026/Q4/AP/2001/3001/PANCHAYAT_LAKHPATI_OVERVIEW_REPORT.json` |
| Village list | `prod/lakhpati_dashboard/2025-2026/Q4/AP/2001/3001/4001/VILLAGE_LAKHPATI_OVERVIEW_REPORT.json` |
| Member search | `prod/lakhpati_dashboard/2025-2026/Q4/AP/2001/MEMBER_LAKHPATI_SEARCH_INDEX.json` |
| Member detail | `prod/lakhpati_dashboard/2025-2026/Q4/AP/2001/members/M001.json` |

## Expected Response Shape

### Success

```json
{
  "meta": {
    "dashboard": "lakhpati_dashboard",
    "report_name": "STATE_LAKHPATI_OVERVIEW_REPORT",
    "financial_year": "2025-2026",
    "quarter": "Q4",
    "level": "state",
    "state_code": "UP",
    "generated_at": "2026-04-27T18:00:00Z",
    "schema_version": "1.0"
  },
  "kpis": {
    "total_members": 425000,
    "pld_members": 125000,
    "verified_lakhpati": 110000
  },
  "data": []
}
```

### Error

```json
{
  "error": {
    "code": "REPORT_NOT_FOUND",
    "message": "Report not found: prod/lakhpati_dashboard/...",
    "details": {
      "blob_path": "prod/lakhpati_dashboard/..."
    }
  }
}
```

## Switching from MSW to Real API

The React frontend uses MSW mock API at `https://api.lakhpatididi.gov.in/v1`. To switch to this backend, set:

```env
VITE_API_BASE_URL=http://localhost:8000
```

All endpoint paths and response shapes are compatible.

## Project Structure

```
backend/
├── app/
│   ├── main.py              # FastAPI app, middleware, exception handlers
│   └── data/dummy/          # Local dummy JSON files
├── api/v1/
│   ├── health.py            # GET /api/v1/health
│   └── lakhpati.py          # All dashboard endpoints
├── core/
│   ├── config.py            # Pydantic settings
│   └── exceptions.py        # Typed exception hierarchy
├── services/
│   ├── path_resolver.py     # Blob path construction (pure functions)
│   ├── dummy_reader.py      # Local file reader with fallback
│   ├── blob_reader.py       # Azure Blob Storage reader
│   └── report_service.py    # Orchestration + TTL cache
├── models/
│   ├── common.py            # Query parameter models
│   └── responses.py         # Response envelope models
├── tests/
│   ├── test_path_resolver.py
│   └── test_lakhpati_api.py
├── requirements.txt
├── .env.example
└── README.md
```
