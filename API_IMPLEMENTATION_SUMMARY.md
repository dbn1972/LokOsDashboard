# API Integration - Implementation Summary

## Updated Specifications Based on Your Requirements

### ✅ Key Requirements Implemented

1. **Authentication**: JWT token-based authentication
   - Token stored in localStorage with key `lakhpati_auth_token`
   - Auto-refresh on 401 responses
   - Redirect to login if refresh fails

2. **API Base URL**: Configurable via environment variable
   - Set `VITE_API_BASE_URL` in `.env.local`
   - No hardcoded URLs

3. **Data Caching**: Azure Blob Storage (server-side)
   - JSON data cached in Azure Blob
   - Daily refresh at 2:00 AM IST
   - Client-side caching: 4-12 hours depending on endpoint

4. **Error Handling**: Simple fallback strategy
   - Show user-friendly error messages
   - **No fallback to mock/cached data**
   - Automatic retry with exponential backoff (max 3 attempts)

5. **Data Update Frequency**: Daily
   - Server processes data overnight
   - Client cache durations aligned with daily update schedule

6. **Filter Parameters**:
   - ✅ State filter
   - ✅ District filter (dependent on state)
   - ✅ Block filter (dependent on district)
   - ✅ Financial Year (FY) selector
   - ✅ Quarter selector (Q1, Q2, Q3, Q4 - requires FY)
   - ✅ Date range (alternative to FY/Quarter)

---

## Quick Start Guide

### Step 1: Install Dependencies

```bash
pnpm add @tanstack/react-query @tanstack/react-query-devtools axios date-fns zod
pnpm add -D msw
```

### Step 2: Setup Environment Variables

Create `.env.local` (copy from `.env.example`):

```env
VITE_API_BASE_URL=<your-api-base-url-from-backend-team>
VITE_API_TIMEOUT=30000
VITE_JWT_TOKEN_KEY=lakhpati_auth_token
VITE_ENABLE_CACHE=true
VITE_CACHE_DURATION=14400000
VITE_ENABLE_MOCK_DATA=false
```

### Step 3: Create API Infrastructure

Follow the file structure in `IMPLEMENTATION_PROMPT.md`:

```
src/
├── lib/
│   ├── api/
│   │   ├── client.ts              # JWT-enabled Axios client
│   │   ├── types.ts               # TypeScript interfaces
│   │   ├── endpoints.ts           # API endpoint constants
│   │   └── services/
│   │       ├── dashboardService.ts
│   │       ├── progressService.ts
│   │       ├── incomeService.ts
│   │       ├── creditService.ts
│   │       └── ... (other services)
│   ├── hooks/
│   │   ├── useDashboardSummary.ts
│   │   ├── useQuarterlyTrends.ts
│   │   ├── useStatePerformance.ts
│   │   └── ... (other hooks)
│   └── query/
│       ├── queryClient.ts         # React Query config
│       └── queryKeys.ts           # Query key factory
```

### Step 4: Implement Global Filters Component

Create filter component with cascading dropdowns:

- **State** → enables **District** → enables **Block**
- **FY** → enables **Quarter**
- All filters passed as query parameters to API

### Step 5: Migrate Pages One by One

**Phase 1**: ExecutiveOverview
- Replace `monthlyTrend` import with `useMonthlyTrends()` hook
- Replace static KPIs with `useDashboardSummary()` hook
- Add loading skeletons
- Add error handling

**Phase 2**: Other pages (LakhpatiProgress, IncomeInsights, etc.)
- Follow same pattern as ExecutiveOverview
- Use appropriate hooks for each page

---

## API Endpoints Summary

All endpoints support these query parameters:
- `state` (string)
- `district` (string)
- `block` (string)
- `startDate` (YYYY-MM-DD)
- `endDate` (YYYY-MM-DD)
- `fy` (string, e.g., "2025-26")
- `quarter` (string, Q1/Q2/Q3/Q4)

### Core Endpoints

