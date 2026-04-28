# Lakhpati Didi Dashboard - Developer Documentation

## Project Overview

A comprehensive React dashboard for tracking the Lakhpati Didi program under India's National Rural Livelihoods Mission (NRLM). The dashboard provides insights into income growth, enterprise development, credit mobilization, and program impact across rural India.

**Status**: Production-ready frontend (90% complete)  
**Tech Stack**: React 18, TypeScript, Vite, Tailwind CSS v4, React Router, MSW, Recharts

---

## Architecture

### Design Pattern
- **Frontend-Backend Separation**: Clean separation with MSW for development mocking
- **Component-Based Architecture**: Reusable UI components following atomic design principles
- **Global State Management**: React Context API for filters
- **Code Splitting**: Lazy loading for all page components
- **Error Handling**: Error boundaries and graceful degradation

### Key Technologies

| Technology | Purpose | Notes |
|------------|---------|-------|
| React 18 | UI framework | Uses hooks, Suspense, lazy loading |
| TypeScript | Type safety | Strict mode enabled |
| Vite | Build tool | **DO NOT run `vite build` - auto-generated entrypoint** |
| Tailwind CSS v4 | Styling | Custom theme in `/src/styles/theme.css` |
| React Router | Navigation | URL state sync for filters |
| MSW | API mocking | Service Worker for development |
| Recharts | Data visualization | Charts with accessibility support |
| Motion (Framer Motion) | Animation | Available but not heavily used |

---

## Project Structure

```
src/
├── app/
│   ├── App.tsx                      # Main app component with MSW initialization
│   ├── components/
│   │   ├── dashboard/
│   │   │   ├── DashboardLayout.tsx  # Layout with sidebar & header
│   │   │   ├── FilterBar.tsx        # Global filter component
│   │   │   ├── KPICard.tsx          # Metric display card
│   │   │   ├── SkeletonCard.tsx     # Loading skeletons
│   │   │   ├── ErrorBoundary.tsx    # Error boundary
│   │   │   ├── ErrorFallback.tsx    # API error states
│   │   │   └── OfflineBanner.tsx    # Offline detection
│   │   └── ui/                      # shadcn/ui components
│   └── pages/                       # 11 page components (lazy loaded)
│       ├── ExecutiveOverview.tsx
│       ├── LakhpatiProgress.tsx
│       ├── IncomeInsights.tsx
│       ├── EnterpriseInsights.tsx
│       ├── CreditFinance.tsx
│       ├── MarketLinkage.tsx
│       ├── Demographics.tsx
│       ├── TimeTrends.tsx
│       ├── GeographicPerformance.tsx
│       ├── Interventions.tsx
│       └── DataQuality.tsx
├── lib/
│   ├── context/
│   │   └── FilterContext.tsx        # Global filter state
│   ├── hooks/
│   │   ├── useSimulatedLoading.ts   # Loading simulation (temp)
│   │   ├── useUrlFilters.ts         # URL state sync
│   │   └── useOnlineStatus.ts       # Offline detection
│   └── utils/
│       └── export.ts                # JSON/CSV export utilities
├── mocks/
│   ├── handlers.ts                  # MSW request handlers (20 endpoints)
│   ├── browser.ts                   # MSW worker setup
│   └── mock-api-data/               # Mock JSON responses
└── styles/
    ├── theme.css                    # Tailwind v4 theme tokens
    └── fonts.css                    # Font imports (add fonts here only)
```

---

## Critical Implementation Details

### 1. **Vite/Figma Make Environment**

⚠️ **IMPORTANT**: This is NOT a standard Vite project.

- **DO NOT** run `vite build` or `npm run build` (will fail)
- **DO NOT** create or modify `index.html`
- **DO NOT** create `__figma__entrypoint__.ts` (auto-generated)
- **DO NOT** start the dev server manually (`npm run dev`, `vite`)
- The dev server is already running in Figma Make environment
- Preview is available through Figma Make's preview surface

### 2. **MSW (Mock Service Worker)**

The app initializes MSW in `App.tsx`:

```typescript
async function enableMocking() {
  if (process.env.NODE_ENV !== 'development') return;
  if (!window.isSecureContext) {
    console.warn('[MSW] Requires secure context. Running without mock API.');
    return;
  }
  const { startWorker } = await import('../mocks/browser');
  await startWorker(); // Has guard against redundant starts
}
```

