# Implementation Plan: Lakhpati Didi Dashboard — Remaining 15%

## Overview

This plan covers the 13 identified gaps to complete the dashboard. Tasks are ordered to build the data/utility foundation first, then new components, then page upgrades, and finally property-based tests. Each task is self-contained and builds on the previous ones.

## Tasks

- [x] 1. Extend data models and create TypeScript interfaces
  - [x] 1.1 Create `src/app/lib/types.ts` with `MonthlyTrendPoint`, `StateData`, and `KPITooltipContent` interfaces
    - Define `MonthlyTrendPoint` with `month`, `lakhpatiDidis`, `cumulativeLakhpatiDidis`, `income`, `credit` fields
    - Define `StateData` matching the existing `statesData` shape in `mockData.ts`
    - Define `KPITooltipContent` with `formula`, `source`, `lastUpdated`, and optional `description` fields
    - _Requirements: 2.1, 14.6, 16.4_

  - [x] 1.2 Extend `monthlyTrend` in `mockData.ts` with `cumulativeLakhpatiDidis` field
    - Add `cumulativeLakhpatiDidis` to all 12 months; values start at 580,000 (Apr 2025) and grow monotonically to 1,250,000 (Mar 2026)
    - Ensure `cumulativeLakhpatiDidis >= lakhpatiDidis` for every month (Property 2)
    - Import and use `MonthlyTrendPoint` type from `types.ts` for the array
    - _Requirements: 2.1, 8.3_

  - [x] 1.3 Add `previousFYTrend` array to `mockData.ts` (12 months of FY 2024-25 data)
    - Create array with months Apr 2024 – Mar 2025, `lakhpatiDidis` starting at 380,000 growing to ~520,000
    - Include `cumulativeLakhpatiDidis` starting at 420,000 growing to ~580,000
    - Include `income` (starting ~68,000) and `credit` fields
    - Export as `previousFYTrend: MonthlyTrendPoint[]`
    - _Requirements: 8.10_

- [x] 2. Create `filterUtils.ts` with pure filter functions
  - [x] 2.1 Create `src/app/lib/filterUtils.ts` and implement `applyStateFilter` and `applyEnterpriseFilter`
    - `applyStateFilter<T>(data: T[], stateName: string | undefined): T[]` — returns items where `item.name` or `item.state` matches `stateName`; returns full array when `stateName` is undefined
    - `applyEnterpriseFilter<T>(data: T[], enterprise: string | undefined): T[]` — returns items where `item.category` matches `enterprise` (case-insensitive); returns full array when undefined
    - All functions must be pure with no side effects
    - _Requirements: 12.1, 12.2_

  - [x] 2.2 Implement `applyPeriodFilter` and `safeDivide` in `filterUtils.ts`
    - `applyPeriodFilter(trend: MonthlyTrendPoint[], period: string | undefined): MonthlyTrendPoint[]` — slices to relevant months for a quarter (e.g., `'q1'` → Apr–Jun) or returns full array for FY/undefined
    - `safeDivide(numerator: number, denominator: number | undefined | null, format?: (v: number) => string): string` — returns `"N/A"` when denominator is 0, null, or undefined; never throws; never returns NaN or empty string
    - _Requirements: 16.7, 16.8_

  - [x] 2.3 Implement `computeFilterScaleFactor` in `filterUtils.ts`
    - `computeFilterScaleFactor(filters: FilterState): number` — returns 1.0 with no active filters
    - State filter: use `statesData[state].pldsIdentified / totalPLDsIdentified` as scale factor
    - Period filter (single quarter): multiply by 0.25
    - Combined filters: multiply the two factors
    - Result must always be in range (0, 1] (Property 7)
    - _Requirements: 12.2_

- [x] 3. Extend `FilterContext` with `dataCompleteness` field
  - Add `dataCompleteness: number` (default 92) to `FilterState` interface in `src/lib/context/FilterContext.tsx`
  - Add `setDataCompleteness: (value: number) => void` action to `FilterContextType`
  - Implement `setDataCompleteness` in `FilterProvider` using `useState` setter
  - _Requirements: 11.9_

