# Design Document: Lakhpati Didi Dashboard

## Overview

The Lakhpati Didi Dashboard is a React + TypeScript single-page application (~85% complete) that serves as a national decision-intelligence platform for the Ministry of Rural Development / NRLM. This design document covers the technical architecture for completing the remaining 15% — specifically the ten identified gaps — without breaking existing functionality.

The application uses Vite, Tailwind CSS v4, Recharts, shadcn/ui, React Router, MSW for mock APIs, and Framer Motion. All changes must be additive and backward-compatible with the existing codebase.

### Guiding Principles

- **No breaking changes** — existing pages and components continue to work unchanged until explicitly upgraded.
- **Minimal new files** — prefer extending existing modules over creating new ones.
- **Filter reactivity via pure functions** — mock filter logic is deterministic and side-effect-free, making it testable.
- **Consistent design language** — all upgraded pages use `PremiumKPICard` and `PremiumChartWrapper`.

---

## Architecture

```mermaid
graph TD
    App["App.tsx\n(MSW init, lazy routes)"]
    FP["FilterProvider\n(FilterContext)"]
    DL["DashboardLayout\n(sidebar + header)"]
    DQB["DataQualityBanner\n(NEW — cross-cutting)"]
    EB["ExportButton\n(NEW — per-page)"]
    BC["GeoBreadcrumb\n(NEW — geographic pages)"]

    App --> FP
    FP --> DL
    DL --> DQB
    DL --> Pages

    subgraph Pages
        EO["ExecutiveOverview ✅"]
        LP["LakhpatiProgress ✅"]
        II["IncomeInsights ✅"]
        EI["EnterpriseInsights ✅"]
        CF["CreditFinance ✅"]
        ML["MarketLinkage ⚠️ upgrade KPI"]
        DM["Demographics ⚠️ upgrade KPI"]
        TT["TimeTrends ⚠️ upgrade KPI + FY toggle"]
        GP["GeographicPerformance ⚠️ upgrade KPI + IndiaMap + BC"]
        IV["Interventions ⚠️ upgrade KPI"]
        DQ["DataQuality ⚠️ upgrade KPI"]
    end

    subgraph "Data Layer"
        MD["mockData.ts\n(extend with cumulativeLakhpatiDidis\n+ previousFY data)"]
        FL["filterUtils.ts\n(NEW — pure filter functions)"]
        FC["FilterContext.tsx\n(extend with dataCompleteness)"]
    end

    Pages --> MD
    Pages --> FL
    FP --> FC
    GP --> BC
    GP --> IndiaMap["IndiaMap\n(extend with onClick + data prop)"]
```

### Data Flow

```mermaid
sequenceDiagram
    participant User
    participant FilterBar
    participant FilterContext
    participant Page
    participant filterUtils
    participant mockData

    User->>FilterBar: Select state/period/enterprise
    FilterBar->>FilterContext: updateFilter(key, value)
    FilterContext->>FilterContext: Update URL params (useUrlFilters)
    Page->>FilterContext: useFilters()
    Page->>filterUtils: applyFilters(rawData, filters)
    filterUtils->>mockData: Read base data
    filterUtils-->>Page: Filtered dataset
    Page-->>User: Re-render KPIs + charts
```

---

## Components and Interfaces

### 1. New Components

#### `DataQualityBanner`
**Path:** `src/app/components/dashboard/DataQualityBanner.tsx`

Renders a dismissible amber warning banner when data completeness falls below 90%. Mounted inside `DashboardLayout` above the main content area so it appears on every page automatically.

```typescript
interface DataQualityBannerProps {
  completeness: number; // 0–100
}
```

Visibility rule: `completeness < 90` → show banner. The completeness value is read from a new `dataCompleteness` field in `FilterContext` (defaulting to 92, the current mock value).

#### `GeoBreadcrumb`
**Path:** `src/app/components/dashboard/GeoBreadcrumb.tsx`

Wraps the existing shadcn/ui `Breadcrumb` primitives (already in `src/app/components/ui/breadcrumb.tsx`) into a smart component that reads the current geographic filter state and renders the trail.

```typescript
interface GeoBreadcrumbProps {
  onNavigate?: (level: GeoLevel, value: string | null) => void;
}

type GeoLevel = 'national' | 'state' | 'district' | 'block';
```

Renders: `India > {state} > {district} > {block}` — each segment is a clickable link that calls `updateFilter` to clear deeper levels.

