# Implementation Prompt: API Integration for Lakhpati Didi Dashboard

## Objective

Transform the Lakhpati Didi Dashboard from using static mock data to fetching real-time data from REST API endpoints. Implement proper error handling, loading states, caching, and retry logic while maintaining the existing premium UI/UX.

## Requirements

### 1. API Configuration & Setup

Create an API client service with the following features:

- **Base URL Configuration**: Environment-based API endpoint
- **Authentication**: Bearer token authentication with automatic token refresh
- **Request Interceptors**: Add auth headers, request logging
- **Response Interceptors**: Handle errors globally, transform data
- **Retry Logic**: Automatic retry for failed requests (exponential backoff)
- **Timeout Handling**: 30-second timeout for API calls
- **Request Cancellation**: Cancel pending requests on component unmount

### 2. Environment Configuration

Create environment variables:
```env
VITE_API_BASE_URL=<your-api-base-url>
VITE_API_TIMEOUT=30000
VITE_ENABLE_CACHE=true
VITE_CACHE_DURATION=14400000
VITE_ENABLE_MOCK_DATA=false
VITE_JWT_TOKEN_KEY=lakhpati_auth_token
```

**Note**: 
- Base URL will be provided by backend team
- JWT token stored in localStorage with key `VITE_JWT_TOKEN_KEY`
- Data cached in Azure Blob Storage on server-side (daily refresh at 2 AM IST)
- Client cache duration: 4 hours (14400000ms) for most endpoints

### 3. API Client Implementation

Create `/src/lib/api/client.ts` with:

- Axios or Fetch-based HTTP client
- Interceptors for authentication
- Global error handling
- Request/response transformation
- TypeScript interfaces for all API responses

### 4. Data Fetching Strategy

Implement using **React Query (TanStack Query)** for:

- Automatic caching
- Background refetching
- Loading and error states
- Retry logic
- Cache invalidation
- Optimistic updates
- Prefetching

### 5. TypeScript Type Definitions

Create `/src/lib/api/types.ts` with interfaces for:

- All API request parameters
- All API response structures
- Error responses
- Common types (State, District, KPI, etc.)

### 6. API Service Layer

Create `/src/lib/api/services/` with modular service files:

- `dashboardService.ts` - National summary, monthly trends
- `progressService.ts` - Lakhpati progress, funnel, cohorts
- `incomeService.ts` - Income bands, sources, seasonal data
- `enterpriseService.ts` - Enterprise performance data
- `creditService.ts` - Credit metrics, funnel, risk analysis
- `marketService.ts` - Market linkage, digital adoption
- `demographicsService.ts` - Demographics distribution
- `geographicService.ts` - State/district performance
- `interventionsService.ts` - AI insights, recommendations
- `dataQualityService.ts` - Data source sync status

### 7. Custom React Hooks

Create `/src/lib/hooks/` for data fetching:

- `useDashboardSummary.ts`
- `useMonthlyTrends.ts`
- `useStatePerformance.ts`
- `useFunnelData.ts`
- `useIncomeBands.ts`
- `useEnterpriseData.ts`
- `useCreditMetrics.ts`
- `useMarketLinkage.ts`
- `useDemographics.ts`
- `useAIInsights.ts`
- `useDataQuality.ts`

Each hook should:
- Use React Query's `useQuery` or `useMutation`
- Handle loading states
- Handle error states
- Provide retry functionality
- Support cache invalidation
- Return properly typed data

### 8. Loading States

Implement loading skeletons for all components:

- Use existing `SkeletonCard`, `SkeletonChart`, `SkeletonTable` components
- Show skeleton loaders while data is fetching
- Smooth transitions between loading and loaded states
- Keep previous data visible during background refetch (staleWhileRevalidate)

### 9. Error Handling

Implement simplified error handling:

