/**
 * Pure filter utility functions for the Lakhpati Didi Dashboard.
 *
 * All functions are side-effect-free and deterministic — suitable for
 * property-based testing. No API calls, no state mutations.
 *
 * Property 5: safeDivide never throws
 * Property 6: filter URL round-trip (see useUrlFilters.ts)
 * Property 7: computeFilterScaleFactor always returns (0, 1]
 */

import type { FilterState } from '../../lib/context/FilterContext';
import type { MonthlyTrendPoint } from './types';
import { statesData, TOTAL_PLDS_IDENTIFIED } from './mockData';

// ---------------------------------------------------------------------------
// applyStateFilter
// ---------------------------------------------------------------------------

/**
 * Filter an array to items matching the given state name.
 * Checks `item.name` and `item.state` fields.
 * Returns the full array when stateName is undefined.
 */
export function applyStateFilter<T extends { name?: string; state?: string }>(
  data: T[],
  stateName: string | undefined
): T[] {
  if (!stateName) return data;
  return data.filter(
    (item) =>
      item.name === stateName || item.state === stateName
  );
}

// ---------------------------------------------------------------------------
// applyEnterpriseFilter
// ---------------------------------------------------------------------------

/**
 * Filter an array to items matching the given enterprise category.
 * Checks `item.category` field (case-insensitive).
 * Returns the full array when enterprise is undefined.
 */
export function applyEnterpriseFilter<T extends { category?: string }>(
  data: T[],
  enterprise: string | undefined
): T[] {
  if (!enterprise) return data;
  const lower = enterprise.toLowerCase();
  return data.filter((item) => item.category?.toLowerCase() === lower);
}

// ---------------------------------------------------------------------------
// applyPeriodFilter
// ---------------------------------------------------------------------------

/** Map quarter codes to the month substrings they cover (Indian FY) */
const QUARTER_MONTHS: Record<string, string[]> = {
  q1: ['Apr', 'May', 'Jun'],
  q2: ['Jul', 'Aug', 'Sep'],
  q3: ['Oct', 'Nov', 'Dec'],
  q4: ['Jan', 'Feb', 'Mar'],
};

/**
 * Slice a monthly trend array to the months relevant for the given period.
 * - `undefined` or FY string (e.g. "fy2025-26") → return full array
 * - Quarter string (e.g. "q1", "q2", "q3", "q4") → return matching months
 */
export function applyPeriodFilter(
  trend: MonthlyTrendPoint[],
  period: string | undefined
): MonthlyTrendPoint[] {
  if (!period) return trend;
  const months = QUARTER_MONTHS[period.toLowerCase()];
  if (!months) return trend; // FY or unknown period — return all
  return trend.filter((point) =>
    months.some((m) => point.month.startsWith(m))
  );
}

// ---------------------------------------------------------------------------
// safeDivide
// ---------------------------------------------------------------------------

/**
 * Safe division that never throws and never returns NaN or Infinity.
 *
 * Returns "N/A" when denominator is 0, null, or undefined.
 * Optionally formats the result with a provided formatter function.
 *
 * Property 5: for any numerator and any denominator, returns a non-empty string.
 */
export function safeDivide(
  numerator: number,
  denominator: number | undefined | null,
  format?: (value: number) => string
): string {
  if (denominator === 0 || denominator === null || denominator === undefined) {
    return 'N/A';
  }
  const result = numerator / denominator;
  if (!isFinite(result) || isNaN(result)) return 'N/A';
  return format ? format(result) : String(result);
}

// ---------------------------------------------------------------------------
// computeFilterScaleFactor
// ---------------------------------------------------------------------------

/**
 * Compute a scale factor (0, 1] for aggregate KPI values based on active filters.
 *
 * - No filters → 1.0 (national view, no scaling)
 * - State filter → state's share of national PLDs
 * - Quarter filter → 0.25 (one quarter of annual data)
 * - Both → product of the two factors
 *
 * Property 7: result is always in range (0, 1].
 */
export function computeFilterScaleFactor(filters: FilterState): number {
  let factor = 1.0;

  // State scale: use the state's share of total national PLDs
  if (filters.state) {
    const stateRecord = statesData.find((s) => s.name === filters.state);
    if (stateRecord && TOTAL_PLDS_IDENTIFIED > 0) {
      factor *= stateRecord.pldsIdentified / TOTAL_PLDS_IDENTIFIED;
    } else {
      // Unknown state — show minimal data rather than zero
      factor *= 0.05;
    }
  }

  // Period scale: single quarter = 25% of annual
  const period = filters.period ?? filters.quarter;
  if (period && QUARTER_MONTHS[period.toLowerCase()]) {
    factor *= 0.25;
  }

  // Clamp to (0, 1] — never return 0 or negative
  return Math.max(0.001, Math.min(1.0, factor));
}
