# Project Structure

```
src/
├── main.tsx                          # Vite entry point
├── app/
│   ├── App.tsx                       # Root component: MSW init, routing, providers
│   ├── components/
│   │   ├── dashboard/                # App-specific reusable components
│   │   │   ├── DashboardLayout.tsx   # Sidebar + header shell
│   │   │   ├── FilterBar.tsx         # Global filter UI (connected to FilterContext)
│   │   │   ├── KPICard.tsx           # Metric display card
│   │   │   ├── PremiumKPICard.tsx    # Enhanced KPI variant
│   │   │   ├── SkeletonCard.tsx      # Loading skeleton components
│   │   │   ├── ErrorBoundary.tsx     # React error boundary
│   │   │   ├── ErrorFallback.tsx     # Per-error-type fallback UI
│   │   │   ├── OfflineBanner.tsx     # Offline detection banner
│   │   │   └── __tests__/           # Component tests
│   │   ├── ui/                       # shadcn/ui primitives (DO NOT modify)
│   │   └── figma/                    # Figma Make asset helpers
│   ├── pages/                        # One file per route (all lazy loaded)
│   │   ├── ExecutiveOverview.tsx     # /
│   │   ├── LakhpatiProgress.tsx      # /progress
│   │   ├── IncomeInsights.tsx        # /income
│   │   ├── EnterpriseInsights.tsx    # /enterprise
│   │   ├── CreditFinance.tsx         # /credit
│   │   ├── MarketLinkage.tsx         # /market
│   │   ├── Demographics.tsx          # /demographics
│   │   ├── TimeTrends.tsx            # /trends
│   │   ├── GeographicPerformance.tsx # /geography
│   │   ├── Interventions.tsx         # /interventions
│   │   └── DataQuality.tsx           # /data-quality
│   └── lib/
│       ├── types.ts                  # Shared TypeScript interfaces
│       ├── utils.ts                  # Formatting helpers (currency, numbers, %)
│       ├── filterUtils.ts            # Filter logic utilities
│       ├── mockData.ts               # Static fallback data
│       └── __tests__/               # Lib unit tests
├── lib/
│   ├── context/
│   │   └── FilterContext.tsx         # Global filter state (state/district/block/fy/quarter)
│   ├── hooks/
│   │   ├── useSimulatedLoading.ts    # Temp loading simulation (replace with React Query)
│   │   ├── useUrlFilters.ts          # Syncs FilterContext ↔ URL query params
│   │   └── useOnlineStatus.ts        # navigator.onLine detection
│   └── utils/
│       └── export.ts                 # JSON/CSV export via blob download
├── mocks/
│   ├── handlers.ts                   # MSW request handlers (20 endpoints)
│   ├── browser.ts                    # MSW worker setup
└── styles/
    ├── theme.css                     # Tailwind v4 CSS variable tokens (edit here for theming)
    ├── fonts.css                     # Font imports ONLY (add new fonts here)
    ├── index.css                     # Global base styles
    └── tailwind.css                  # Tailwind entry

mock-api-data/                        # JSON fixtures consumed by MSW handlers
```

## Key Conventions

### Adding a New Page
1. Create `src/app/pages/NewPage.tsx` with named export
2. Add lazy import in `App.tsx`
3. Add `<Route>` in `App.tsx`
4. Add nav item in `DashboardLayout.tsx`

### Page Template (required pattern)
Every page must include:
```tsx
export function PageName() {
  useUrlFilters();                          // URL ↔ filter sync
  const isLoading = useSimulatedLoading(1000);

  if (isLoading) return (
    <div><FilterBar /><SkeletonCard /></div>
  );

  return (
    <div>
      <FilterBar />
      {/* content */}
    </div>
  );
}
```

### Adding a New MSW Endpoint
1. Add JSON fixture to `mock-api-data/`
2. Import it in `src/mocks/handlers.ts`
3. Add `http.get(...)` handler with a simulated delay

### State Management
- Global filters: `FilterContext` via `useFilters()` hook
- URL state: `useUrlFilters()` — call in every page
- No Redux/Zustand — React Context only

### Component Placement
- Reusable dashboard widgets → `src/app/components/dashboard/`
- shadcn/ui primitives → `src/app/components/ui/` (don't modify)
- Page-level components → inline in the page file or co-located

### Formatting Utilities (`src/app/lib/utils.ts`)
- `formatIndianCurrency(n)` — ₹85,000 / ₹1.25 lakh / ₹1.25 crore
- `formatNumber(n)` — en-IN locale formatting
- `formatPercentage(n, decimals)` — "42.5%"
- `getStatusColor(value, thresholds)` — returns `'success' | 'warning' | 'danger'`
