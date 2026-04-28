# Lakhpati Didi Dashboard

A national-level decision intelligence platform for the Ministry of Rural Development / NRLM. Monitors the progress of Self Help Group (SHG) women toward achieving ₹1,00,000+ annual income (Lakhpati status).

## Quick Start

```bash
# Install frontend dependencies
pnpm install

# Start frontend (MSW mocks all API calls — no backend needed)
pnpm dev
```

Open http://localhost:5173 and login with `admin@nrlm.gov.in` / `demo1234`

## Full Stack

```bash
# Terminal 1 — Backend
cd backend
pip install -r requirements.txt
DATA_MODE=dummy uvicorn app.main:app --reload --port 8000

# Terminal 2 — Frontend
pnpm dev
```

## Documentation

| Document | Description |
|---|---|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | System architecture, component map, data flow |
| [docs/DEVELOPER_GUIDE.md](docs/DEVELOPER_GUIDE.md) | Local setup, conventions, adding new features |
| [docs/API_REFERENCE.md](docs/API_REFERENCE.md) | All API endpoints, request/response shapes |
| [docs/PRODUCTION_GUIDE.md](docs/PRODUCTION_GUIDE.md) | **What to change before production** |
| [docs/DATA_PIPELINE.md](docs/DATA_PIPELINE.md) | Synapse → Blob batch job guide |
| [docs/SECURITY.md](docs/SECURITY.md) | Security model, known gaps, hardening checklist |
| [DEPLOYMENT_RUNBOOK.md](DEPLOYMENT_RUNBOOK.md) | Step-by-step deployment instructions |
| [KNOWN_ISSUES.md](KNOWN_ISSUES.md) | Tracked issues and limitations |

## System Components

| Component | Tech | Status |
|---|---|---|
| Frontend | React 18 + TypeScript + Vite + Tailwind | ✅ 11 pages, all wired to API |
| Backend API | FastAPI (Python) | ✅ 13 endpoints, JWT auth, tests passing |
| Batch Job | Python + pandas | ✅ Dummy mode proven, 65 tests passing |
| Data Source | Azure Synapse → Azure Blob Storage | ⚠️ Dummy data only — real pipeline pending |

## Test Results

```
Backend:   45/45 tests passing  (pytest)
Batch job: 65/65 tests passing  (pytest + hypothesis)
Frontend:  ~10 tests passing    (vitest + fast-check)
E2E:       10 tests written     (Playwright — not yet in CI)
```

## Login Credentials (Development)

| Email | Password | Role |
|---|---|---|
| `admin@nrlm.gov.in` | `demo1234` | National Admin (full access) |
| `state@nrlm.gov.in` | `demo1234` | State Officer (UP only) |

**These credentials are for development only.** See [docs/PRODUCTION_GUIDE.md](docs/PRODUCTION_GUIDE.md) for production authentication setup.

## Project Structure

```
├── src/                    # React frontend
├── backend/                # FastAPI backend
├── lakhpati_json_generator/ # Nightly batch job
├── docs/                   # All documentation
├── e2e/                    # Playwright E2E tests
├── mock-api-data/          # MSW mock JSON fixtures
├── docker-compose.yml      # Full stack Docker setup
├── DEPLOYMENT_RUNBOOK.md   # Deployment instructions
└── KNOWN_ISSUES.md         # Tracked issues
```