- **Network Errors**: Show "Network error. Please check your connection." with retry button
- **401 Unauthorized**: Attempt JWT token refresh, redirect to login if refresh fails
- **403 Forbidden**: Show "You don't have access to this data" message
- **404 Not Found**: Show "Data not available" message
- **500 Server Error**: Show "Server error. Please try again later." with retry button
- **Timeout**: Show "Request timed out. Please try again." with retry option
- **No Fallback**: Do NOT fallback to cached or mock data on errors
- **Retry Logic**: Automatic retry with exponential backoff (max 3 attempts)

Create `/src/app/components/dashboard/ErrorBoundary.tsx` for error boundaries

Create `/src/app/components/dashboard/ErrorFallback.tsx` for user-friendly error display

### 10. Caching Strategy

Implement multi-level caching:

- **Server-side Cache**: JSON data cached in Azure Blob Storage (updated daily at 2 AM IST)
- **React Query Cache**: In-memory cache with configurable TTL
- **Cache Invalidation**: Invalidate on user actions (filters, refresh button)
- **Stale-While-Revalidate**: Show cached data while fetching fresh data in background

Client-side cache durations (data updates daily):
- National summary: 4 hours
- Monthly trends: 6 hours
- Quarterly trends: 12 hours
- State/district/block data: 4 hours
- AI insights: 12 hours
- Data quality: 1 hour

### 11. Filter Implementation

Support API filters across all pages:

- **State filter**: Dropdown with all states
- **District filter**: Dropdown (dependent on selected state)
- **Block filter**: Dropdown (dependent on selected district)
- **Financial Year selector**: Dropdown (FY 2023-24, FY 2024-25, FY 2025-26, etc.)
- **Quarter selector**: Dropdown (Q1, Q2, Q3, Q4 - requires FY selection)
- **Date range picker**: Start date and end date (alternative to FY/Quarter)
- Apply filters to all relevant API calls
- Persist filter state in URL query parameters
- Clear filters functionality
- Disable dependent dropdowns when parent not selected (e.g., District disabled until State selected)

Create `/src/app/components/dashboard/GlobalFilters.tsx`

### 12. Refresh Functionality

Add manual refresh capability:

- Refresh button in header
- Invalidate React Query cache
- Refetch all queries on current page
- Show loading indicator during refresh
- Last updated timestamp display

### 13. Offline Support

Implement offline-first approach:

- Detect offline status
- Show offline indicator banner
- Use cached data when offline
- Queue mutations when offline
- Sync when back online

### 14. Performance Optimization

- **Code Splitting**: Lazy load API services
- **Request Deduplication**: Prevent duplicate simultaneous requests
- **Pagination**: Implement for large datasets (state/district lists)
- **Virtual Scrolling**: For long lists (if needed)
- **Memoization**: Cache computed values (formatters, calculations)
- **Debouncing**: Debounce filter changes

### 15. Migration Path

Incremental migration strategy:

**Phase 1**: Setup infrastructure
- Install dependencies (React Query, Axios)
- Create API client and types
- Setup environment variables
- Create base service files

**Phase 2**: Migrate Executive Overview
- Replace mock data with API calls
- Implement loading states
- Test error handling

**Phase 3**: Migrate remaining pages (one by one)
- Lakhpati Progress
- Income Insights
- Enterprise Insights
- Credit & Finance
- Market Linkage
- Demographics
- Time Trends
- Geographic Performance
- Interventions
- Data Quality

**Phase 4**: Polish & optimize
- Add offline support
- Optimize caching
- Performance testing
- Error scenario testing

### 16. Testing Requirements

- Unit tests for API client
- Unit tests for service functions
- Integration tests for hooks
- Mock API responses for tests
- Error scenario testing
- Loading state testing
- Cache behavior testing

### 17. Developer Experience

- **API Mocking**: Use MSW (Mock Service Worker) for development
- **API Documentation**: Interactive API docs (Swagger/OpenAPI)
- **Debug Mode**: Console logging for API calls in dev mode
- **Error Logging**: Send errors to monitoring service (Sentry)
- **Performance Monitoring**: Track API response times

## Technical Stack

### Required Dependencies

