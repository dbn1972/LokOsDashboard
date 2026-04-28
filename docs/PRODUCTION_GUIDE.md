# Production Guide

## What to Change Before Going to Production

This is the most important document for the engineering team. Every item marked 🔴 is a **blocker** — the system is not safe for production without it. Items marked 🟡 are **important** but not immediate blockers. Items marked 🟢 are **improvements** for after initial launch.

---

## 🔴 Critical — Must Fix Before Any External Access

### 1. Replace Demo Authentication

**Current state:** `backend/api/v1/auth.py` loads users from `DEMO_USERS_JSON` env var. In dev, it falls back to hardcoded demo users (`admin@nrlm.gov.in` / `demo1234`).

**What to do:**
- Integrate with Azure Active Directory (recommended for government) or LDAP
- Replace the `USERS = _load_users()` block in `auth.py` with an Azure AD token validation
- Remove `DEMO_USERS_JSON` from production environment entirely

**Files to change:**
- `backend/api/v1/auth.py` — replace `_load_users()` with Azure AD validation
- `backend/core/auth.py` — optionally upgrade to RS256 JWT (see item 3)

**Azure AD integration example:**
```python
# Install: pip install msal
from msal import ConfidentialClientApplication

def validate_azure_ad_token(token: str) -> dict:
    # Validate against Azure AD JWKS endpoint
    # https://login.microsoftonline.com/{tenant_id}/discovery/v2.0/keys
    ...
```

---

### 2. Set a Strong JWT Secret Key

**Current state:** `JWT_SECRET_KEY` defaults to `"lakhpati-dev-secret-change-in-production"`. The app refuses to start in `APP_ENV=prod` with this default, but you must set a real value.

**What to do:**
```bash
# Generate a strong secret
python -c "import secrets; print(secrets.token_hex(32))"
# Store in Azure Key Vault, not in .env file
```

**Files to change:**
- Set `JWT_SECRET_KEY` in Azure Key Vault or App Service environment variables
- Never commit this value to source control

---

### 3. Upgrade JWT to RS256 (Recommended)

**Current state:** JWT uses HMAC-SHA256 with a shared secret (`core/auth.py`).

**What to do:**
- Generate RSA key pair: `openssl genrsa -out private.pem 2048`
- Store private key in Azure Key Vault
- Expose public key at `GET /api/v1/.well-known/jwks.json`
- Update `create_token()` and `verify_token()` in `core/auth.py` to use RS256

**Files to change:**
- `backend/core/auth.py` — replace HMAC with RSA signing using `python-jose` or `PyJWT`
- `backend/requirements.txt` — add `python-jose[cryptography]>=3.3.0`

---

### 4. Switch to Real Azure Blob Data

**Current state:** `DATA_MODE=dummy` reads from `backend/app/data/dummy/`.

**What to do:**
1. Set `DATA_MODE=azure_blob` in production environment
2. Set `AZURE_STORAGE_CONNECTION_STRING` (from Azure Key Vault)
3. Run the batch job against real Synapse to populate Blob Storage
4. Verify all 10 endpoints return real data

**Files to change:**
- Production environment variables only — no code changes needed

---

### 5. Run the Nightly Batch Job

**Current state:** Batch job exists and works in dummy mode. Not yet connected to real Synapse.

**What to do:**
1. Set Synapse credentials in Azure Key Vault
2. Test with `--states AP` (single state) first
3. Schedule via Azure Data Factory at 02:00 IST
4. Monitor `JOB_STATUS.json` for failures

**Files to change:**
- `lakhpati_json_generator/.env` — set all `SYNAPSE_*` and `AZURE_*` variables
- Azure Data Factory pipeline configuration

---

### 6. Configure CORS for Production Domain

**Current state:** `CORS_ORIGINS=http://localhost:3000,http://localhost:5173`

**What to do:**
```bash
CORS_ORIGINS=https://lakhpati.nrlm.gov.in,https://www.lakhpati.nrlm.gov.in
```

