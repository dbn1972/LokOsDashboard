# Installation Guide

## Lakhpati Didi Dashboard — Complete Installation Manual

This document covers every installation scenario from a developer's laptop to a production Azure deployment.

---

## Table of Contents

1. [System Requirements](#1-system-requirements)
2. [Option A — Frontend Only (Quickest Start)](#2-option-a--frontend-only-quickest-start)
3. [Option B — Frontend + Backend (Full Local Stack)](#3-option-b--frontend--backend-full-local-stack)
4. [Option C — Docker Compose (Recommended for Teams)](#4-option-c--docker-compose-recommended-for-teams)
5. [Option D — Batch Job Setup](#5-option-d--batch-job-setup)
6. [Option E — Production Azure Deployment](#6-option-e--production-azure-deployment)
7. [Verification Steps](#7-verification-steps)
8. [Troubleshooting](#8-troubleshooting)
9. [Uninstall / Reset](#9-uninstall--reset)

---

## 1. System Requirements

### Developer Machine (Options A–D)

| Requirement | Minimum | Recommended |
|---|---|---|
| Operating System | macOS 12+, Ubuntu 20.04+, Windows 10+ (WSL2) | macOS 14+ or Ubuntu 22.04 |
| RAM | 8 GB | 16 GB |
| Disk | 5 GB free | 10 GB free |
| Node.js | 18.x | 20.x LTS |
| pnpm | 8.x | 10.x |
| Python | 3.9 | 3.11 |
| pip | 23+ | latest |
| Git | 2.x | latest |
| Docker | 24+ (Option C only) | latest |
| Docker Compose | v2 (Option C only) | latest |

### Production Server (Option E)

| Requirement | Specification |
|---|---|
| Azure App Service | B2 tier minimum (2 vCPU, 3.5 GB RAM) |
| Azure Static Web Apps | Free or Standard tier |
| Azure Blob Storage | Standard LRS |
| Azure Synapse Analytics | Existing workspace (data source) |
| Python | 3.11 (App Service runtime) |
| ODBC Driver | ODBC Driver 18 for SQL Server (batch job only) |

---

## 2. Option A — Frontend Only (Quickest Start)

No backend required. All API calls are intercepted by MSW (Mock Service Worker) and return realistic mock data.

**Time to complete: ~5 minutes**

### Step 1 — Install Node.js and pnpm

**macOS:**
```bash
# Install Node.js via nvm (recommended)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
source ~/.bashrc  # or ~/.zshrc
nvm install 20
nvm use 20

# Install pnpm
npm install -g pnpm
```

**Ubuntu/Debian:**
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
npm install -g pnpm
```

**Windows (WSL2):**
```bash
# Inside WSL2 terminal
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
source ~/.bashrc
nvm install 20
npm install -g pnpm
```

**Verify:**
```bash
node --version   # Should show v20.x.x
pnpm --version   # Should show 10.x.x
```

### Step 2 — Clone the repository

```bash
git clone <repository-url> lakhpati-dashboard
cd lakhpati-dashboard
```

### Step 3 — Install frontend dependencies

```bash
pnpm install
```

This installs all packages listed in `package.json` including React, Vite, Tailwind, Recharts, MSW, and React Query.

### Step 4 — Create environment file

```bash
cp .env.example .env
```

The default `.env` contains:
```env
VITE_API_BASE_URL=http://localhost:8000
```

For frontend-only mode, this value is not used (MSW intercepts all requests).

### Step 5 — Start the development server

```bash
pnpm dev
```

Expected output:
```
  VITE v6.x.x  ready in 800 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

### Step 6 — Open in browser

Navigate to **http://localhost:5173**

You will be redirected to the login page. Use:
- **Email:** `admin@nrlm.gov.in`
- **Password:** `demo1234`

The dashboard will load with realistic mock data for all 11 pages.

---

## 3. Option B — Frontend + Backend (Full Local Stack)

Runs the React frontend connected to the FastAPI backend serving dummy JSON files. No Azure credentials required.

**Time to complete: ~15 minutes**

### Step 1 — Complete Option A steps 1–4 first

### Step 2 — Install Python

**macOS:**
```bash
# Install pyenv (recommended)
brew install pyenv
pyenv install 3.11.9
pyenv global 3.11.9

# Verify
python --version  # Should show Python 3.11.x
```

**Ubuntu/Debian:**
```bash
sudo apt-get update
sudo apt-get install -y python3.11 python3.11-pip python3.11-venv
sudo update-alternatives --install /usr/bin/python python /usr/bin/python3.11 1
```

**Windows (WSL2):**
```bash
sudo apt-get install -y python3.11 python3.11-pip
```

### Step 3 — Set up backend virtual environment

```bash
cd backend
python -m venv .venv

# Activate virtual environment
source .venv/bin/activate          # macOS/Linux
# OR
.venv\Scripts\activate             # Windows CMD
# OR
source .venv/Scripts/activate      # Windows Git Bash
```

### Step 4 — Install backend dependencies

```bash
pip install -r requirements.txt
```

This installs FastAPI, uvicorn, pydantic-settings, tenacity, pyotp, and other dependencies.

### Step 5 — Create backend environment file

```bash
cp .env.example .env
```

Edit `backend/.env`:
```env
APP_ENV=dev
DATA_MODE=dummy
JWT_SECRET_KEY=lakhpati-dev-secret-change-in-production
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
CACHE_TTL_SECONDS=300
ENABLE_RAW_REPORT_ENDPOINT=false
```

### Step 6 — Start the backend

```bash
# Make sure you are in the backend/ directory with venv activated
DATA_MODE=dummy uvicorn app.main:app --reload --port 8000
```

Expected output:
```
INFO  Lakhpati API started | mode=dummy | env=dev
INFO  Uvicorn running on http://0.0.0.0:8000
```

### Step 7 — Update frontend environment

In the project root `.env`:
```env
VITE_API_BASE_URL=http://localhost:8000
```

### Step 8 — Start the frontend (new terminal)

```bash
# In project root (not backend/)
pnpm dev
```

### Step 9 — Verify the connection

```bash
# Test backend health
curl http://localhost:8000/api/v1/health

# Expected:
# {"status":"ok","service":"lakhpati-dashboard-api","app_env":"dev","data_mode":"dummy","timestamp":"..."}
```

Open **http://localhost:5173**, login, and verify the Executive Overview page loads KPI data from the backend.

---

## 4. Option C — Docker Compose (Recommended for Teams)

Runs the complete stack in containers. Ensures consistent environment across all team members.

**Time to complete: ~20 minutes (first run, includes image build)**

### Step 1 — Install Docker

**macOS:**
```bash
# Download Docker Desktop from https://www.docker.com/products/docker-desktop/
# Or via Homebrew:
brew install --cask docker
open /Applications/Docker.app
```

**Ubuntu:**
```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER
newgrp docker
```

**Verify:**
```bash
docker --version          # Docker version 24.x.x
docker compose version    # Docker Compose version v2.x.x
```

### Step 2 — Clone the repository

```bash
git clone <repository-url> lakhpati-dashboard
cd lakhpati-dashboard
```

### Step 3 — Create environment files

```bash
# Frontend
cp .env.example .env

# Backend
cp backend/.env.example backend/.env
```

Edit `backend/.env`:
```env
APP_ENV=dev
DATA_MODE=dummy
JWT_SECRET_KEY=lakhpati-dev-secret-change-in-production
CORS_ORIGINS=http://localhost:5173
```

### Step 4 — Build and start all services

```bash
docker-compose up --build
```

First build takes 3–5 minutes. Subsequent starts take ~30 seconds.

Expected output:
```
✔ Container lakhpati-backend   Started
✔ Container lakhpati-frontend  Started
```

### Step 5 — Verify

| Service | URL | Expected |
|---|---|---|
| Frontend | http://localhost:5173 | Login page |
| Backend API | http://localhost:8000/api/v1/health | `{"status":"ok"}` |
| API Docs | http://localhost:8000/docs | Swagger UI |

### Useful Docker commands

```bash
# Stop all services
docker-compose down

# Stop and remove volumes
docker-compose down -v

# View logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Rebuild after code changes
docker-compose up --build

# Run backend tests inside container
docker-compose exec backend python -m pytest tests/ -v
```

---

## 5. Option D — Batch Job Setup

The nightly batch job reads from Azure Synapse and writes JSON to Azure Blob Storage. For local testing, use dummy mode.

**Time to complete: ~10 minutes (dummy mode)**

### Step 1 — Install Python (if not already done)

See Option B, Step 2.

### Step 2 — Install ODBC Driver (required for real Synapse connection only)

**macOS:**
```bash
brew tap microsoft/mssql-release https://github.com/Microsoft/homebrew-mssql-release
brew install msodbcsql18
```

**Ubuntu:**
```bash
curl https://packages.microsoft.com/keys/microsoft.asc | sudo apt-key add -
curl https://packages.microsoft.com/config/ubuntu/22.04/prod.list | sudo tee /etc/apt/sources.list.d/mssql-release.list
sudo apt-get update
sudo ACCEPT_EULA=Y apt-get install -y msodbcsql18
```

**Verify:**
```bash
odbcinst -q -d -n "ODBC Driver 18 for SQL Server"
# Should show driver details
```

### Step 3 — Set up virtual environment

```bash
cd lakhpati_json_generator
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### Step 4 — Create environment file

```bash
cp .env.example .env
```

For dummy mode, only these are needed:
```env
APP_ENV=dev
DATA_MODE=dummy
LOCAL_OUTPUT_DIR=output
WRITE_TO_BLOB=false
WRITE_TO_LOCAL=true
LOG_LEVEL=INFO
SCRIPT_VERSION=1.0.0
SCHEMA_VERSION=1.0
DEFAULT_FINANCIAL_YEAR=2025-2026
DEFAULT_QUARTER=Q4
```

For real Synapse connection, also set:
```env
DATA_MODE=azure_blob
SYNAPSE_SERVER=your-workspace.sql.azuresynapse.net
SYNAPSE_DATABASE=your_database
SYNAPSE_USERNAME=your_username
SYNAPSE_PASSWORD=your_password
AZURE_STORAGE_CONNECTION_STRING=DefaultEndpointsProtocol=https;AccountName=...
AZURE_STORAGE_CONTAINER=lokos
BLOB_BASE_PREFIX=prod/lakhpati_dashboard
WRITE_TO_BLOB=true
WRITE_TO_LOCAL=false
```

### Step 5 — Run in dummy mode

```bash
python -m lakhpati_json_generator.main \
  --financial-year 2025-2026 \
  --quarter Q4 \
  --dummy true \
  --write-local true \
  --write-blob false
```

Expected output:
```
INFO  Starting Lakhpati JSON Generator | fy=2025-2026 quarter=Q4 dummy=True
INFO  Dummy mode: returning in-code DataFrames (no Synapse connection)
INFO  Processing state: AP
INFO  Processing state: UP
INFO  Run complete | status=success files=40 errors=0
```

Generated files appear in `output/prod/lakhpati_dashboard/2025-2026/Q4/`.

### Step 6 — Run tests

```bash
python -m pytest tests/ -v
# Expected: 65 passed
```

---

## 6. Option E — Production Azure Deployment

**Time to complete: ~2–4 hours (first deployment)**

### Prerequisites

- Azure subscription with Contributor access
- Azure CLI installed: `az --version`
- Domain name configured (e.g., `lakhpati.nrlm.gov.in`)
- SSL certificate (Azure manages this automatically for App Service)

### Step 1 — Login to Azure

```bash
az login
az account set --subscription "your-subscription-id"
```

### Step 2 — Create Resource Group

```bash
az group create \
  --name rg-lakhpati-prod \
  --location "Central India"
```

### Step 3 — Create Azure Key Vault

```bash
az keyvault create \
  --name kv-lakhpati-prod \
  --resource-group rg-lakhpati-prod \
  --location "Central India"

# Store secrets
az keyvault secret set --vault-name kv-lakhpati-prod \
  --name "JWT-SECRET-KEY" \
  --value "$(python -c 'import secrets; print(secrets.token_hex(32))')"

az keyvault secret set --vault-name kv-lakhpati-prod \
  --name "AZURE-STORAGE-CONNECTION-STRING" \
  --value "DefaultEndpointsProtocol=https;AccountName=..."

az keyvault secret set --vault-name kv-lakhpati-prod \
  --name "SYNAPSE-PASSWORD" \
  --value "your-synapse-password"
```

### Step 4 — Create Azure Blob Storage

```bash
az storage account create \
  --name stalakhpatiprod \
  --resource-group rg-lakhpati-prod \
  --location "Central India" \
  --sku Standard_LRS

az storage container create \
  --name lokos \
  --account-name stalakhpatiprod
```

### Step 5 — Deploy Backend to Azure App Service

```bash
# Create App Service Plan
az appservice plan create \
  --name asp-lakhpati-prod \
  --resource-group rg-lakhpati-prod \
  --sku B2 \
  --is-linux

# Create Web App
az webapp create \
  --name app-lakhpati-api-prod \
  --resource-group rg-lakhpati-prod \
  --plan asp-lakhpati-prod \
  --runtime "PYTHON:3.11"

# Configure environment variables
az webapp config appsettings set \
  --name app-lakhpati-api-prod \
  --resource-group rg-lakhpati-prod \
  --settings \
    APP_ENV=prod \
    DATA_MODE=azure_blob \
    AZURE_STORAGE_CONTAINER=lokos \
    BLOB_BASE_PREFIX=prod/lakhpati_dashboard \
    CORS_ORIGINS=https://lakhpati.nrlm.gov.in \
    ENABLE_RAW_REPORT_ENDPOINT=false \
    USE_COOKIE_AUTH=true

# Link Key Vault secrets
az webapp config appsettings set \
  --name app-lakhpati-api-prod \
  --resource-group rg-lakhpati-prod \
  --settings \
    "JWT_SECRET_KEY=@Microsoft.KeyVault(VaultName=kv-lakhpati-prod;SecretName=JWT-SECRET-KEY)" \
    "AZURE_STORAGE_CONNECTION_STRING=@Microsoft.KeyVault(VaultName=kv-lakhpati-prod;SecretName=AZURE-STORAGE-CONNECTION-STRING)"

# Deploy code
cd backend
zip -r ../backend.zip . -x "*.pyc" -x "__pycache__/*" -x ".venv/*"
az webapp deployment source config-zip \
  --name app-lakhpati-api-prod \
  --resource-group rg-lakhpati-prod \
  --src ../backend.zip
```

### Step 6 — Deploy Frontend to Azure Static Web Apps

```bash
# Build frontend
VITE_API_BASE_URL=https://app-lakhpati-api-prod.azurewebsites.net pnpm build

# Create Static Web App
az staticwebapp create \
  --name swa-lakhpati-prod \
  --resource-group rg-lakhpati-prod \
  --location "Central India" \
  --source . \
  --branch main \
  --app-location "/" \
  --output-location "dist"
```

### Step 7 — Configure Custom Domain

```bash
# Add custom domain to Static Web App
az staticwebapp hostname set \
  --name swa-lakhpati-prod \
  --resource-group rg-lakhpati-prod \
  --hostname lakhpati.nrlm.gov.in

# Add custom domain to App Service
az webapp config hostname add \
  --webapp-name app-lakhpati-api-prod \
  --resource-group rg-lakhpati-prod \
  --hostname api.lakhpati.nrlm.gov.in
```

### Step 8 — Schedule the Batch Job

```bash
# Create Azure Data Factory
az datafactory create \
  --factory-name adf-lakhpati-prod \
  --resource-group rg-lakhpati-prod \
  --location "Central India"
```

Then in Azure Portal:
1. Open Azure Data Factory → Author → Pipelines → New Pipeline
2. Add a Python activity pointing to the batch job
3. Set trigger: Daily at 20:30 UTC (02:00 IST)
4. Pass parameters: `--financial-year 2025-2026 --quarter Q4 --write-blob true`

### Step 9 — Verify Production Deployment

```bash
# Backend health check
curl https://api.lakhpati.nrlm.gov.in/api/v1/health
# Expected: {"status":"ok","data_mode":"azure_blob","app_env":"prod",...}

# Frontend
# Open https://lakhpati.nrlm.gov.in in browser
# Login with production credentials
```

---

## 7. Verification Steps

After any installation, run these checks:

### Frontend checks

```bash
# 1. Type check — should show no errors
pnpm typecheck

# 2. Unit tests — should show ~10 passed
pnpm test

# 3. Dev server starts
pnpm dev
# Open http://localhost:5173 — login page should appear
```

### Backend checks

```bash
cd backend

# 1. All tests pass
DATA_MODE=dummy APP_ENV=test python -m pytest tests/ -v
# Expected: 45 passed

# 2. Server starts
DATA_MODE=dummy uvicorn app.main:app --port 8000
# Expected: "Lakhpati API started | mode=dummy"

# 3. Health endpoint responds
curl http://localhost:8000/api/v1/health
# Expected: {"status":"ok",...}

# 4. National overview returns data
curl "http://localhost:8000/api/v1/lakhpati/overview?fy=2025-2026&quarter=Q4&level=national"
# Expected: JSON with meta, kpis, data fields
```

### Batch job checks

```bash
cd lakhpati_json_generator

# 1. All tests pass
python -m pytest tests/ -v
# Expected: 65 passed

# 2. Dummy run completes
python -m lakhpati_json_generator.main \
  --financial-year 2025-2026 --quarter Q4 \
  --dummy true --write-local true --write-blob false
# Expected: "status=success files=40 errors=0"

# 3. Output files exist
ls output/prod/lakhpati_dashboard/2025-2026/Q4/
# Expected: DASHBOARD_METADATA.json, FILTER_MASTER.json, JOB_STATUS.json, INDIA/, AP/, UP/
```

---

## 8. Troubleshooting

### Frontend

| Problem | Cause | Fix |
|---|---|---|
| `pnpm install` fails | Node.js version too old | Upgrade to Node.js 20 |
| `Module not found: react-router-dom` | Wrong import in a component | Use `react-router` not `react-router-dom` |
| Login shows "NetworkError" | MSW service worker not loaded | Hard refresh: Cmd+Shift+R |
| Blank page after login | JavaScript error | Open browser console, check for errors |
| Charts not rendering | Missing data from API | Check Network tab for failed requests |

### Backend

| Problem | Cause | Fix |
|---|---|---|
| `ModuleNotFoundError` | Dependencies not installed | Run `pip install -r requirements.txt` |
| `ValueError: JWT_SECRET_KEY must be set` | `APP_ENV=prod` with default secret | Set `APP_ENV=dev` or provide a real secret |
| `ValueError: AZURE_STORAGE_CONNECTION_STRING required` | `DATA_MODE=azure_blob` without connection string | Set `DATA_MODE=dummy` for local dev |
| Port 8000 already in use | Another process using the port | `lsof -i :8000` then `kill -9 <PID>` |
| `404` on all report endpoints | Wrong `DATA_MODE` or missing dummy files | Verify `DATA_MODE=dummy` and `backend/app/data/dummy/` exists |
| CORS error in browser | Frontend URL not in `CORS_ORIGINS` | Add `http://localhost:5173` to `CORS_ORIGINS` |

### Batch Job

| Problem | Cause | Fix |
|---|---|---|
| `pyodbc.Error: Data source name not found` | ODBC driver not installed | Install ODBC Driver 18 for SQL Server |
| `Synapse connection failed` | Wrong credentials or firewall | Check `SYNAPSE_*` env vars, verify network access |
| `Unsupported financial year` | FY not in `FY_TABLE_MAP` | Add mapping in `synapse_client.py` |
| `ModuleNotFoundError: pyotp` | Missing dependency | `pip install pyotp` |
| Output files not created | `WRITE_TO_LOCAL=false` | Set `WRITE_TO_LOCAL=true` for local testing |

### Docker

| Problem | Cause | Fix |
|---|---|---|
| `docker: command not found` | Docker not installed | Install Docker Desktop |
| `permission denied` | User not in docker group | `sudo usermod -aG docker $USER && newgrp docker` |
| Port conflict | Port 5173 or 8000 in use | Stop other services or change ports in `docker-compose.yml` |
| Build fails | Outdated base image | `docker-compose build --no-cache` |
| Container exits immediately | Environment variable missing | Check `docker-compose logs backend` |

---

## 9. Uninstall / Reset

### Reset local development environment

```bash
# Remove frontend dependencies
rm -rf node_modules

# Remove backend virtual environment
rm -rf backend/.venv

# Remove batch job virtual environment
rm -rf lakhpati_json_generator/.venv

# Remove generated output files
rm -rf output/

# Remove environment files (keep .env.example)
rm -f .env backend/.env lakhpati_json_generator/.env

# Reinstall from scratch
pnpm install
cd backend && python -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt
```

### Reset Docker environment

```bash
# Stop and remove all containers and volumes
docker-compose down -v

# Remove built images
docker rmi lakhpati-backend lakhpati-frontend

# Full Docker system cleanup (removes ALL unused Docker resources)
docker system prune -a
```

### Remove production Azure resources

```bash
# WARNING: This permanently deletes all data
az group delete \
  --name rg-lakhpati-prod \
  --yes \
  --no-wait
```

---

## Appendix: Port Reference

| Service | Default Port | Configurable |
|---|---|---|
| Frontend (Vite dev server) | 5173 | `vite --port XXXX` |
| Backend (uvicorn) | 8000 | `uvicorn ... --port XXXX` |
| Backend (Docker) | 8000 | `docker-compose.yml` ports section |

## Appendix: Default Login Credentials

| Email | Password | Role | Access |
|---|---|---|---|
| `admin@nrlm.gov.in` | `demo1234` | National Admin | All states, all data |
| `state@nrlm.gov.in` | `demo1234` | State Officer | Uttar Pradesh only |

**These credentials are for development only.** They are loaded from `DEMO_USERS_JSON` environment variable (or the hardcoded fallback in `APP_ENV=dev`). In production, set `APP_ENV=prod` and configure Azure AD authentication. See [docs/PRODUCTION_GUIDE.md](./PRODUCTION_GUIDE.md) for details.
