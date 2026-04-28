# System Architecture

## Overview

The Lakhpati Didi Dashboard is a three-component system:

1. **React Frontend** — 11 dashboard pages, React Query data fetching, MSW mock API for development
2. **FastAPI Backend** — JSON-serving API that reads pre-aggregated files from Azure Blob Storage
3. **Python Batch Job** — Nightly ETL that reads from Azure Synapse and writes JSON to Blob Storage

The backend is a **pure JSON file server** — it never queries Synapse directly. All aggregation happens in the batch job.

---

## Component Architecture

### Frontend (`src/`)

```
src/
├── app/
│   ├── App.tsx                    # Root: QueryClient, AuthProvider, Router
│   ├── pages/                     # 13 page components (11 dashboard + Login + MFA)
│   │   ├── ExecutiveOverview.tsx  # → useNationalOverview()
│   │   ├── LakhpatiProgress.tsx   # → useNationalOverview()
│   │   ├── IncomeInsights.tsx     # → useNationalOverview() + useQuarterlyIncome()
│   │   ├── EnterpriseInsights.tsx # → useLivelihood()
│   │   ├── CreditFinance.tsx      # → useNationalOverview() + useQuarterlyIncome()
│   │   ├── MarketLinkage.tsx      # → useNationalOverview()
│   │   ├── Demographics.tsx       # → useSocialInclusion()
│   │   ├── TimeTrends.tsx         # → useQuarterlyIncome()
│   │   ├── GeographicPerformance.tsx # → useNationalOverview()
│   │   ├── Interventions.tsx      # → useNationalOverview()
│   │   ├── DataQuality.tsx        # → /dashboard/data-quality (MSW)
│   │   ├── MemberSearch.tsx       # → useMembers()
│   │   ├── MemberDetail.tsx       # → useMemberDetail()
│   │   ├── Login.tsx              # Local demo auth + API fallback
│   │   └── MFASetup.tsx           # TOTP setup + verification
│   ├── components/dashboard/      # Reusable dashboard components
│   └── lib/
│       ├── mockData.ts            # Static fallback data (used by some charts)
│       └── filterUtils.ts         # Filter computation utilities
├── lib/
│   ├── api/
│   │   ├── client.ts              # fetch() wrapper with JWT headers
│   │   ├── lakhpati.ts            # Typed API functions for each endpoint
│   │   ├── hooks.ts               # React Query hooks (useNationalOverview, etc.)
│   │   ├── adapters.ts            # Maps backend shapes → frontend shapes
│   │   └── types.ts               # TypeScript interfaces for API responses
│   ├── auth/
│   │   └── authContext.tsx        # JWT storage, login/logout, ProtectedRoute
│   ├── context/
│   │   └── FilterContext.tsx      # Global filter state (state/district/period/etc.)
│   └── hooks/
│       ├── useUrlFilters.ts       # Syncs FilterContext ↔ URL query params
│       └── useOnlineStatus.ts     # navigator.onLine detection
└── mocks/
    ├── handlers.ts                # MSW request handlers (covers both MSW and localhost:8000)
    └── browser.ts                 # MSW worker setup
```

### Backend (`backend/`)

```
backend/
├── app/
│   ├── main.py                    # FastAPI app, middleware, exception handlers
│   └── data/dummy/                # 12 dummy JSON files for DATA_MODE=dummy
├── api/v1/
│   ├── auth.py                    # POST /auth/login, POST /auth/logout
│   ├── mfa.py                     # POST /auth/mfa/setup, POST /auth/mfa/verify
│   ├── health.py                  # GET /health
│   ├── lakhpati.py                # All 10 dashboard endpoints
│   └── metrics.py                 # GET /metrics (uptime, request counts)
├── core/
│   ├── config.py                  # Pydantic settings (all env vars)
│   ├── auth.py                    # JWT create/verify, require_auth dependency
│   ├── exceptions.py              # Typed exception hierarchy
│   ├── rate_limit.py              # Sliding-window rate limiter (120 req/min/IP)
│   ├── brute_force.py             # Login brute-force protection (5 attempts/15min)
│   ├── csrf.py                    # CSRF token generation and validation
│   ├── cookie_auth.py             # httpOnly cookie helpers (USE_COOKIE_AUTH=true)
│   └── audit.py                   # Structured audit event logging
├── services/
│   ├── path_resolver.py           # Deterministic blob path construction
│   ├── dummy_reader.py            # Reads from app/data/dummy/ (DATA_MODE=dummy)
│   ├── blob_reader.py             # Reads from Azure Blob Storage (DATA_MODE=azure_blob)
│   └── report_service.py          # Orchestrates cache + reader delegation
└── models/
    ├── common.py                  # Query parameter models
    └── responses.py               # Response envelope models
```

