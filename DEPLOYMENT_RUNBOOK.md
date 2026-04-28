# Deployment Runbook — Lakhpati Didi Dashboard

## Architecture Overview

```
Browser → React Frontend (Vite/static)
              ↓ VITE_API_BASE_URL
         FastAPI Backend (Python)
              ↓ DATA_MODE=azure_blob
         Azure Blob Storage ← Nightly Batch Job (lakhpati_json_generator)
                                    ↑
                              Azure Synapse Analytics
```

## Prerequisites

- Docker 24+ and Docker Compose v2
- Python 3.11+ (for batch job)
- Node.js 20+ and pnpm (for frontend dev)
- Azure Blob Storage account (for production)
- Azure Synapse workspace (for production data)

---

## Local Development (Dummy Mode — No Azure Required)

### 1. Start the backend

```bash
cd backend
cp .env.example .env
# Edit .env: DATA_MODE=dummy, WRITE_TO_BLOB=false
DATA_MODE=dummy uvicorn app.main:app --reload --port 8000
```

### 2. Start the frontend

```bash
# In project root
cp .env.example .env
# Edit .env: VITE_API_BASE_URL=http://localhost:8000
pnpm install
pnpm dev
```

Open http://localhost:5173

Login with: `admin@nrlm.gov.in` / `demo1234`

### 3. Run the batch job (dummy mode)

```bash
cd lakhpati_json_generator
pip install -r requirements.txt
python -m lakhpati_json_generator.main \
  --financial-year 2025-2026 \
  --quarter Q4 \
  --dummy true \
  --write-local true \
  --write-blob false
```

Output: `output/prod/lakhpati_dashboard/2025-2026/Q4/...`

---

## Docker Compose (Full Stack)

```bash
# Start backend + frontend
docker-compose up --build

# Backend: http://localhost:8000
# Frontend: http://localhost:5173
# API docs: http://localhost:8000/docs
```

### Environment variables for Docker

Edit `docker-compose.yml` or create a `.env` file:

```env
DATA_MODE=dummy                    # or azure_blob for production
AZURE_STORAGE_CONNECTION_STRING=   # required for azure_blob mode
AZURE_STORAGE_CONTAINER=lokos
BLOB_BASE_PREFIX=prod/lakhpati_dashboard
JWT_SECRET_KEY=change-this-in-production
CORS_ORIGINS=http://localhost:5173,https://your-domain.gov.in
```

---

## Production Deployment

### 1. Set environment variables

```bash
export DATA_MODE=azure_blob
export AZURE_STORAGE_CONNECTION_STRING="DefaultEndpointsProtocol=https;AccountName=..."
export AZURE_STORAGE_CONTAINER=lokos
export JWT_SECRET_KEY=$(openssl rand -hex 32)
export CORS_ORIGINS=https://lakhpati.nrlm.gov.in
```

### 2. Build and start backend

```bash
cd backend
docker build -t lakhpati-api:latest .
docker run -d \
  --name lakhpati-api \
  -p 8000:8000 \
  -e DATA_MODE=$DATA_MODE \
  -e AZURE_STORAGE_CONNECTION_STRING=$AZURE_STORAGE_CONNECTION_STRING \
  -e JWT_SECRET_KEY=$JWT_SECRET_KEY \
  -e CORS_ORIGINS=$CORS_ORIGINS \
  lakhpati-api:latest
```

### 3. Build and serve frontend

```bash
# In project root
VITE_API_BASE_URL=https://api.lakhpati.nrlm.gov.in pnpm build
# Serve dist/ via nginx or Azure Static Web Apps
```

### 4. Schedule the nightly batch job

```bash
# Azure Data Factory pipeline or cron:
# 0 2 * * * cd /app/lakhpati_json_generator && python -m lakhpati_json_generator.main \
#   --financial-year 2025-2026 --quarter Q4 \
#   --write-blob true --write-local false
```

---

## Health Checks

```bash
# Backend health
curl http://localhost:8000/api/v1/health

# Expected response:
# {"status":"ok","service":"lakhpati-dashboard-api","app_env":"prod","data_mode":"azure_blob","timestamp":"..."}
```

---

## Running Tests

```bash
# Frontend unit tests
pnpm test

# Backend API tests
cd backend && DATA_MODE=dummy pytest tests/ -v

# Batch job tests
cd lakhpati_json_generator && pytest tests/ -v

# E2E tests (requires dev server running)
pnpm dev &
pnpm test:e2e
```

---

## Troubleshooting

| Issue | Cause | Fix |
|---|---|---|
| 401 on all API calls | JWT token missing or expired | Re-login at /login |
| 404 on report endpoints | Blob files not generated | Run batch job or use DATA_MODE=dummy |
| CORS error in browser | CORS_ORIGINS not set | Add frontend URL to CORS_ORIGINS env var |
| Rate limit 429 | Too many requests | Wait 60 seconds or increase rate limit in `core/rate_limit.py` |
| Batch job fails | Synapse connection error | Check SYNAPSE_* env vars or use --dummy true |

---

## Known Limitations

- Authentication uses demo users hardcoded in `backend/api/v1/auth.py` — replace with real user store before production
- JWT uses HMAC-SHA256 with a shared secret — upgrade to RS256 with Azure Key Vault for production
- Rate limiter is in-memory per worker — use Redis-backed rate limiting for multi-worker deployments
- Member detail files only exist for M001–M030 in dummy mode
- PDF/image export is not yet implemented (shows "coming soon" toast)