#### `ExportButton`
**Path:** `src/app/components/dashboard/ExportButton.tsx`

A dropdown button (using shadcn/ui `DropdownMenu`) offering PDF, Excel (CSV), and Image export options. Wraps the existing `src/lib/utils/export.ts` utilities. PDF and Image are placeholder implementations that show a toast notification.

```typescript
interface ExportButtonProps {
  pageTitle: string;
  data?: Record<string, unknown>[];
}
```

#### `FYComparisonToggle`
**Path:** `src/app/components/dashboard/FYComparisonToggle.tsx`

A simple toggle switch (shadcn/ui `Switch`) that controls whether trend charts show the previous FY overlay. Manages local state; passes `showPreviousFY: boolean` down to the chart.

```typescript
interface FYComparisonToggleProps {
  value: boolean;
  onChange: (value: boolean) => void;
}
```

### 2. Modified Components

#### `PremiumKPICard` — tooltip enrichment
Extend the `tooltip` prop to accept either a plain string or a structured `KPITooltipContent` object. When structured, render formula, source, and last-updated fields in the tooltip body.

```typescript
interface KPITooltipContent {
  formula: string;
  source: string;
  lastUpdated: string;
  description?: string;
}

// PremiumKPICard tooltip prop becomes:
tooltip?: string | KPITooltipContent;
```

Backward-compatible: existing string tooltips continue to render as plain text.

#### `IndiaMap` — click-to-filter + external data
Extend `IndiaMapProps` to support an `onStateClick` callback and accept external `data` that overrides the internal hardcoded state values.

```typescript
interface IndiaMapProps {
  data?: { state: string; value: number }[];
  onStateClick?: (stateName: string) => void;
  metric?: string; // label for tooltip, e.g. "Achievement Rate"
}
```

The existing hover/color logic is preserved. `onStateClick` fires when a state path is clicked.

#### `DashboardLayout` — banner + export slot
Add `DataQualityBanner` above the `<main>` content area. The header's existing Export button is replaced with the new `ExportButton` component.

#### `FilterContext` — dataCompleteness field
Add a `dataCompleteness` field (number, 0–100) to `FilterState` and expose a `setDataCompleteness` action. Pages that fetch data quality metrics update this value, triggering the banner.

```typescript
// Extended FilterContextType
interface FilterContextType {
  // ... existing fields
  dataCompleteness: number;
  setDataCompleteness: (value: number) => void;
}
```

### 3. Upgraded Pages (KPICard → PremiumKPICard)

The following six pages replace all `KPICard` usages with `PremiumKPICard`. The props map 1:1 — `title`, `value`, `change`, `status`, `tooltip` are identical; `PremiumKPICard` adds `icon`, `sparklineData`, and the animated gradient border.

| Page | KPI Cards to Upgrade |
|------|---------------------|
| `MarketLinkage` | 5 cards |
| `Demographics` | 4 cards |
| `TimeTrends` | 4 cards |
| `GeographicPerformance` | 4 cards |
| `Interventions` | 4 cards |
| `DataQuality` | 4 cards |

---

## Data Models

### Extensions to `mockData.ts`

#### 1. Add `cumulativeLakhpatiDidis` to monthly trend

```typescript
// Current shape
{ month: string; lakhpatiDidis: number; income: number; credit: number }

// Extended shape
{ 
  month: string; 
  lakhpatiDidis: number;        // current (active) count
  cumulativeLakhpatiDidis: number; // ever-achieved count (always >= lakhpatiDidis)
  income: number; 
  credit: number; 
}
```

Cumulative values start at `lakhpatiDidis[0]` and grow monotonically. Sample values: Apr 2025 = 580,000 → Mar 2026 = 1,250,000.

#### 2. Add `previousFYTrend` for FY comparison

```typescript
export const previousFYTrend: MonthlyTrendPoint[] = [
  { month: 'Apr 2024', lakhpatiDidis: 380000, cumulativeLakhpatiDidis: 420000, income: 68000, credit: 140000000000 },
  // ... 12 months of FY 2024-25 data
];
```

#### 3. New `filterUtils.ts`

**Path:** `src/app/lib/filterUtils.ts`

Pure functions that apply `FilterState` to raw data arrays. No side effects, no API calls — all deterministic transformations suitable for property-based testing.

