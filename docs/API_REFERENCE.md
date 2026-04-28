# API Reference

Base URL: `http://localhost:8000` (dev) / `https://api.lakhpati.nrlm.gov.in` (prod)

All endpoints return JSON. All dashboard endpoints follow the standard envelope format.

---

## Standard Response Envelope

```json
{
  "meta": {
    "dashboard": "lakhpati_dashboard",
    "report_name": "STATE_LAKHPATI_OVERVIEW_REPORT",
    "financial_year": "2025-2026",
    "quarter": "Q4",
    "level": "state",
    "state_code": "AP",
    "generated_at": "2026-04-27T18:00:00Z",
    "source": "azure_synapse",
    "schema_version": "1.0"
  },
  "kpis": { ... },
  "data": [ ... ]
}
```

## Standard Error Response

```json
{
  "error": {
    "code": "REPORT_NOT_FOUND",
    "message": "Requested report JSON was not found",
    "details": { "blob_path": "prod/lakhpati_dashboard/..." }
  }
}
```

## Error Codes

| HTTP | Code | Meaning |
|---|---|---|
| 400 | `INVALID_LEVEL` | Unknown geographic level value |
| 400 | `MISSING_PARAMETER` | Required geo param absent |
| 400 | `INVALID_PAGE` | page > total_pages |
| 401 | `UNAUTHORIZED` | No token provided |
| 401 | `INVALID_TOKEN` | Token invalid or expired |
| 401 | `INVALID_CREDENTIALS` | Wrong email/password |
| 403 | `ACCESS_RESTRICTED` | State-scoped user accessing wrong state |
| 403 | `CSRF_MISSING` | X-CSRF-Token header missing |
| 404 | `REPORT_NOT_FOUND` | Blob/file not found |
| 404 | `MEMBER_NOT_FOUND` | Member detail file not found |
| 404 | `ENDPOINT_DISABLED` | Raw endpoint disabled |
| 413 | `PAYLOAD_TOO_LARGE` | Request body > 1MB |
| 422 | `VALIDATION_ERROR` | Pydantic query param failure |
| 429 | `RATE_LIMITED` | 120 req/min/IP exceeded |
| 429 | `ACCOUNT_LOCKED` | 5 failed logins in 15 min |
| 500 | `INTERNAL_ERROR` | Unexpected server error |

---

## Authentication Endpoints

### POST /api/v1/auth/login

Login with email and password.

**Request:**
```json
{ "email": "admin@nrlm.gov.in", "password": "demo1234" }
```

**Response 200:**
```json
{
  "status": "success",
  "data": {
    "token": "eyJ...",
    "user": { "id": "1", "name": "National Admin", "email": "admin@nrlm.gov.in", "role": "national" }
  }
}
```

**Response 401:** `INVALID_CREDENTIALS`
**Response 429:** `ACCOUNT_LOCKED` (after 5 failed attempts)

### POST /api/v1/auth/logout

```json
{ "status": "success", "data": { "message": "Logged out successfully" } }
```

### POST /api/v1/auth/mfa/setup

Requires: `Authorization: Bearer {token}`

Returns TOTP secret and provisioning URI for Google Authenticator.

### POST /api/v1/auth/mfa/verify

```json
{ "email": "admin@nrlm.gov.in", "code": "123456" }
```

Returns a new JWT with `mfa_verified: true` on success.

### GET /api/v1/csrf-token

Returns a CSRF token for use in state-changing requests.

```json
{ "csrf_token": "abc123..." }
```

---

## Health & Monitoring

### GET /api/v1/health

No auth required.

```json
{
  "status": "ok",
  "service": "lakhpati-dashboard-api",
  "app_env": "dev",
  "data_mode": "dummy",
  "timestamp": "2026-04-27T10:30:00Z"
}
```

### GET /api/v1/metrics

```json
{
  "uptime_seconds": 3600,
  "started_at": "2026-04-27T09:30:00Z",
  "counters": { "requests_total": 1250, "errors_4xx": 12, "errors_5xx": 0 }
}
```

---

## Dashboard Endpoints

All dashboard endpoints accept `fy` and `quarter` as required query parameters.

### GET /api/v1/lakhpati/metadata

```
GET /api/v1/lakhpati/metadata?fy=2025-2026&quarter=Q4
```

Returns available financial years, quarters, and dashboard configuration.

### GET /api/v1/lakhpati/filters

```
GET /api/v1/lakhpati/filters?fy=2025-2026&quarter=Q4
```

Returns state list, district list per state, and valid FY/quarter combinations. Used to populate FilterBar dropdowns.