**API Endpoints Mocked** (20 total):
- `/api/dashboard/national-summary`
- `/api/dashboard/state-performance`
- `/api/lakhpati/progress`
- `/api/income/distribution`
- `/api/enterprises/categories`
- `/api/credit/summary`
- `/api/market/linkage`
- `/api/demographics/age-distribution`
- `/api/time-trends/monthly`
- `/api/geographic/state-map`
- `/api/interventions/training`
- `/api/data-quality/scores`
- And more...

All handlers in `/src/mocks/handlers.ts` simulate 400-600ms delays for realism.

### 3. **Loading States Pattern**

Every page uses the same pattern:

```typescript
import { useSimulatedLoading } from '../../lib/hooks/useSimulatedLoading';
import { useUrlFilters } from '../../lib/hooks/useUrlFilters';
import { SkeletonCard, SkeletonChart } from '../components/dashboard/SkeletonCard';

export function PageName() {
  useUrlFilters(); // Sync filters with URL
  const isLoading = useSimulatedLoading(1000);
  
  if (isLoading) {
    return (
      <div>
        <FilterBar />
        <SkeletonCard />
        <SkeletonChart />
      </div>
    );
  }
  
  return (/* actual page content */);
}
```

**Note**: `useSimulatedLoading` will be replaced with React Query when backend is integrated.

### 4. **Filter System**

**Global State**: `FilterContext.tsx` provides app-wide filter state with cascading logic:
- Changing state → clears district & block
- Changing district → clears block  
- Changing fy → clears quarter

**URL Sync**: `useUrlFilters` hook syncs FilterContext with URL query params for shareable links.

**FilterBar**: Connected to FilterContext, supports:
- state, period, enterprise, income filters
- Active filter count badge
- Clear all button

### 5. **Responsive Design**

Mobile-first approach with Tailwind breakpoints:

```typescript
// Sidebar: Mobile overlay, desktop static
className={`${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} 
  fixed lg:relative ...`}

// Filters: Full width mobile, fixed width desktop
className="w-full sm:w-[160px] md:w-[180px]"

// Padding: Reduced on mobile
className="p-3 md:p-6"
```

### 6. **Accessibility Features**

- ✅ Skip to main content link
- ✅ ARIA labels on all interactive elements
- ✅ ARIA roles (navigation, main, banner, search)
- ✅ Keyboard navigation support
- ✅ aria-live regions for dynamic content
- ✅ Proper heading hierarchy
- ✅ Focus management for mobile overlay

### 7. **Code Splitting**

All pages are lazy loaded in `App.tsx`:

```typescript
const ExecutiveOverview = lazy(() => 
  import('./pages/ExecutiveOverview').then(m => ({ default: m.ExecutiveOverview }))
);

// Wrapped in Suspense
<Suspense fallback={<PageLoader />}>
  <Routes>...</Routes>
</Suspense>
```

---

## Data Format Standards

### Indian Currency
```typescript
formatIndianCurrency(85000) // "₹85,000"
formatIndianCurrency(12500000) // "₹1.25 Cr"
```

### Numbers
```typescript
formatNumber(1245000) // "12.45 L"
formatNumber(75000) // "75,000"
```

### Fiscal Year
- India's FY: April - March
- Current FY: 2025-26 (Apr 2025 - Mar 2026)
- Q1: Apr-Jun, Q2: Jul-Sep, Q3: Oct-Dec, Q4: Jan-Mar

---

## Component Guidelines

### Creating New Components

1. **UI Components**: Use shadcn/ui pattern in `/src/app/components/ui/`
2. **Dashboard Components**: Place in `/src/app/components/dashboard/`
3. **Pages**: Place in `/src/app/pages/` and add to routes in `App.tsx`

### Required Patterns

**Every page MUST have**:
- `useUrlFilters()` call for URL sync
- Loading state with skeleton components
- FilterBar component
- Responsive design (mobile-first)
- Accessibility attributes

**Example**:
```typescript
export function NewPage() {
  useUrlFilters();
  const isLoading = useSimulatedLoading(1000);
  
  if (isLoading) {
    return (
      <div>
        <FilterBar />
        {/* Skeleton components */}
      </div>
    );
  }
  
  return (
    <div>
      <FilterBar />
      {/* Content */}
    </div>
  );
}
```

### Styling Rules