1. **GET** `/dashboard/national-summary` - National KPIs
2. **GET** `/dashboard/monthly-trends` - Time series data
3. **GET** `/dashboard/quarterly-trends` - Quarterly aggregation
4. **GET** `/dashboard/states` - State performance
5. **GET** `/dashboard/funnel` - Lakhpati progress funnel
6. **GET** `/dashboard/income-bands` - Income distribution
7. **GET** `/dashboard/income-sources` - Income source breakdown
8. **GET** `/dashboard/enterprises` - Enterprise categories
9. **GET** `/dashboard/credit-summary` - Credit metrics
10. **GET** `/dashboard/credit-funnel` - Credit access funnel
11. **GET** `/dashboard/district-risk` - District credit risk
12. **GET** `/dashboard/market-linkage` - Market linkage metrics
13. **GET** `/dashboard/digital-funnel` - Digital adoption funnel
14. **GET** `/dashboard/demographics` - Demographics distribution
15. **GET** `/dashboard/ai-insights` - AI recommendations
16. **GET** `/dashboard/district-classifications` - District performance tiers
17. **GET** `/dashboard/data-quality` - Data sync status
18. **GET** `/dashboard/geographic-performance` - Map data
19. **GET** `/dashboard/achievement-cohort` - Time-to-achievement
20. **GET** `/dashboard/seasonal-performance` - Seasonal patterns

Full request/response schemas in `API_SPECIFICATION.md`

---

## Cache Duration Strategy

Since data updates **daily**, client-side cache durations are generous:

| Endpoint Type | Cache Duration |
|---------------|----------------|
| National summary | 4 hours |
| Monthly trends | 6 hours |
| Quarterly trends | 12 hours |
| State/district/block data | 4 hours |
| AI insights | 12 hours |
| Data quality | 1 hour |

---

## Error Handling Examples

### Network Error
```
"Network error. Please check your connection."
[Retry Button]
```

### 401 Unauthorized
```
1. Attempt JWT token refresh
2. If refresh succeeds → retry original request
3. If refresh fails → redirect to /login
```

### 500 Server Error
```
"Server error. Please try again later."
[Retry Button]
```

### 404 Not Found
```
"Data not available"
```

**Important**: Do NOT show cached/mock data when API fails. Always show error message.

---

## Testing Strategy

1. **Unit Tests**: API client, service functions
2. **Integration Tests**: Custom hooks with MSW
3. **Error Scenario Tests**: 401, 403, 404, 500, timeout, network errors
4. **Filter Tests**: Cascading filters work correctly
5. **Cache Tests**: Verify cache durations and invalidation

---

## Next Steps

1. ✅ Review `API_SPECIFICATION.md` for complete endpoint details
2. ✅ Review `IMPLEMENTATION_PROMPT.md` for step-by-step guide
3. ⏳ Get API base URL from backend team
4. ⏳ Setup `.env.local` with correct base URL
5. ⏳ Implement API client (`src/lib/api/client.ts`)
6. ⏳ Create TypeScript types (`src/lib/api/types.ts`)
7. ⏳ Build service layer (`src/lib/api/services/`)
8. ⏳ Create React Query hooks (`src/lib/hooks/`)
9. ⏳ Implement GlobalFilters component
10. ⏳ Migrate ExecutiveOverview page
11. ⏳ Migrate remaining pages
12. ⏳ Setup MSW for local development
13. ⏳ Write tests

---

## Questions for Backend Team

Before starting implementation, confirm with backend team:

1. What is the production API base URL?
2. How do we obtain the initial JWT token? (login endpoint details)
3. Is there a token refresh endpoint? (`/auth/refresh`)
4. What is the JWT token expiry duration?
5. Are all filter parameters (state, district, block, FY, quarter) supported on all endpoints?
6. What is the exact format for FY parameter? (e.g., "2025-26" or "FY2025-26")
7. Is Azure Blob caching already implemented on the server side?
8. What are the rate limits per API key?

---

## Files Created/Updated

- ✅ `API_SPECIFICATION.md` - Complete API specification (updated)
- ✅ `IMPLEMENTATION_PROMPT.md` - Implementation guide (updated)
- ✅ `.env.example` - Environment variable template (new)
- ✅ `API_IMPLEMENTATION_SUMMARY.md` - This summary file (new)