```typescript
import { FilterState } from '../../lib/context/FilterContext';

// Apply a multiplier to numeric fields based on active filters
// State filter: scale data to ~10% of national for a single state
// Period filter: return the relevant time slice
// Enterprise filter: return only matching enterprise categories

export function applyStateFilter<T extends { name?: string; state?: string }>(
  data: T[],
  stateName: string | undefined
): T[];

export function applyPeriodFilter(
  trend: MonthlyTrendPoint[],
  period: string | undefined
): MonthlyTrendPoint[];

export function applyEnterpriseFilter<T extends { category?: string }>(
  data: T[],
  enterprise: string | undefined
): T[];

// Compute a scale factor (0–1) for KPI values based on active filters
// Used to adjust aggregate KPIs when a state/period filter is active
export function computeFilterScaleFactor(filters: FilterState): number;

// Safe division — returns "N/A" string when denominator is 0 or undefined
export function safeDivide(
  numerator: number,
  denominator: number | undefined | null,
  format?: (value: number) => string
): string;
```

**`computeFilterScaleFactor` logic:**
- No filters → 1.0 (national view)
- State filter → use `statesData[state].pldsIdentified / totalPLDsIdentified` as scale
- Period filter (single quarter) → 0.25
- Both → multiply the two factors

This gives pages a simple way to scale KPI values without complex per-field logic.

#### 4. TypeScript interfaces

```typescript
// src/app/lib/types.ts (new file)

export interface MonthlyTrendPoint {
  month: string;
  lakhpatiDidis: number;
  cumulativeLakhpatiDidis: number;
  income: number;
  credit: number;
}

export interface StateData {
  name: string;
  pldsIdentified: number;
  targetPLDs: number;
  lakhpatiDidis: number;
  income: number;
  creditAccess: number;
}

export interface KPITooltipContent {
  formula: string;
  source: string;
  lastUpdated: string;
  description?: string;
}
```

---

## Filter Reactivity Design

### Strategy

Rather than wiring every page to the MSW API with filter query params (which would require significant backend changes), filter reactivity is implemented as **client-side data transformation** using the pure functions in `filterUtils.ts`.

Each page that currently reads from `mockData.ts` directly will:
1. Call `useFilters()` to get the current filter state.
2. Pass raw data through `filterUtils` functions to get a filtered/scaled dataset.
3. Render KPIs and charts from the filtered dataset.

### Per-Page Filter Behavior

| Filter Dimension | Effect on Data |
|-----------------|----------------|
| `state` | `applyStateFilter` returns only records for that state; `computeFilterScaleFactor` scales aggregate KPIs |
| `period` | `applyPeriodFilter` slices `monthlyTrend` to the relevant months |
| `enterprise` | `applyEnterpriseFilter` returns only matching enterprise categories |
| `income` | Filters `incomeBands` to the selected band; scales aggregate counts |

### Implementation Pattern (per page)

```typescript
// Example: MarketLinkage.tsx after upgrade
const { filters } = useFilters();
const scaleFactor = computeFilterScaleFactor(filters);
const filteredMarketData = applyPeriodFilter(marketLinkageData, filters.period);
const filteredEnterprises = applyEnterpriseFilter(enterpriseData, filters.enterprise);

// Scale aggregate KPIs
const totalSales = latestMonth.sales * scaleFactor;
```

This pattern is consistent across all pages and requires no changes to MSW handlers.

---

## Geographic Drilldown Design

### IndiaMap Integration in GeographicPerformance

The existing `IndiaMap` component is used on `ExecutiveOverview` with hardcoded data. For `GeographicPerformance`, it is wired to:
1. `statesData` from `mockData.ts` — each state's `lakhpatiDidis / pldsIdentified` ratio becomes the `value` prop.
2. `onStateClick` callback — calls `updateFilter('state', stateName)` in `FilterContext`.

```typescript
// GeographicPerformance.tsx
const { updateFilter, filters } = useFilters();

<IndiaMap
  data={statesData.map(s => ({
    state: s.name,
    value: (s.lakhpatiDidis / s.pldsIdentified) * 100,
  }))}
  onStateClick={(stateName) => updateFilter('state', stateName)}
  metric="Achievement Rate"
/>
```

When a state is clicked, the filter context updates, `useUrlFilters` syncs the URL, and the page re-renders with filtered data.

### Breadcrumb Navigation

`GeoBreadcrumb` is placed between `FilterBar` and the KPI grid on `GeographicPerformance`. It reads `filters.state`, `filters.district`, `filters.block` from context and renders the trail.

Clicking a breadcrumb segment calls `updateFilter` to clear deeper levels:
- Click "India" → clears state, district, block
- Click state name → clears district, block
- Click district name → clears block