- **DO NOT** use `text-*` classes for font size (use theme.css tokens)
- **DO NOT** use `font-*` classes for font weight (use theme.css)
- **DO NOT** use `leading-*` classes for line height (use theme.css)
- **DO** use inline Tailwind classes for overrides
- **DO** add font imports only to `/src/styles/fonts.css`
- **DO** use CSS variables from theme.css: `var(--color-primary)`, etc.

### Images & Assets

**Raster Images** (PNG, JPG):
```typescript
// CORRECT: Use figma:asset scheme (no path prefix!)
import img from "figma:asset/abc123.png";

// WRONG: Don't add paths
import img from "../imports/figma:asset/abc123.png"; // ❌
```

**SVG Vectors**:
```typescript
// Use relative file paths
import svgPaths from "../imports/svg-wg56ef214f";
```

**New Images**:
```typescript
import { ImageWithFallback } from './components/figma/ImageWithFallback';

<ImageWithFallback src="/path/to/image.jpg" alt="Description" />
```

---

## Error Handling

### Error Boundary
Wraps entire app in `App.tsx`. Catches component errors and shows user-friendly fallback.

### API Errors
`ErrorFallback.tsx` handles specific error types:
- **Network Error**: "Cannot reach server" with retry
- **401 Unauthorized**: Redirect to login
- **403 Forbidden**: "No access" message
- **404 Not Found**: "Endpoint not found"
- **500 Server Error**: "Server error" with retry
- **Timeout**: "Request timeout" with retry

### Offline Detection
`OfflineBanner.tsx` shows fixed banner at top when `navigator.onLine === false`.

---

## Export Functionality

Located in `/src/lib/utils/export.ts`:

```typescript
// Export to JSON
exportToJSON(data, 'filename');

// Export to CSV
exportToCSV(data, ['col1', 'col2'], 'filename');
```

Features:
- Timestamp in filename
- CSV escaping for commas/quotes/newlines
- Browser download via blob URLs

---

## NPM Packages

### Installation
Always use `pnpm` instead of npm:
```bash
pnpm add package-name
```

### Package Guidance

| Use Case | Package | Notes |
|----------|---------|-------|
| Icons | `lucide-react` | Already installed |
| Charts | `recharts` | Already installed |
| Animation | `motion` | Import as `motion/react` |
| Carousels | `react-slick` | - |
| Forms | `react-hook-form@7.55.0` | Specific version required |
| Drag & Drop | `react-dnd` | - |
| Popovers | `react-popper` | - |
| Masonry | `react-responsive-masonry` | - |