```json
{
  "dependencies": {
    "@tanstack/react-query": "^5.0.0",
    "@tanstack/react-query-devtools": "^5.0.0",
    "axios": "^1.6.0",
    "date-fns": "^3.0.0",
    "zod": "^3.22.0"
  },
  "devDependencies": {
    "msw": "^2.0.0"
  }
}
```

## File Structure

```
src/
├── lib/
│   ├── api/
│   │   ├── client.ts              # Axios client setup
│   │   ├── types.ts               # TypeScript types
│   │   ├── endpoints.ts           # API endpoint constants
│   │   ├── interceptors.ts        # Request/response interceptors
│   │   └── services/
│   │       ├── dashboardService.ts
│   │       ├── progressService.ts
│   │       ├── incomeService.ts
│   │       ├── enterpriseService.ts
│   │       ├── creditService.ts
│   │       ├── marketService.ts
│   │       ├── demographicsService.ts
│   │       ├── geographicService.ts
│   │       ├── interventionsService.ts
│   │       └── dataQualityService.ts
│   ├── hooks/
│   │   ├── useDashboardSummary.ts
│   │   ├── useMonthlyTrends.ts
│   │   ├── useStatePerformance.ts
│   │   ├── useFunnelData.ts
│   │   ├── useIncomeBands.ts
│   │   ├── useIncomeS ources.ts
│   │   ├── useEnterpriseData.ts
│   │   ├── useCreditMetrics.ts
│   │   ├── useCreditFunnel.ts
│   │   ├── useDistrictRisk.ts
│   │   ├── useMarketLinkage.ts
│   │   ├── useDigitalFunnel.ts
│   │   ├── useDemographics.ts
│   │   ├── useQuarterlyTrends.ts
│   │   ├── useAIInsights.ts
│   │   ├── useDistrictClassifications.ts
│   │   ├── useDataQuality.ts
│   │   ├── useGeographicPerformance.ts
│   │   ├── useAchievementCohort.ts
│   │   └── useSeasonalPerformance.ts
│   ├── query/
│   │   ├── queryClient.ts         # React Query client config
│   │   └── queryKeys.ts           # Query key factory
│   └── cache/
│       ├── localStorage.ts        # LocalStorage utilities
│       └── cacheConfig.ts         # Cache configuration
├── app/
│   ├── components/
│   │   └── dashboard/
│   │       ├── ErrorBoundary.tsx
│   │       ├── ErrorFallback.tsx
│   │       ├── GlobalFilters.tsx
│   │       ├── RefreshButton.tsx
│   │       ├── OfflineIndicator.tsx
│   │       └── LastUpdated.tsx
│   └── pages/
│       └── [all existing pages - update to use hooks]
└── mocks/
    ├── handlers.ts                # MSW handlers
    └── browser.ts                 # MSW browser setup
```

## Implementation Steps

### Step 1: Install Dependencies

```bash
pnpm add @tanstack/react-query @tanstack/react-query-devtools axios date-fns zod
pnpm add -D msw
```

### Step 2: Setup Environment Variables

Create `.env.local`:
```env
VITE_API_BASE_URL=https://api.lakhpatididi.gov.in/v1
VITE_API_TIMEOUT=30000
VITE_ENABLE_CACHE=true
VITE_CACHE_DURATION=900000
VITE_ENABLE_MOCK_DATA=true
```

### Step 3: Create API Client (`src/lib/api/client.ts`)

Implement axios instance with:
- Base URL from env
- Timeout configuration
- Request interceptor (add auth token)
- Response interceptor (handle errors)
- Retry logic for failed requests

### Step 4: Define TypeScript Types (`src/lib/api/types.ts`)

Create interfaces matching API specification for all endpoints

### Step 5: Create API Services

Implement service functions for each API endpoint in `src/lib/api/services/`

### Step 6: Setup React Query (`src/lib/query/queryClient.ts`)

Configure React Query client with:
- Default cache time
- Stale time
- Retry logic
- Refetch on window focus
- Error handling

### Step 7: Wrap App with QueryClientProvider

Update `src/app/App.tsx` to include React Query provider

### Step 8: Create Custom Hooks

Implement React Query hooks in `src/lib/hooks/` for each data requirement