- [x] 4. Extend `PremiumKPICard` with structured tooltip support
  - Update `tooltip` prop type from `string` to `string | KPITooltipContent` in `PremiumKPICard.tsx`
  - Import `KPITooltipContent` from `src/app/lib/types.ts`
  - When `tooltip` is a string, render as before (backward-compatible)
  - When `tooltip` is a `KPITooltipContent` object, render formula, source, and lastUpdated in the tooltip body with labels
  - _Requirements: 14.6, 16.4_

- [x] 5. Extend `IndiaMap` with click-to-filter and external data props
  - Add `onStateClick?: (stateName: string) => void` prop to `IndiaMapProps`
  - Add `metric?: string` prop for tooltip label (e.g., `"Achievement Rate"`)
  - Wire `onClick` handler to each `<motion.path>` element calling `onStateClick(state.name)`
  - When `data` prop is provided, use it to look up each state's value instead of the hardcoded internal values
  - Update tooltip to show `metric` label alongside the value
  - _Requirements: 9.1, 9.3, 14.2_

- [x] 6. Create new utility components
  - [x] 6.1 Create `src/app/components/dashboard/DataQualityBanner.tsx`
    - Accept `completeness: number` prop
    - Render an amber warning banner with `data-testid="dq-banner"` when `completeness < 90`; render nothing when `completeness >= 90`
    - Banner text: "⚠️ Data completeness is {value}%. Some metrics may be incomplete. View Data Quality →" (link to `/data-quality`)
    - Include a dismiss button that hides the banner via local state
    - _Requirements: 11.9_

  - [x] 6.2 Create `src/app/components/dashboard/GeoBreadcrumb.tsx`
    - Read `filters.state`, `filters.district`, `filters.block` from `useFilters()`
    - Render breadcrumb trail using shadcn/ui `Breadcrumb` primitives from `src/app/components/ui/breadcrumb.tsx`
    - Trail: `India > {state} > {district} > {block}` — only show segments that have values
    - Clicking "India" calls `updateFilter` to clear state, district, block
    - Clicking a state name clears district and block
    - Clicking a district name clears block
    - _Requirements: 9.9, 12.6_

  - [x] 6.3 Create `src/app/components/dashboard/ExportButton.tsx`
    - Accept `pageTitle: string` and optional `data?: Record<string, unknown>[]` props
    - Render a `DropdownMenu` (shadcn/ui) with three items: "Export as CSV", "Export as PDF", "Export as Image"
    - "Export as CSV" calls `exportToCSV(data, pageTitle)` from `src/lib/utils/export.ts`
    - "Export as PDF" and "Export as Image" show a `sonner` toast: "PDF/Image export coming soon"
    - _Requirements: 14.5, 16.6_

  - [x] 6.4 Create `src/app/components/dashboard/FYComparisonToggle.tsx`
    - Accept `value: boolean` and `onChange: (value: boolean) => void` props
    - Render a shadcn/ui `Switch` with label "Compare with FY 2024-25"
    - _Requirements: 8.10_

- [x] 7. Integrate `DataQualityBanner` into `DashboardLayout`
  - Import `DataQualityBanner` and `useFilters` in `DashboardLayout.tsx`
  - Read `dataCompleteness` from `useFilters()`
  - Mount `<DataQualityBanner completeness={dataCompleteness} />` between the `<header>` and `<main>` elements
  - Replace the existing plain Export `<Button>` in the header with the new `<ExportButton pageTitle="Lakhpati Didi Dashboard" />`
  - _Requirements: 11.9_

- [x] 8. Upgrade `LakhpatiProgress` page — Non-Lakhpati Gap KPI + cumulative data
  - Add a sixth `PremiumKPICard` for "Non-Lakhpati Gap" showing `totalPLDsIdentified - currentLakhpatiDidis`
    - RAG status: `danger` when gap > 1,000,000; `warning` when gap > 500,000; `success` otherwise
    - Use structured `KPITooltipContent`: formula `"Total PLDs Identified − Current Lakhpati Didis"`, source `"LokOS App"`
    - Icon: `AlertTriangle` from lucide-react
    - _Requirements: 2.9_
  - Change KPI grid from `lg:grid-cols-5` to `lg:grid-cols-3 xl:grid-cols-6`
  - Update the "Cumulative Progress Over Time" chart to use `cumulativeLakhpatiDidis` field from `monthlyTrend` as a second `<Line>` series alongside `lakhpatiDidis`
  - Add `GeoBreadcrumb` below `FilterBar` (above the KPI grid)
  - _Requirements: 2.1, 2.9_

