/**
 * Property-based tests for filterUtils.ts
 * Uses fast-check to verify correctness properties across large input spaces.
 */
import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import {
  safeDivide,
  computeFilterScaleFactor,
  applyStateFilter,
  applyEnterpriseFilter,
  applyPeriodFilter,
} from '../filterUtils';
import type { FilterState } from '../../../lib/context/FilterContext';
import { monthlyTrend } from '../mockData';

// ---------------------------------------------------------------------------
// Property 5: Safe Division Never Throws
// ---------------------------------------------------------------------------
describe('safeDivide', () => {
  // Feature: lakhpati-didi-dashboard, Property 5: safe division never throws
  it('always returns a non-empty string for any inputs', () => {
    fc.assert(
      fc.property(
        fc.float({ noNaN: true }),
        fc.oneof(
          fc.constant(0),
          fc.constant(null),
          fc.constant(undefined),
          fc.float({ noNaN: true })
        ),
        (numerator, denominator) => {
          const result = safeDivide(numerator, denominator as number | null | undefined);
          expect(typeof result).toBe('string');
          expect(result.length).toBeGreaterThan(0);
          expect(result).not.toBe('NaN');
          expect(result).not.toBe('Infinity');
          expect(result).not.toBe('-Infinity');
        }
      ),
      { numRuns: 200 }
    );
  });

  it('returns "N/A" when denominator is 0, null, or undefined', () => {
    fc.assert(
      fc.property(fc.float({ noNaN: true }), (numerator) => {
        expect(safeDivide(numerator, 0)).toBe('N/A');
        expect(safeDivide(numerator, null)).toBe('N/A');
        expect(safeDivide(numerator, undefined)).toBe('N/A');
      }),
      { numRuns: 100 }
    );
  });

  it('applies the format function when denominator is valid', () => {
    const result = safeDivide(1, 4, (v) => `${(v * 100).toFixed(1)}%`);
    expect(result).toBe('25.0%');
  });
});

// ---------------------------------------------------------------------------
// Property 7: Filter Scale Factor Bounds
// ---------------------------------------------------------------------------
describe('computeFilterScaleFactor', () => {
  const filterArb = fc.record({
    state: fc.option(fc.constantFrom('Uttar Pradesh', 'Bihar', 'Tamil Nadu', 'Gujarat', 'Odisha', 'unknown-state')),
    period: fc.option(fc.constantFrom('q1', 'q2', 'q3', 'q4', 'fy2025-26', undefined)),
    quarter: fc.option(fc.constantFrom('q1', 'q2', 'q3', 'q4', undefined)),
    enterprise: fc.option(fc.constantFrom('farm', 'dairy', 'handicrafts')),
    income: fc.option(fc.constantFrom('below-50k', '50k-75k')),
  }) as fc.Arbitrary<FilterState>;

  // Feature: lakhpati-didi-dashboard, Property 7: filter scale factor bounds
  it('always returns a value in range (0, 1]', () => {
    fc.assert(
      fc.property(filterArb, (filters) => {
        const factor = computeFilterScaleFactor(filters);
        expect(factor).toBeGreaterThan(0);
        expect(factor).toBeLessThanOrEqual(1);
        expect(isFinite(factor)).toBe(true);
        expect(isNaN(factor)).toBe(false);
      }),
      { numRuns: 200 }
    );
  });

  it('returns exactly 1.0 with no active filters', () => {
    expect(computeFilterScaleFactor({})).toBe(1.0);
  });

  it('returns less than 1.0 when a state filter is active', () => {
    const factor = computeFilterScaleFactor({ state: 'Bihar' });
    expect(factor).toBeLessThan(1.0);
    expect(factor).toBeGreaterThan(0);
  });

  it('returns 0.25 × state factor when both state and quarter filters are active', () => {
    const stateOnly = computeFilterScaleFactor({ state: 'Bihar' });
    const stateAndQuarter = computeFilterScaleFactor({ state: 'Bihar', period: 'q1' });
    expect(stateAndQuarter).toBeCloseTo(stateOnly * 0.25, 5);
  });
});

