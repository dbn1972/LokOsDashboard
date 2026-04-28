# Quick Start Guide for Claude Code

## 🚀 5-Minute Setup

### Step 1: Verify Setup (30 seconds)
```bash
# Check you're in the right directory
pwd
# Should show: /workspaces/default/code or similar

# Verify dependencies installed
ls node_modules/
# Should see folders

# If not installed:
pnpm install
```

### Step 2: Read Key Documents (3 minutes)
1. **This file** (you're here) - Quick start
2. `HANDOFF_SUMMARY.md` - What was just completed
3. `CLAUDE.md` - Full documentation (read when integrating backend)

### Step 3: Understand Current State (1 minute)
The dashboard is **95% complete**:
- ✅ All UI working
- ✅ Mock API (MSW) for development
- ✅ Filters with URL sync
- ✅ Fully responsive
- ✅ Accessible
- ⏳ Needs real backend API

---

## 📂 Project Structure (Quick Reference)

```
src/
├── app/
│   ├── App.tsx              ← Start here (main app)
│   ├── pages/               ← 11 dashboard pages
│   └── components/
│       ├── dashboard/       ← Reusable dashboard components
│       └── ui/              ← Base UI components (shadcn)
├── lib/
│   ├── context/             ← Global state (filters)
│   ├── hooks/               ← Custom React hooks
│   └── utils/               ← Utilities (export, formatting)
├── mocks/                   ← MSW API mocking (20 endpoints)
└── styles/                  ← Tailwind theme
```

---

## 🎯 Common Tasks

### Task 1: Add a New Page

```bash
# 1. Create page component
touch src/app/pages/NewPage.tsx
```

```typescript
// src/app/pages/NewPage.tsx
import { FilterBar } from '../components/dashboard/FilterBar';
import { useUrlFilters } from '../../lib/hooks/useUrlFilters';
import { useSimulatedLoading } from '../../lib/hooks/useSimulatedLoading';
import { SkeletonCard } from '../components/dashboard/SkeletonCard';

export function NewPage() {
  useUrlFilters(); // Sync filters with URL
  const isLoading = useSimulatedLoading(1000);
  
  if (isLoading) {
    return (
      <div>
        <FilterBar />
        <SkeletonCard />
      </div>
    );
  }
  
  return (
    <div>
      <FilterBar />
      <h1>New Page Content</h1>
    </div>
  );
}
```

```typescript
// 2. Add to App.tsx
import { lazy } from 'react';

const NewPage = lazy(() => 
  import('./pages/NewPage').then(m => ({ default: m.NewPage }))
);

// In routes:
<Route path="/new-page" element={<NewPage />} />
```

```typescript
// 3. Add to DashboardLayout.tsx navigationItems
import { Star } from 'lucide-react'; // Pick an icon

const navigationItems = [
  // ... existing items
  { icon: Star, label: 'New Page', path: '/new-page' },
];
```

Done! Your page is now accessible at `/new-page`.

---

### Task 2: Integrate Real API

```bash
# 1. Install React Query & Axios
pnpm add @tanstack/react-query axios

# 2. Create API client
mkdir -p src/lib/api
touch src/lib/api/client.ts
touch src/lib/api/queries.ts
```

```typescript
// src/lib/api/client.ts
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api.example.com';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add interceptors for auth, error handling, etc.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle errors globally
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);
```

```typescript
// src/lib/api/queries.ts
import { useQuery } from '@tanstack/react-query';
import { apiClient } from './client';

export function useNationalSummary() {
  return useQuery({
    queryKey: ['nationalSummary'],
    queryFn: async () => {
      const { data } = await apiClient.get('/dashboard/national-summary');
      return data;
    },
  });
}

// Add more query hooks for other endpoints...
```

```typescript
// src/app/App.tsx - Add QueryClientProvider
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 3,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary>
        {/* rest of app */}
      </ErrorBoundary>
    </QueryClientProvider>
  );
}
```

```typescript
// In your page component - Replace useSimulatedLoading
import { useNationalSummary } from '../../lib/api/queries';

export function ExecutiveOverview() {
  useUrlFilters();
  
  // Replace this:
  // const isLoading = useSimulatedLoading(1000);
  
  // With this:
  const { data, isLoading, error } = useNationalSummary();
  
  if (isLoading) return <SkeletonCard />;
  if (error) return <ErrorFallback error={error} />;
  
  return (
    <div>
      {/* Use real data */}
      <KPICard value={data.totalLakhpati} />
    </div>
  );
}
```

---

### Task 3: Modify Theme/Styling

```css
/* src/styles/theme.css */
@theme {
  /* Change primary color */
  --color-primary: #10b981;  /* Change this */
  --color-primary-light: #d1fae5;
  
  /* Change success color */
  --color-success: #10b981;
  
  /* Add new color */
  --color-custom: #8b5cf6;
}
```

```typescript
// Use in components
<div className="bg-[var(--color-custom)]">
  Custom colored element
</div>
```

---

### Task 4: Add New Filter

```typescript
// 1. Add to FilterContext.tsx interface
export interface FilterState {
  // ... existing filters
  newFilter?: string;  // Add this
}
```

```typescript
// 2. Add to FilterBar.tsx
<Select 
  value={filters.newFilter || 'all'} 
  onValueChange={(value) => updateFilter('newFilter', value)}
>
  <SelectTrigger aria-label="Filter by new criteria">
    <SelectValue placeholder="Select Option" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="all">All Options</SelectItem>
    <SelectItem value="option1">Option 1</SelectItem>
    <SelectItem value="option2">Option 2</SelectItem>
  </SelectContent>
</Select>
```

Done! Filter automatically syncs with URL.

---

## 🔍 Debugging Tips

### Check MSW is Working
```javascript
// Browser console
console.log('MSW Active:', window.msw);
```

### Check Filters
```javascript
// In any page component
const { filters } = useFilters();
console.log('Current filters:', filters);
```

### Check URL Sync
Navigate and check URL:
```
http://localhost:3000/progress?state=UP&period=fy2025-26
```

### Common Issues

**Issue**: Page not loading  
**Fix**: Check lazy import syntax in `App.tsx`

**Issue**: Filter not working  
**Fix**: Ensure `useUrlFilters()` is called in component

**Issue**: Build error  
**Fix**: Don't run `vite build` - this is a Figma Make project

**Issue**: Style not applying  
**Fix**: Use `var(--color-name)` for theme colors, not direct values

---

## 📚 Where to Find Information

| Question | Document | Section |
|----------|----------|---------|
| How to add a route? | CLAUDE.md | "Adding New Routes" |
| What packages to use? | CLAUDE.md | "NPM Packages" |
| How filters work? | CLAUDE.md | "Filter System" |
| API endpoints? | CLAUDE.md | "MSW (Mock Service Worker)" |
| Styling rules? | CLAUDE.md | "Styling Rules" |
| Accessibility? | CLAUDE.md | "Accessibility Checklist" |
| What was completed? | HANDOFF_SUMMARY.md | All sections |
| Deployment? | CLAUDE.md | "Deployment Notes" |

---

## 🎯 Recommended First Actions

### Option A: Learn the Codebase (1-2 hours)
1. Read `CLAUDE.md` sections: Architecture, Project Structure, Component Guidelines
2. Open `src/app/pages/ExecutiveOverview.tsx` - study the pattern
3. Open `src/lib/context/FilterContext.tsx` - understand global state
4. Open `src/mocks/handlers.ts` - see mocked endpoints
5. Try changing a filter and watch URL update

### Option B: Quick Win - Add New Feature (1 hour)
1. Add a new KPI card to Executive Overview
2. Add a new filter option to FilterBar
3. Create a new page following the pattern
4. Modify theme colors in `theme.css`

### Option C: Backend Integration (2-3 days)
1. Follow "Task 2: Integrate Real API" above
2. Set up environment variables
3. Create API client
4. Replace one page's `useSimulatedLoading` with `useQuery`
5. Test and iterate
6. Repeat for all pages

---

## 💡 Pro Tips

1. **Use Filters Everywhere**: Already set up, just use `const { filters } = useFilters()`

2. **Consistent Pattern**: Every page follows the same structure - copy from `ExecutiveOverview.tsx`

3. **Accessibility Required**: Always add `aria-label` to new interactive elements

4. **Mobile First**: Test mobile view (Chrome DevTools → Toggle Device Toolbar)

5. **Performance**: Pages are already code-split, new pages auto-split

6. **URL State**: Filters automatically in URL, use for sharing dashboard views

7. **Error Handling**: Wrap API calls in try-catch, use `ErrorFallback` component

8. **Export Ready**: Use `exportToJSON()` or `exportToCSV()` from `lib/utils/export.ts`

---

## 🚀 Ready to Start!

You now have everything you need to:
- ✅ Understand the codebase
- ✅ Add new features
- ✅ Integrate real backend
- ✅ Deploy to production

**Next step**: Pick Option A, B, or C above and dive in!

**Questions?** 
1. Check `CLAUDE.md` (comprehensive guide)
2. Check `HANDOFF_SUMMARY.md` (what's complete)
3. Read component source code (well-commented)

---

## 🎊 You're All Set!

The dashboard is production-ready. Just connect it to your backend API and deploy!

**Files to Read**:
1. ✅ This file (done!)
2. `HANDOFF_SUMMARY.md` (5 min read)
3. `CLAUDE.md` (reference guide - read as needed)

**Happy coding!** 🚀