- [x] 9. Upgrade `GeographicPerformance` page — IndiaMap + breadcrumb + filter reactivity
  - Replace the map placeholder `<Card>` with `<IndiaMap>` wired to `statesData`
    - Pass `data={statesData.map(s => ({ state: s.name, value: (s.lakhpatiDidis / s.pldsIdentified) * 100 }))}`
    - Pass `onStateClick={(stateName) => updateFilter('state', stateName)}`
    - Pass `metric="Achievement Rate"`
  - Add `<GeoBreadcrumb />` between `<FilterBar />` and the KPI grid
  - Upgrade all 4 `KPICard` instances to `PremiumKPICard` with structured tooltip content and Lucide icons
  - Apply `computeFilterScaleFactor` to scale KPI values when a state filter is active
  - _Requirements: 9.1, 9.3, 9.4, 9.9_

- [x] 10. Upgrade `TimeTrends` page — FY comparison + filter reactivity + KPI upgrade
  - Upgrade all 4 `KPICard` instances to `PremiumKPICard` with structured tooltip content and Lucide icons
  - Add `useState(false)` for `showPreviousFY` and mount `<FYComparisonToggle>` in the page header above the charts
  - When `showPreviousFY` is true, add a second dashed `<Line>` series using `previousFYTrend` data to the income trend and Lakhpati achievement charts
  - Apply `applyPeriodFilter(monthlyTrend, filters.period)` to all chart data
  - _Requirements: 8.10, 8.1_

- [x] 11. Upgrade `MarketLinkage`, `Demographics`, `Interventions`, and `DataQuality` pages — KPI card upgrade
  - [x] 11.1 Upgrade `MarketLinkage.tsx`: replace all 5 `KPICard` instances with `PremiumKPICard`
    - Add structured `KPITooltipContent` (formula, source, lastUpdated) to each card
    - Add appropriate Lucide icons (e.g., `ShoppingBag`, `TrendingUp`, `IndianRupee`)
    - Apply `computeFilterScaleFactor` to `totalSales` and `latestMonth.orders`
    - Apply `applyPeriodFilter` to `marketLinkageData`
    - _Requirements: 6.1, 12.2_

  - [x] 11.2 Upgrade `Demographics.tsx`: replace all 4 `KPICard` instances with `PremiumKPICard`
    - Add structured `KPITooltipContent` and Lucide icons to each card
    - _Requirements: 7.1_

  - [x] 11.3 Upgrade `Interventions.tsx`: replace all 4 `KPICard` instances with `PremiumKPICard`
    - Add structured `KPITooltipContent` and Lucide icons to each card
    - _Requirements: 10.2_

  - [x] 11.4 Upgrade `DataQuality.tsx`: replace all 4 `KPICard` instances with `PremiumKPICard`
    - Add structured `KPITooltipContent` and Lucide icons to each card
    - Call `setDataCompleteness(92)` on mount (via `useEffect`) to sync the banner
    - _Requirements: 11.1, 11.9_

- [x] 12. Apply filter reactivity to remaining pages
  - [x] 12.1 Apply filter reactivity to `IncomeInsights.tsx`
    - Import `useFilters` and `computeFilterScaleFactor`, `applyPeriodFilter` from `filterUtils.ts`
    - Scale aggregate KPI values (`avgIncome`, `medianIncome`) by `scaleFactor`
    - Apply `applyPeriodFilter` to `monthlyTrend` for the income trend chart
    - _Requirements: 12.2_

  - [x] 12.2 Apply filter reactivity to `EnterpriseInsights.tsx`
    - Import `useFilters`, `computeFilterScaleFactor`, `applyEnterpriseFilter`
    - Apply `applyEnterpriseFilter(enterpriseData, filters.enterprise)` to enterprise charts
    - Scale aggregate KPIs by `scaleFactor`
    - _Requirements: 12.2_

  - [x] 12.3 Apply filter reactivity to `CreditFinance.tsx`
    - Import `useFilters`, `computeFilterScaleFactor`, `applyPeriodFilter`
    - Scale credit KPI values by `scaleFactor`
    - Apply `applyPeriodFilter` to credit trend chart data
    - _Requirements: 12.2_