### Step 9: Update Dashboard Pages

Replace mock data imports with custom hooks in each page component

### Step 10: Implement Loading States

Add skeleton loaders using existing skeleton components

### Step 11: Implement Error Handling

Add ErrorBoundary and ErrorFallback components, handle API errors gracefully

### Step 12: Add Filters and Refresh

Implement GlobalFilters component and RefreshButton

### Step 13: Setup MSW for Development

Create mock API handlers for local development without backend

### Step 14: Testing

Write tests for API client, services, and hooks

### Step 15: Performance Optimization

Add pagination, virtual scrolling, and other optimizations as needed

## Code Examples

### Example: API Client (`src/lib/api/client.ts`)

```typescript
import axios, { AxiosInstance, AxiosError } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const API_TIMEOUT = Number(import.meta.env.VITE_API_TIMEOUT) || 30000;
const JWT_TOKEN_KEY = import.meta.env.VITE_JWT_TOKEN_KEY || 'lakhpati_auth_token';

class APIClient {
  private client: AxiosInstance;
  private isRefreshing = false;
  private failedQueue: Array<{ resolve: Function; reject: Function }> = [];

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: API_TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor - Add JWT token
    this.client.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem(JWT_TOKEN_KEY);
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor - Handle errors and token refresh
    this.client.interceptors.response.use(
      (response) => response.data,
      async (error: AxiosError) => {
        const originalRequest: any = error.config;

        // Handle 401 - Token expired
        if (error.response?.status === 401 && !originalRequest._retry) {
          if (this.isRefreshing) {
            return new Promise((resolve, reject) => {
              this.failedQueue.push({ resolve, reject });
            }).then(() => this.client(originalRequest));
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            // Attempt to refresh token
            const newToken = await this.refreshToken();
            localStorage.setItem(JWT_TOKEN_KEY, newToken);
            
            // Retry all failed requests
            this.failedQueue.forEach(({ resolve }) => resolve());
            this.failedQueue = [];
            
            return this.client(originalRequest);
          } catch (refreshError) {
            // Refresh failed - redirect to login
            this.failedQueue.forEach(({ reject }) => reject(refreshError));
            this.failedQueue = [];
            localStorage.removeItem(JWT_TOKEN_KEY);
            window.location.href = '/login';
            return Promise.reject(refreshError);
          } finally {
            this.isRefreshing = false;
          }
        }

        return Promise.reject(error);
      }
    );
  }

  private async refreshToken(): Promise<string> {
    // Implement token refresh logic
    const refreshToken = localStorage.getItem('refresh_token');
    const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
      refreshToken,
    });
    return response.data.token;
  }

  async get<T>(url: string, params?: any): Promise<T> {
    return this.client.get(url, { params });
  }

  async post<T>(url: string, data?: any): Promise<T> {
    return this.client.post(url, data);
  }

  async put<T>(url: string, data?: any): Promise<T> {
    return this.client.put(url, data);
  }

  async delete<T>(url: string): Promise<T> {
    return this.client.delete(url);
  }
}

export const apiClient = new APIClient();
```

### Example: Service (`src/lib/api/services/dashboardService.ts`)

```typescript
import { apiClient } from '../client';
import { NationalSummaryResponse, MonthlyTrendsResponse } from '../types';

export const dashboardService = {
  getNationalSummary: async (filters?: {
    state?: string;
    district?: string;
    block?: string;
    fy?: string;
  }): Promise<NationalSummaryResponse> => {
    return apiClient.get('/dashboard/national-summary', filters);
  },

  getMonthlyTrends: async (params?: {
    months?: number;
    state?: string;
    district?: string;
    block?: string;
  }): Promise<MonthlyTrendsResponse> => {
    return apiClient.get('/dashboard/monthly-trends', { months: params?.months || 12, ...params });
  },

  getQuarterlyTrends: async (filters?: {
    fy?: string;
    state?: string;
    district?: string;
    block?: string;
  }): Promise<QuarterlyTrendsResponse> => {
    return apiClient.get('/dashboard/quarterly-trends', filters);
  },
};
```

