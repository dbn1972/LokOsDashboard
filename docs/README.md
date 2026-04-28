# Lakhpati Didi Dashboard — Documentation Index

This folder contains all developer, operator, and production documentation for the Lakhpati Didi Dashboard system.

## Documents

| [ARCHITECTURE.md](./ARCHITECTURE.md) | System architecture, component map, data flow |
| [INSTALLATION.md](./INSTALLATION.md) | Step-by-step installation for all environments |
| [DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md) | Local setup, development workflow, coding conventions |
| [API_REFERENCE.md](./API_REFERENCE.md) | All API endpoints, request/response shapes, error codes |
| [PRODUCTION_GUIDE.md](./PRODUCTION_GUIDE.md) | **What to change before going to production** |
| [DATA_PIPELINE.md](./DATA_PIPELINE.md) | Synapse → Blob batch job, scheduling, monitoring |
| [SECURITY.md](./SECURITY.md) | Security model, known gaps, hardening checklist |

## Quick Start

```bash
# Frontend only (no backend needed)
pnpm install && pnpm dev
# Login: admin@nrlm.gov.in / demo1234

# Full stack
cd backend && pip install -r requirements.txt
DATA_MODE=dummy uvicorn app.main:app --reload --port 8000
# In another terminal:
pnpm dev
```

## System Components

```
┌─────────────────────────────────────────────────────────┐
│  React Frontend (Vite + TypeScript + Tailwind)          │
│  http://localhost:5173                                   │
│  11 dashboard pages, React Query, MSW mock API          │
└──────────────────────┬──────────────────────────────────┘
                       │ VITE_API_BASE_URL
                       ▼
┌─────────────────────────────────────────────────────────┐
│  FastAPI Backend (Python)                               │
│  http://localhost:8000                                   │
│  13 endpoints, JWT auth, rate limiting, audit log       │
└──────────────────────┬──────────────────────────────────┘
                       │ DATA_MODE=azure_blob
                       ▼
┌─────────────────────────────────────────────────────────┐
│  Azure Blob Storage                                     │
│  container: lokos                                        │
│  prefix: prod/lakhpati_dashboard/{fy}/{quarter}/...     │
└──────────────────────▲──────────────────────────────────┘
                       │ writes JSON files nightly
┌─────────────────────────────────────────────────────────┐
│  Python Batch Job (lakhpati_json_generator)             │
│  Reads from Azure Synapse → generates JSON → uploads    │
│  Scheduled via Azure Data Factory at 02:00 IST          │
└──────────────────────┬──────────────────────────────────┘
                       │ SQL queries
                       ▼
┌─────────────────────────────────────────────────────────┐
│  Azure Synapse Analytics                                │
│  dbo.dar_fy_24_25, dbo.dar_fy_25_26                    │
│  dbo.dar_survey_data, dbo.member_profile                │
└─────────────────────────────────────────────────────────┘
```