The `GeoBreadcrumb` is also added to `LakhpatiProgress` (which has a drilldown table per Requirement 2.9).

### Drilldown State Machine

```
National (no filters)
  └─ Click state on map → filters.state = "Uttar Pradesh"
       └─ Click district in table → filters.district = "District A"
            └─ Click block in table → filters.block = "Block X"
```

Each level transition updates the URL, making the view bookmarkable.

---

## Cross-Cutting Features

### Data Quality Warning Banner

`DataQualityBanner` is mounted in `DashboardLayout` between the header and the `<main>` content area:

```tsx
// DashboardLayout.tsx
<header>...</header>
<DataQualityBanner completeness={dataCompleteness} />
<main>...</main>
```

The `dataCompleteness` value comes from `FilterContext`. The `DataQuality` page sets it on mount via `setDataCompleteness(92)` (or whatever the current mock value is). Other pages do not set it — they inherit the last-set value.

The banner is dismissible (local state) and shows:
> ⚠️ Data completeness is below 90% ({value}%). Some metrics may be incomplete. [View Data Quality →]

### Export UI

`ExportButton` replaces the existing `<Button>` in `DashboardLayout`'s header. It renders a `DropdownMenu` with three items:

- **Export as CSV** — calls `exportToCSV(pageData, pageTitle)` from `src/lib/utils/export.ts`
- **Export as PDF** — shows a `sonner` toast: "PDF export coming soon"
- **Export as Image** — shows a `sonner` toast: "Image export coming soon"

Each page passes its primary data array and title to `ExportButton` via props on `DashboardLayout`, or alternatively `ExportButton` is placed directly on each page near the page title.

**Decision:** Place `ExportButton` on each page individually (not in the layout) so each page controls what data is exported. This avoids prop-drilling through `DashboardLayout`.

### FY Comparison Toggle (TimeTrends)

`FYComparisonToggle` is placed in the `TimeTrends` page header, above the charts. When enabled, trend charts render two `<Line>` series: current FY (from `monthlyTrend`) and previous FY (from `previousFYTrend`), using different stroke colors and a legend.

```typescript
// TimeTrends.tsx
const [showPreviousFY, setShowPreviousFY] = useState(false);

<FYComparisonToggle value={showPreviousFY} onChange={setShowPreviousFY} />

// In chart:
{showPreviousFY && (
  <Line
    data={previousFYTrend}
    dataKey="lakhpatiDidis"
    stroke="#94a3b8"
    strokeDasharray="5 5"
    name="FY 2024-25"
  />
)}
```

### Non-Lakhpati Gap KPI (LakhpatiProgress)

Add a sixth `PremiumKPICard` to the KPI grid on `LakhpatiProgress`:

```typescript
<PremiumKPICard
  title="Non-Lakhpati Gap"
  value={formatNumber(totalPLDsIdentified - currentLakhpatiDidis)}
  change={-2.1}
  status={gap > 1000000 ? 'danger' : gap > 500000 ? 'warning' : 'success'}
  tooltip={{
    formula: "Total PLDs Identified − Current Lakhpati Didis",
    source: "LokOS App",
    lastUpdated: "27 Apr 2026",
  }}
  icon={<AlertTriangle className="w-4 h-4" />}
/>
```

The grid changes from `lg:grid-cols-5` to `lg:grid-cols-6` (or wraps to two rows of 3).

### KPI Tooltip Enrichment

All `PremiumKPICard` instances across all pages are updated to use structured `KPITooltipContent` objects instead of plain strings. The tooltip renders:

```
Formula: Current Lakhpati Didis / Total PLDs Identified × 100
Source: LokOS App
Last Updated: 27 Apr 2026
```

This satisfies Requirements 14.6 and 16.4.

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: RAG Status Monotonicity

*For any* numeric KPI value and a pair of thresholds (high, medium) where high > medium > 0, the `getStatusColor` function SHALL return `'success'` when value ≥ high, `'warning'` when medium ≤ value < high, and `'danger'` when value < medium. No value shall produce an undefined or invalid status.

**Validates: Requirements 1.2, 2.9**

### Property 2: Current ≤ Cumulative Lakhpati Didis

*For any* valid monthly trend dataset, the `cumulativeLakhpatiDidis` value for every month SHALL be greater than or equal to the `lakhpatiDidis` (current) value for that same month. Cumulative counts can only increase or stay the same month-over-month.