### GET /api/v1/lakhpati/overview

Geographic drill-down endpoint. Supports 6 levels.

```
GET /api/v1/lakhpati/overview?fy=2025-2026&quarter=Q4&level=national
GET /api/v1/lakhpati/overview?fy=2025-2026&quarter=Q4&level=state&state_code=AP
GET /api/v1/lakhpati/overview?fy=2025-2026&quarter=Q4&level=district&state_code=AP
GET /api/v1/lakhpati/overview?fy=2025-2026&quarter=Q4&level=block&state_code=AP&district_id=2001
GET /api/v1/lakhpati/overview?fy=2025-2026&quarter=Q4&level=panchayat&state_code=AP&district_id=2001&block_id=3001
GET /api/v1/lakhpati/overview?fy=2025-2026&quarter=Q4&level=village&state_code=AP&district_id=2001&block_id=3001&panchayat_id=4001
```

**KPIs returned:**
```json
{
  "total_members": 3200000,
  "pld_members": 945000,
  "verified_lakhpati": 820000,
  "income_based_lakhpati": 125000,
  "national_average_income": 94000,
  "total_annual_income": 300800000000,
  "reporting_completion_percent": 78.4
}
```

### GET /api/v1/lakhpati/livelihood

```
GET /api/v1/lakhpati/livelihood?fy=2025-2026&quarter=Q4&level=state&state_code=AP
GET /api/v1/lakhpati/livelihood?fy=2025-2026&quarter=Q4&level=district&state_code=AP
GET /api/v1/lakhpati/livelihood?fy=2025-2026&quarter=Q4&level=block&state_code=AP&district_id=2001
```

Returns 12 livelihood categories with `members_involved`, `total_income`, `average_income`, `lakhpati_members`.

### GET /api/v1/lakhpati/social-inclusion

```
GET /api/v1/lakhpati/social-inclusion?fy=2025-2026&quarter=Q4&level=state&state_code=AP
GET /api/v1/lakhpati/social-inclusion?fy=2025-2026&quarter=Q4&level=district&state_code=AP
```

Returns 7 demographic distributions: social_category, pvtg, pwd, gender, education, age_group, active_status.

### GET /api/v1/lakhpati/quarterly-income

```
GET /api/v1/lakhpati/quarterly-income?fy=2025-2026&quarter=Q4&level=state&state_code=AP
GET /api/v1/lakhpati/quarterly-income?fy=2025-2026&quarter=Q4&level=district&state_code=AP
```

Returns Q1–Q4 income metrics: `total_income`, `members_reported`, `average_income`, `approved_records`, `approval_completion_percent`.

### GET /api/v1/lakhpati/members

```
GET /api/v1/lakhpati/members?fy=2025-2026&quarter=Q4&state_code=AP&district_id=2001&page=1&page_size=20&search=sunita
```

Returns paginated member list with search. Response includes `pagination` object.

**Pagination response:**
```json
{
  "meta": { ... },
  "pagination": { "page": 1, "page_size": 20, "total_records": 30, "total_pages": 2 },
  "data": [ ... ]
}
```

### GET /api/v1/lakhpati/members/{member_code}

```
GET /api/v1/lakhpati/members/M001?fy=2025-2026&quarter=Q4&state_code=AP&district_id=2001
```

Returns full member profile, geography, SHG, quarterly income, livelihood source income, and verification status.

### GET /api/v1/lakhpati/report/raw

```
GET /api/v1/lakhpati/report/raw?path=prod/lakhpati_dashboard/2025-2026/Q4/AP/STATE_LAKHPATI_OVERVIEW_REPORT.json
```

Only enabled when `ENABLE_RAW_REPORT_ENDPOINT=true`. For debugging only — never enable in production.

---

## Frontend API Client Usage

```typescript
import { useNationalOverview, useMembers } from '../lib/api/hooks';
import { adaptNationalKpis, adaptStateRows } from '../lib/api/adapters';

// In a page component:
const { data, isLoading, isError } = useNationalOverview();
const kpis = data?.kpis ? adaptNationalKpis(data.kpis) : null;
const states = data?.data ? adaptStateRows(data.data) : [];
```

## OpenAPI Spec

The FastAPI backend auto-generates an OpenAPI spec:
- Interactive docs: `http://localhost:8000/docs`
- JSON spec: `http://localhost:8000/openapi.json`
- Exported spec: `backend/openapi.json`

To regenerate:
```bash
cd backend && DATA_MODE=dummy python scripts/export_openapi.py
```