**Files to change:**
- Production environment variable `CORS_ORIGINS`

---

## 🟡 Important — Fix Before Beta/Pilot

### 7. Move JWT Token to httpOnly Cookie

**Current state:** JWT stored in `localStorage` — vulnerable to XSS.

**What to do:**
1. Set `USE_COOKIE_AUTH=true` in backend environment
2. Update `authContext.tsx` to not store token in localStorage when cookie mode is active
3. Ensure HTTPS is configured (cookie `Secure` flag requires HTTPS)

**Files to change:**
- `backend/core/cookie_auth.py` — already implemented, just enable
- `src/lib/auth/authContext.tsx` — add cookie-mode detection
- `src/lib/api/client.ts` — remove `Authorization` header when using cookies (browser sends cookie automatically)

---

### 8. Enable MFA for Admin Accounts

**Current state:** MFA endpoints exist (`/auth/mfa/setup`, `/auth/mfa/verify`) but are not enforced.

**What to do:**
1. After login, check if user has MFA configured via `GET /auth/mfa/status`
2. If `mfa_enabled: false` for admin/national roles, redirect to `/mfa/setup`
3. Store TOTP secrets in encrypted database (not in-memory)

**Files to change:**
- `src/lib/auth/authContext.tsx` — add MFA check after login
- `backend/api/v1/mfa.py` — replace `_mfa_secrets` dict with database storage

---

### 9. Set Up Staging Environment

**What to do:**
1. Deploy backend to Azure App Service (B2 tier minimum)
2. Deploy frontend to Azure Static Web Apps
3. Configure custom domain: `staging.lakhpati.nrlm.gov.in`
4. Set up HTTPS certificate (Azure manages this automatically)
5. Test full login → dashboard → member search flow

**Infrastructure files:**
- `backend/Dockerfile` — ready to use
- `docker-compose.yml` — for local full-stack testing

---

### 10. Replace In-Memory Rate Limiter with Redis

**Current state:** `core/rate_limit.py` uses in-memory dict — resets on restart, not shared across workers.

**What to do:**
```bash
pip install slowapi redis
```

**Files to change:**
- `backend/core/rate_limit.py` — replace `_limiter` with `slowapi.Limiter(key_func=get_remote_address, storage_uri="redis://...")`
- `backend/requirements.txt` — add `slowapi>=0.1.9`, `redis>=5.0.0`

---

### 11. Replace In-Memory Brute-Force Protection with Redis

Same as above — `core/brute_force.py` uses in-memory dicts.

**Files to change:**
- `backend/core/brute_force.py` — replace `_attempts` and `_lockouts` with Redis sorted sets

---

### 12. Add Monitoring and Alerting

**What to do:**
1. Add Azure Application Insights to backend:
   ```bash
   pip install opencensus-ext-azure
   ```
2. Set `APPLICATIONINSIGHTS_CONNECTION_STRING` in environment
3. Set up alerts for: 5xx error rate > 1%, p95 latency > 2s, batch job failure

**Files to change:**
- `backend/app/main.py` — add Application Insights middleware
- `backend/requirements.txt` — add `opencensus-ext-azure`

---

## 🟢 Post-Launch Improvements

### 13. Add Audit Log Persistence

**Current state:** Audit events logged to stdout only.

**What to do:**
- Route `audit` logger to Azure Table Storage or Log Analytics workspace
- Add `logging.handlers.RotatingFileHandler` for local persistence

**Files to change:**
- `backend/core/audit.py` — add Azure Table Storage handler
- `backend/logger.py` — configure audit log handler

---

### 14. Add Tenant Isolation

**Current state:** State-scoped users are blocked from `/members` endpoint only.

**What to do:**
- Apply `_enforce_state_scope()` to all endpoints that return state-specific data
- Add district-level scope enforcement for district users