**Validates: Requirements 2.1, 1.5**

### Property 3: Non-Lakhpati Gap Non-Negativity

*For any* valid program state where `currentLakhpatiDidis ≤ totalPLDsIdentified`, the Non-Lakhpati Gap (totalPLDsIdentified − currentLakhpatiDidis) SHALL be a non-negative integer. The gap SHALL equal zero only when all identified PLDs have achieved Lakhpati status.

**Validates: Requirements 2.9**

### Property 4: Indian Currency Formatting Invariants

*For any* non-negative number `n`, `formatIndianCurrency(n)` SHALL return a string that: (a) starts with the ₹ symbol, (b) contains "crore" when n ≥ 10,000,000, (c) contains "lakh" when 100,000 ≤ n < 10,000,000, and (d) uses `en-IN` locale formatting for values below 1 lakh. The function SHALL never return an empty string or throw for any finite non-negative input.

**Validates: Requirements 3.6, 15.9**

### Property 5: Safe Division Never Throws

*For any* numerator value and any denominator (including 0, null, undefined, and negative numbers), `safeDivide(numerator, denominator)` SHALL return a string. When denominator is 0, null, or undefined, it SHALL return the string "N/A". It SHALL never throw an exception or return `NaN`, `Infinity`, or an empty string.

**Validates: Requirements 16.7, 16.8**

### Property 6: Filter URL Round-Trip

*For any* `FilterState` object containing any combination of valid filter keys and string values, encoding the state to URL search params and then decoding back SHALL produce a `FilterState` that is deeply equal to the original. No filter key-value pair SHALL be lost or mutated during the round-trip.

**Validates: Requirements 12.3**

### Property 7: Filter Scale Factor Bounds

*For any* `FilterState`, `computeFilterScaleFactor(filters)` SHALL return a number in the range (0, 1]. With no active filters, it SHALL return exactly 1.0. With any combination of active filters, it SHALL return a value strictly greater than 0 and less than or equal to 1.0. The function SHALL never return a negative number, zero, or a value greater than 1.

**Validates: Requirements 12.2**

### Property 8: Data Quality Banner Threshold

*For any* data completeness value `c` in the range [0, 100], the `DataQualityBanner` SHALL be visible when `c < 90` and SHALL NOT be visible when `c ≥ 90`. The visibility SHALL be a pure function of the completeness value with no hysteresis or side effects.

**Validates: Requirements 11.9**

### Property 9: State Ranking Table Order

*For any* array of state data objects, the state ranking table SHALL display states in descending order of achievement rate (lakhpatiDidis / pldsIdentified). For any two adjacent rows i and j where i appears before j, `achievementRate[i] ≥ achievementRate[j]`. The sort SHALL be stable for equal achievement rates.

**Validates: Requirements 1.7, 9.4**

---

## Error Handling

### Division by Zero
All KPI calculations that involve division use `safeDivide()` from `filterUtils.ts`. This function returns `"N/A"` for zero or missing denominators, satisfying Requirements 16.7 and 16.8.

### Missing Data Fields
When `cumulativeLakhpatiDidis` is absent from a trend data point (e.g., older mock data), pages fall back to `lakhpatiDidis` value with a console warning. No runtime error is thrown.

### Filter Producing Empty Results
When `applyStateFilter` or `applyEnterpriseFilter` returns an empty array, pages render an empty-state message ("No data matches the current filters") instead of broken charts. Recharts handles empty data arrays gracefully by rendering an empty chart area.

### IndiaMap Click on Unknown State
If `onStateClick` receives a state name not present in `statesData`, `updateFilter` is called with the raw name. The filter context accepts any string value — the page will show filtered data with zero results and the empty-state message.

### Export Failures
`exportToCSV` wraps the download in a try/catch. On failure, a `sonner` toast displays an error message. PDF and Image exports are placeholder implementations that always show a "coming soon" toast.

### MSW Unavailable
The existing `enableMocking()` in `App.tsx` already handles MSW startup failures gracefully (catches errors, sets `mswReady = true` anyway). Pages that use `useSimulatedLoading` will still render with the hardcoded `mockData.ts` data.

---

## Testing Strategy

### Unit Tests

Unit tests cover specific examples and edge cases for pure utility functions:

- `formatIndianCurrency`: test values at boundaries (₹99,999 / ₹1,00,000 / ₹99,99,999 / ₹1,00,00,000)
- `safeDivide`: test with 0, null, undefined, negative denominators
- `computeFilterScaleFactor`: test with empty filters, single filter, combined filters
- `applyStateFilter`: test with known state name, unknown state name, undefined
- `applyPeriodFilter`: test with valid FY, valid quarter, undefined
- `getStatusColor`: test at exact threshold boundaries

### Property-Based Tests

Property-based testing is appropriate for this feature because the core logic consists of pure functions (formatters, calculators, filter transformers) with large input spaces where edge cases matter. The recommended library is **fast-check** (TypeScript-native, works with Vitest).

Install: `pnpm add -D fast-check`

Each property test runs a minimum of 100 iterations.

**Tag format:** `// Feature: lakhpati-didi-dashboard, Property {N}: {property_text}`

#### Property 1 Test — RAG Status Monotonicity
```typescript
// Feature: lakhpati-didi-dashboard, Property 1: RAG status monotonicity
fc.assert(fc.property(
  fc.float({ min: 0, max: 100 }),
  fc.tuple(fc.float({ min: 0, max: 50 }), fc.float({ min: 50, max: 100 })),
  (value, [medium, high]) => {
    const status = getStatusColor(value, { high, medium });
    if (value >= high) return status === 'success';
    if (value >= medium) return status === 'warning';
    return status === 'danger';
  }
));
```

#### Property 4 Test — Indian Currency Formatting
```typescript
// Feature: lakhpati-didi-dashboard, Property 4: Indian currency formatting invariants
fc.assert(fc.property(
  fc.integer({ min: 0, max: 1_000_000_000 }),
  (n) => {
    const result = formatIndianCurrency(n);
    if (n >= 10_000_000) return result.includes('crore') && result.startsWith('₹');
    if (n >= 100_000) return result.includes('lakh') && result.startsWith('₹');
    return result.startsWith('₹') && result.length > 1;
  }
));
```

#### Property 5 Test — Safe Division
```typescript
// Feature: lakhpati-didi-dashboard, Property 5: safe division never throws
fc.assert(fc.property(
  fc.float(),
  fc.oneof(fc.constant(0), fc.constant(null), fc.constant(undefined), fc.float()),
  (numerator, denominator) => {
    const result = safeDivide(numerator, denominator as any);
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
    if (!denominator) expect(result).toBe('N/A');
  }
));
```

#### Property 6 Test — Filter URL Round-Trip
```typescript
// Feature: lakhpati-didi-dashboard, Property 6: filter URL round-trip
const filterArb = fc.record({
  state: fc.option(fc.constantFrom('UP', 'Bihar', 'MP', 'Rajasthan')),
  period: fc.option(fc.constantFrom('fy2025-26', 'q4', 'q3')),
  enterprise: fc.option(fc.constantFrom('farm', 'non-farm', 'dairy')),
  income: fc.option(fc.constantFrom('below-50k', '50k-75k', '75k-1L')),
});
fc.assert(fc.property(filterArb, (filters) => {
  const params = encodeFiltersToParams(filters);
  const decoded = decodeParamsToFilters(params);
  expect(decoded).toEqual(filters);
}));
```

#### Property 7 Test — Filter Scale Factor Bounds
```typescript
// Feature: lakhpati-didi-dashboard, Property 7: filter scale factor bounds
fc.assert(fc.property(filterArb, (filters) => {
  const factor = computeFilterScaleFactor(filters);
  expect(factor).toBeGreaterThan(0);
  expect(factor).toBeLessThanOrEqual(1);
}));
```

#### Property 8 Test — Data Quality Banner Threshold
```typescript
// Feature: lakhpati-didi-dashboard, Property 8: data quality banner threshold
fc.assert(fc.property(
  fc.integer({ min: 0, max: 100 }),
  (completeness) => {
    const { container } = render(<DataQualityBanner completeness={completeness} />);
    const banner = container.querySelector('[data-testid="dq-banner"]');
    if (completeness < 90) expect(banner).toBeInTheDocument();
    else expect(banner).not.toBeInTheDocument();
  }
));
```

### Integration Tests

- Render `GeographicPerformance` with a mocked `FilterContext` and assert that clicking a state in `IndiaMap` updates the filter context state value.
- Render `DashboardLayout` with `dataCompleteness = 85` and assert the `DataQualityBanner` is visible.
- Render `TimeTrends` with `showPreviousFY = true` and assert two `<Line>` elements are present in the chart.
- Render any upgraded page and assert all `KPICard` instances are `PremiumKPICard` (no legacy `KPICard` imports).