### Batch Job (`lakhpati_json_generator/`)

```
lakhpati_json_generator/
├── main.py                        # CLI entry point, orchestration loop
├── config.py                      # Pydantic settings
├── synapse_client.py              # Loads DataFrames from Synapse (or dummy)
├── blob_client.py                 # Uploads JSON to Azure Blob Storage
├── path_builder.py                # Blob path construction (mirrors backend)
├── transformers/
│   ├── overview_transformer.py    # National/state/district/block/panchayat/village KPIs
│   ├── livelihood_transformer.py  # 12 livelihood categories
│   ├── social_inclusion_transformer.py  # 7 demographic distributions
│   ├── quarterly_income_transformer.py  # Q1-Q4 income metrics
│   ├── member_transformer.py      # Search index + per-member detail
│   ├── filter_transformer.py      # FILTER_MASTER.json
│   └── metadata_transformer.py    # DASHBOARD_METADATA.json
└── utils/
    ├── cleaning.py                # Data normalisation, age/income bands
    ├── json_utils.py              # NaN cleanup, LocalWriter
    ├── validation.py              # Pre-write document validation
    └── date_utils.py              # UTC timestamps, FY labels
```

---

## Data Flow

### Development (dummy mode)

```
Browser → React (MSW intercepts) → MSW handlers return mock JSON
                                 ↓ (or if VITE_API_BASE_URL=http://localhost:8000)
                           FastAPI backend → app/data/dummy/*.json
```

### Production

```
Browser → React → API client (Bearer token) → FastAPI backend
                                               ↓ DATA_MODE=azure_blob
                                         Azure Blob Storage
                                               ↑
                                    Nightly batch job (02:00 IST)
                                               ↑
                                    Azure Synapse Analytics
```

---

## Blob Path Convention

All JSON files follow this deterministic path pattern:

```
prod/lakhpati_dashboard/{fy}/{quarter}/{state_code}/[{district_id}/][{block_id}/][{panchayat_id}/]{report_file}.json
```

| Level | Example Path |
|---|---|
| Global | `prod/lakhpati_dashboard/2025-2026/Q4/DASHBOARD_METADATA.json` |
| National | `prod/lakhpati_dashboard/2025-2026/Q4/INDIA/NATIONAL_LAKHPATI_OVERVIEW_REPORT.json` |
| State | `prod/lakhpati_dashboard/2025-2026/Q4/AP/STATE_LAKHPATI_OVERVIEW_REPORT.json` |
| District list | `prod/lakhpati_dashboard/2025-2026/Q4/AP/DISTRICT_LAKHPATI_OVERVIEW_REPORT.json` |
| Block list | `prod/lakhpati_dashboard/2025-2026/Q4/AP/2001/BLOCK_LAKHPATI_OVERVIEW_REPORT.json` |
| Member search | `prod/lakhpati_dashboard/2025-2026/Q4/AP/2001/MEMBER_LAKHPATI_SEARCH_INDEX.json` |
| Member detail | `prod/lakhpati_dashboard/2025-2026/Q4/AP/2001/members/M001.json` |

The `PathBuilder` (batch job) and `PathResolver` (backend) use identical logic — same inputs always produce the same path.

---

## Authentication Flow

```
1. User submits email + password to Login.tsx
2. authContext.tsx checks local DEMO_USERS first (no network)
3. If not a demo user, calls POST /api/v1/auth/login
4. Backend validates credentials, checks brute-force limit
5. Returns JWT token (HMAC-SHA256, 8-hour expiry)
6. Token stored in localStorage (key: lakhpati_auth_token)
7. All API requests include: Authorization: Bearer {token}
8. Backend optional_auth() decodes token, enforces state scope on /members
```

---

## State Management

| State | Location | Persistence |
|---|---|---|
| Auth token + user | `localStorage` | Browser session |
| Global filters (state/district/period) | `FilterContext` + URL params | URL (shareable) |
| API data cache | React Query in-memory | 5 min stale time |
| Backend report cache | `ReportService._cache` | Per-worker, 5 min TTL |
| Rate limit counters | `core/rate_limit.py` in-memory | Per-worker process |
| Brute-force counters | `core/brute_force.py` in-memory | Per-worker process |