**Files to change:**
- `backend/api/v1/lakhpati.py` — add scope enforcement to overview, livelihood, social-inclusion, quarterly-income endpoints

---

### 15. Generate TypeScript Types from OpenAPI

**Current state:** `src/lib/api/types.ts` is manually maintained.

**What to do:**
```bash
pnpm add -D openapi-typescript
npx openapi-typescript backend/openapi.json -o src/lib/api/generated-types.ts
```

**Files to change:**
- `src/lib/api/types.ts` — replace with generated types
- `package.json` — add `"generate-types": "openapi-typescript backend/openapi.json -o src/lib/api/generated-types.ts"` script

---

## Production Deployment Checklist

Before deploying to production, verify every item:

### Security
- [ ] `JWT_SECRET_KEY` set to strong random value in Azure Key Vault
- [ ] `APP_ENV=prod` set in all services
- [ ] `DATA_MODE=azure_blob` set in backend
- [ ] `DEMO_USERS_JSON` set or empty (no default demo users in prod)
- [ ] `CORS_ORIGINS` set to production domain only
- [ ] `ENABLE_RAW_REPORT_ENDPOINT=false` (default, verify)
- [ ] HTTPS configured on all endpoints
- [ ] `USE_COOKIE_AUTH=true` if using cookie-based auth

### Data
- [ ] Synapse credentials configured in Azure Key Vault
- [ ] Batch job tested against real Synapse with `--states AP`
- [ ] Batch job scheduled in Azure Data Factory
- [ ] `JOB_STATUS.json` monitoring alert configured
- [ ] Blob Storage lifecycle policy set (90-day retention)

### Infrastructure
- [ ] Backend deployed to Azure App Service
- [ ] Frontend deployed to Azure Static Web Apps
- [ ] Custom domain and HTTPS certificate configured
- [ ] Redis configured for rate limiting and brute-force protection
- [ ] Azure Application Insights connected
- [ ] Health check endpoint monitored (`/api/v1/health`)

### Testing
- [ ] All 45 backend tests passing in staging
- [ ] All 65 batch job tests passing
- [ ] Playwright E2E tests passing against staging URL
- [ ] Login → dashboard → member search flow verified manually
- [ ] Batch job run verified end-to-end in staging

### Documentation
- [ ] `KNOWN_ISSUES.md` reviewed and all Critical items resolved
- [ ] Runbook shared with operations team
- [ ] On-call escalation path documented

---

## Environment Variable Summary for Production

```bash
# Backend production environment
APP_ENV=prod
DATA_MODE=azure_blob
JWT_SECRET_KEY=<from Azure Key Vault>
JWT_EXPIRE_HOURS=8
AZURE_STORAGE_CONNECTION_STRING=<from Azure Key Vault>
AZURE_STORAGE_CONTAINER=lokos
BLOB_BASE_PREFIX=prod/lakhpati_dashboard
CORS_ORIGINS=https://lakhpati.nrlm.gov.in
CACHE_TTL_SECONDS=300
ENABLE_RAW_REPORT_ENDPOINT=false
USE_COOKIE_AUTH=true
DEMO_USERS_JSON=  # empty — use Azure AD instead

# Frontend production environment
VITE_API_BASE_URL=https://api.lakhpati.nrlm.gov.in

# Batch job production environment
APP_ENV=prod
DATA_MODE=azure_blob
SYNAPSE_SERVER=<workspace>.sql.azuresynapse.net
SYNAPSE_DATABASE=<database>
SYNAPSE_USERNAME=<username>
SYNAPSE_PASSWORD=<from Azure Key Vault>
AZURE_STORAGE_CONNECTION_STRING=<from Azure Key Vault>
AZURE_STORAGE_CONTAINER=lokos
BLOB_BASE_PREFIX=prod/lakhpati_dashboard
WRITE_TO_BLOB=true
WRITE_TO_LOCAL=false
DEFAULT_FINANCIAL_YEAR=2025-2026
DEFAULT_QUARTER=Q4
```