// ---------------------------------------------------------------------------
// applyStateFilter
// ---------------------------------------------------------------------------
describe('applyStateFilter', () => {
  const data = [
    { name: 'Uttar Pradesh', value: 1 },
    { name: 'Bihar', value: 2 },
    { name: 'Tamil Nadu', value: 3 },
  ];

  it('returns full array when stateName is undefined', () => {
    expect(applyStateFilter(data, undefined)).toHaveLength(3);
  });

  it('returns only matching items', () => {
    const result = applyStateFilter(data, 'Bihar');
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Bihar');
  });

  it('returns empty array for unknown state', () => {
    expect(applyStateFilter(data, 'Unknown State')).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// applyEnterpriseFilter
// ---------------------------------------------------------------------------
describe('applyEnterpriseFilter', () => {
  const data = [
    { category: 'Dairy' },
    { category: 'Poultry' },
    { category: 'Food Processing' },
  ];

  it('returns full array when enterprise is undefined', () => {
    expect(applyEnterpriseFilter(data, undefined)).toHaveLength(3);
  });

  it('is case-insensitive', () => {
    expect(applyEnterpriseFilter(data, 'dairy')).toHaveLength(1);
    expect(applyEnterpriseFilter(data, 'DAIRY')).toHaveLength(1);
  });

  it('returns empty array for unknown category', () => {
    expect(applyEnterpriseFilter(data, 'Handicrafts')).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// applyPeriodFilter
// ---------------------------------------------------------------------------
describe('applyPeriodFilter', () => {
  it('returns full array when period is undefined', () => {
    expect(applyPeriodFilter(monthlyTrend, undefined)).toHaveLength(monthlyTrend.length);
  });

  it('returns full array for FY period string', () => {
    expect(applyPeriodFilter(monthlyTrend, 'fy2025-26')).toHaveLength(monthlyTrend.length);
  });

  it('returns 3 months for Q1 (Apr-Jun)', () => {
    const result = applyPeriodFilter(monthlyTrend, 'q1');
    expect(result).toHaveLength(3);
    result.forEach((p) => expect(p.month).toMatch(/^(Apr|May|Jun)/));
  });

  it('returns 3 months for Q3 (Oct-Dec)', () => {
    const result = applyPeriodFilter(monthlyTrend, 'q3');
    expect(result).toHaveLength(3);
    result.forEach((p) => expect(p.month).toMatch(/^(Oct|Nov|Dec)/));
  });
});

// ---------------------------------------------------------------------------
// Property 6: Filter URL Round-Trip
// ---------------------------------------------------------------------------
import { encodeFiltersToParams, decodeParamsToFilters } from '../../../lib/hooks/useUrlFilters';

describe('filter URL round-trip', () => {
  // Feature: lakhpati-didi-dashboard, Property 6: filter URL round-trip
  const filterKeys: Array<keyof FilterState> = [
    'state', 'district', 'block', 'fy', 'quarter',
    'period', 'enterprise', 'income', 'startDate', 'endDate',
  ];

  // Arbitrary that generates a FilterState with non-empty string values
  const nonEmptyStr = fc.string({ minLength: 1, maxLength: 30 }).filter(s => s.trim().length > 0 && !s.includes('&') && !s.includes('=') && !s.includes('#'));

  const filterStateArb = fc.record(
    Object.fromEntries(filterKeys.map((k) => [k, fc.option(nonEmptyStr, { nil: undefined })])) as Record<keyof FilterState, fc.Arbitrary<string | undefined>>
  ) as fc.Arbitrary<FilterState>;

  it('encodes and decodes back to the same FilterState', () => {
    fc.assert(
      fc.property(filterStateArb, (filters) => {
        // Strip undefined keys to match what decode produces
        const expected: FilterState = {};
        filterKeys.forEach((k) => {
          if (filters[k]) expected[k] = filters[k];
        });

        const encoded = encodeFiltersToParams(expected);
        const decoded = decodeParamsToFilters(encoded);

        expect(decoded).toEqual(expected);
      }),
      { numRuns: 200 }
    );
  });

  it('round-trips an empty FilterState to an empty object', () => {
    expect(decodeParamsToFilters(encodeFiltersToParams({}))).toEqual({});
  });

  it('round-trips a fully populated FilterState', () => {
    const full: FilterState = {
      state: 'Uttar Pradesh',
      district: 'Lucknow',
      block: 'Sarojini Nagar',
      fy: '2025-2026',
      quarter: 'Q2',
      period: 'q2',
      enterprise: 'Dairy',
      income: '50k-75k',
      startDate: '2025-07-01',
      endDate: '2025-09-30',
    };
    expect(decodeParamsToFilters(encodeFiltersToParams(full))).toEqual(full);
  });
});