### Example: Custom Hook (`src/lib/hooks/useDashboardSummary.ts`)

```typescript
import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../api/services/dashboardService';
import { queryKeys } from '../query/queryKeys';

export function useDashboardSummary(filters?: {
  state?: string;
  district?: string;
  block?: string;
  fy?: string;
}) {
  return useQuery({
    queryKey: [...queryKeys.dashboard.summary, filters],
    queryFn: () => dashboardService.getNationalSummary(filters),
    staleTime: 4 * 60 * 60 * 1000, // 4 hours (data updates daily)
    gcTime: 8 * 60 * 60 * 1000, // 8 hours
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
}
```

### Example: Quarterly Trends Hook with Filters (`src/lib/hooks/useQuarterlyTrends.ts`)

```typescript
import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../api/services/dashboardService';
import { queryKeys } from '../query/queryKeys';

export function useQuarterlyTrends(filters?: {
  fy?: string;
  state?: string;
  district?: string;
  block?: string;
}) {
  return useQuery({
    queryKey: [...queryKeys.dashboard.quarterlyTrends, filters],
    queryFn: () => dashboardService.getQuarterlyTrends(filters),
    staleTime: 12 * 60 * 60 * 1000, // 12 hours (quarterly data)
    gcTime: 24 * 60 * 60 * 1000, // 24 hours
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    enabled: !!filters?.fy, // Only fetch when FY is selected
  });
}
```

### Example: Page Update (`src/app/pages/ExecutiveOverview.tsx`)

```typescript
import { useDashboardSummary } from '../../lib/hooks/useDashboardSummary';
import { useMonthlyTrends } from '../../lib/hooks/useMonthlyTrends';
import { SkeletonCard } from '../components/dashboard/SkeletonCard';
import { ErrorFallback } from '../components/dashboard/ErrorFallback';

export function ExecutiveOverview() {
  const { data: summary, isLoading: summaryLoading, error: summaryError } = useDashboardSummary();
  const { data: trends, isLoading: trendsLoading, error: trendsError } = useMonthlyTrends();

  if (summaryLoading || trendsLoading) {
    return <SkeletonCard count={4} />;
  }

  if (summaryError || trendsError) {
    return <ErrorFallback error={summaryError || trendsError} />;
  }

  // Use summary.data and trends.data instead of mock data
  const currentMonth = trends.data.trends[trends.data.trends.length - 1];
  
  return (
    <div className="space-y-6">
      {/* Rest of the component using API data */}
    </div>
  );
}
```

## Quality Checklist

- [ ] All API endpoints documented and tested
- [ ] TypeScript types defined for all responses
- [ ] Loading states implemented for all data fetching
- [ ] Error handling implemented for all scenarios
- [ ] Retry logic configured appropriately
- [ ] Caching strategy implemented
- [ ] Offline support added
- [ ] Filters working across all pages
- [ ] Manual refresh functionality working
- [ ] Performance optimized (no unnecessary re-renders)
- [ ] MSW mocks created for development
- [ ] Unit tests written for critical functions
- [ ] Integration tests for hooks
- [ ] Error scenarios tested
- [ ] Network throttling tested
- [ ] Accessibility maintained
- [ ] Premium UI/UX preserved

## Success Criteria

1. ✅ All pages load data from API endpoints
2. ✅ Loading states display properly
3. ✅ Errors are handled gracefully with retry options
4. ✅ Data is cached appropriately
5. ✅ Filters work across all pages
6. ✅ Manual refresh works
7. ✅ Offline mode works with cached data
8. ✅ Performance is maintained (no lag)
9. ✅ Premium design is preserved
10. ✅ TypeScript compilation has no errors
11. ✅ All tests pass
12. ✅ Can develop locally with MSW mocks

---

## Next Steps After Implementation

1. **Monitoring**: Add error tracking (Sentry, LogRocket)
2. **Analytics**: Track API performance metrics
3. **Optimization**: Profile and optimize slow queries
4. **Documentation**: Update developer documentation
5. **Training**: Train team on new architecture