- [x] 13. Checkpoint — verify all pages render without errors
  - Ensure all imports resolve (no missing modules)
  - Ensure no TypeScript errors in modified files (run `pnpm tsc --noEmit`)
  - Ensure all pages that previously used `KPICard` now use `PremiumKPICard`
  - Ask the user if any visual or functional issues need addressing before proceeding to tests

- [x] 14. Install fast-check and create property-based tests
  - Install fast-check: `pnpm add -D fast-check`
  - Create test directory `src/app/lib/__tests__/` if it does not exist

  - [x]* 14.1 Write property test for `safeDivide` — Property 5
    - File: `src/app/lib/__tests__/filterUtils.test.ts`
    - Tag: `// Feature: lakhpati-didi-dashboard, Property 5: safe division never throws`
    - For any numerator and any denominator (including 0, null, undefined, negative), `safeDivide` returns a non-empty string, never throws, never returns NaN or Infinity
    - When denominator is 0, null, or undefined, result must be `"N/A"`
    - **Property 5: Safe Division Never Throws**
    - **Validates: Requirements 16.7, 16.8**

  - [x]* 14.2 Write property test for `computeFilterScaleFactor` — Property 7
    - File: `src/app/lib/__tests__/filterUtils.test.ts`
    - Tag: `// Feature: lakhpati-didi-dashboard, Property 7: filter scale factor bounds`
    - For any `FilterState`, result is in range (0, 1]; with no active filters, result is exactly 1.0
    - **Property 7: Filter Scale Factor Bounds**
    - **Validates: Requirements 12.2**

  - [x]* 14.3 Write property test for `applyPeriodFilter` URL round-trip — Property 6
    - File: `src/app/lib/__tests__/filterUtils.test.ts`
    - Tag: `// Feature: lakhpati-didi-dashboard, Property 6: filter URL round-trip`
    - For any `FilterState` with valid string values, encoding to URL params and decoding back produces a deeply equal `FilterState`
    - Use `encodeFiltersToParams` / `decodeParamsToFilters` helpers extracted from `useUrlFilters.ts` logic
    - **Property 6: Filter URL Round-Trip**
    - **Validates: Requirements 12.3**

  - [x]* 14.4 Write property test for `formatIndianCurrency` — Property 4
    - File: `src/app/lib/__tests__/utils.test.ts`
    - Tag: `// Feature: lakhpati-didi-dashboard, Property 4: Indian currency formatting invariants`
    - For any non-negative integer `n`: result starts with `₹`; contains "crore" when n ≥ 10,000,000; contains "lakh" when 100,000 ≤ n < 10,000,000; never returns empty string or throws
    - **Property 4: Indian Currency Formatting Invariants**
    - **Validates: Requirements 3.6, 15.9**

  - [x]* 14.5 Write property test for `DataQualityBanner` threshold — Property 8
    - File: `src/app/components/dashboard/__tests__/DataQualityBanner.test.tsx`
    - Tag: `// Feature: lakhpati-didi-dashboard, Property 8: data quality banner threshold`
    - For any integer completeness in [0, 100]: banner with `data-testid="dq-banner"` is present when `completeness < 90` and absent when `completeness >= 90`
    - **Property 8: Data Quality Banner Threshold**
    - **Validates: Requirements 11.9**

  - [x]* 14.6 Write property test for RAG status monotonicity — Property 1
    - File: `src/app/lib/__tests__/utils.test.ts`
    - Tag: `// Feature: lakhpati-didi-dashboard, Property 1: RAG status monotonicity`
    - For any value and thresholds where high > medium > 0: `getStatusColor` returns `'success'` when value ≥ high, `'warning'` when medium ≤ value < high, `'danger'` when value < medium; never returns undefined or invalid status
    - **Property 1: RAG Status Monotonicity**
    - **Validates: Requirements 1.2, 2.9**

- [x] 15. Final checkpoint — Ensure all tests pass
  - Run `pnpm tsc --noEmit` to confirm no TypeScript errors
  - Run `pnpm vitest run` to execute all property-based and unit tests
  - Ensure all tests pass, ask the user if questions arise

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- All new components go in `src/app/components/dashboard/`
- All new utilities go in `src/app/lib/`
- Do NOT run `vite build` or `npm run build` — use `pnpm tsc --noEmit` for type checking
- Use `pnpm` for all package installation
- Maintain backward compatibility — no breaking changes to existing working pages
- Property tests use fast-check with a minimum of 100 iterations per property