**Package Warnings**:
- ❌ **DO NOT** use `konva` (doesn't work in environment)
- ❌ **DO NOT** use `react-resizable` (use `re-resizable` instead)

---

## Development Workflow

### Running the App
The dev server is already running in Figma Make. Changes auto-reload.

### Testing Changes
1. Edit files
2. Check preview in Figma Make
3. Test mobile (DevTools responsive mode)
4. Test keyboard navigation
5. Test screen reader (if possible)

### Adding New Routes
1. Create page component in `/src/app/pages/`
2. Add lazy import in `App.tsx`
3. Add route in `<Routes>` section
4. Add navigation item in `DashboardLayout.tsx`

Example:
```typescript
// App.tsx
const NewPage = lazy(() => 
  import('./pages/NewPage').then(m => ({ default: m.NewPage }))
);

<Route path="/new-page" element={<NewPage />} />

// DashboardLayout.tsx navigationItems
{ icon: IconName, label: 'New Page', path: '/new-page' }
```

---

## Known Issues & Warnings

### Harmless Warnings
- **Recharts duplicate key warnings**: Internal Recharts library issue, safe to ignore
- **MSW Service Worker in non-secure context**: Falls back to static data gracefully

### Limitations
- No real backend integration yet (MSW mocking only)
- Export functionality requires backend endpoint when integrated
- Filter state doesn't persist across page reloads (URL state does)

---

## Next Steps for Backend Integration

When integrating with real backend:

1. **Replace MSW**:
   - Remove MSW initialization from `App.tsx`
   - Set up API client (Axios, fetch wrapper, React Query)
   
2. **Replace Loading Hook**:
   ```typescript
   // Replace useSimulatedLoading with React Query
   const { data, isLoading, error } = useQuery({
     queryKey: ['key'],
     queryFn: fetchData
   });
   ```

3. **API Integration Checklist**:
   - [ ] Create `/src/lib/api/` directory
   - [ ] Set up API client with base URL
   - [ ] Create service functions for each endpoint
   - [ ] Add React Query provider
   - [ ] Replace all `useSimulatedLoading` with `useQuery`
   - [ ] Update error handling for real API errors
   - [ ] Add authentication/authorization
   - [ ] Configure CORS if needed

4. **Environment Variables**:
   Create `.env` file:
   ```
   VITE_API_BASE_URL=https://api.example.com
   VITE_ENV=production
   ```

5. **Testing Backend**:
   - Test all 20 endpoints
   - Verify error handling
   - Test filter parameters
   - Test export endpoints
   - Load testing for performance

---

## Performance Considerations

### Current Optimizations
- ✅ Code splitting (all pages lazy loaded)
- ✅ Skeleton loaders (immediate visual feedback)
- ✅ Recharts (efficient chart library)
- ✅ MSW mocking (no real network in dev)

### Future Optimizations
- [ ] React Query caching
- [ ] Virtual scrolling for large tables
- [ ] Image optimization/lazy loading
- [ ] Bundle analysis
- [ ] CDN for assets

---

## Deployment Notes

**For Staging/Demo Deployment**:
1. Ensure MSW is disabled in production: `if (process.env.NODE_ENV !== 'development')`
2. Set environment variables for API base URL
3. Test offline detection
4. Test all error scenarios
5. Verify export functionality
6. Test on real mobile devices
7. Run accessibility audit (Lighthouse)

**Production Readiness**: ✅ 90% complete
- ✅ All 11 pages with loading states
- ✅ Error handling
- ✅ Responsive design
- ✅ Accessibility
- ✅ Code splitting
- ✅ URL state management
- ⏳ Backend integration pending
- ⏳ Real API testing pending

---

## Troubleshooting

### Issue: Build fails
**Solution**: Don't run build commands. This is a Figma Make project with auto-generated entrypoint.

### Issue: MSW not working
**Solutions**:
- Check `window.isSecureContext` (must be true)
- Check browser console for errors
- Verify service worker registration
- App falls back to static data if MSW fails

### Issue: Filters not syncing
**Solutions**:
- Ensure `useUrlFilters()` is called in page component
- Check FilterContext is providing correct values
- Verify URL params are being set

### Issue: Loading state stuck
**Solution**: `useSimulatedLoading` has fixed timeout. If stuck, check browser console for errors.

### Issue: Routes not working
**Solutions**:
- Verify route path in `App.tsx`
- Check NavLink `to` prop in `DashboardLayout.tsx`
- Ensure lazy import is correct

---

## Accessibility Checklist

When adding new features:

- [ ] Add ARIA labels to interactive elements
- [ ] Ensure keyboard navigation works
- [ ] Provide alt text for images
- [ ] Use semantic HTML
- [ ] Test with screen reader
- [ ] Ensure sufficient color contrast
- [ ] Add focus indicators
- [ ] Use aria-live for dynamic content
- [ ] Provide skip links where appropriate

---

## Contact & Support

**Project**: Lakhpati Didi Dashboard  
**Framework**: Figma Make (React + Tailwind CSS v4)  
**Last Updated**: April 27, 2026

For questions or issues:
1. Check this documentation first
2. Check `FRONTEND_COMPLETION_SUMMARY.md` for detailed feature list
3. Review component source code (well-commented)
4. Check browser console for errors

---

## Quick Reference

### Key Files to Know
- `src/app/App.tsx` - App entry point
- `src/lib/context/FilterContext.tsx` - Global filter state
- `src/mocks/handlers.ts` - API mocking
- `src/styles/theme.css` - Tailwind theme
- `src/app/components/dashboard/DashboardLayout.tsx` - Main layout

### Common Tasks
```bash
# Install package
pnpm add package-name

# Check file structure
ls -la src/app/pages

# Find component usage
grep -r "ComponentName" src/
```

### URLs & Routes
- `/` - Executive Overview
- `/progress` - Lakhpati Progress
- `/income` - Income Insights
- `/enterprise` - Enterprise Insights
- `/credit` - Credit & Finance
- `/market` - Market Linkage
- `/demographics` - Demographics
- `/trends` - Time Trends
- `/geography` - Geographic View
- `/interventions` - Interventions
- `/data-quality` - Data Quality

---

**End of Documentation**
