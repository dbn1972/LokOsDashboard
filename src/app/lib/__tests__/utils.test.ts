/**
 * Property-based tests for src/app/lib/utils.ts
 */
import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { formatIndianCurrency, getStatusColor } from '../utils';

// ---------------------------------------------------------------------------
// Property 4: Indian Currency Formatting Invariants
// ---------------------------------------------------------------------------
describe('formatIndianCurrency', () => {
  // Feature: lakhpati-didi-dashboard, Property 4: Indian currency formatting invariants
  it('always starts with ₹ and is non-empty for any non-negative integer', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 1_000_000_000 }),
        (n) => {
          const result = formatIndianCurrency(n);
          expect(typeof result).toBe('string');
          expect(result.length).toBeGreaterThan(0);
          expect(result.startsWith('₹')).toBe(true);
        }
      ),
      { numRuns: 500 }
    );
  });

  it('contains "crore" for values >= 1,00,00,000', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 10_000_000, max: 1_000_000_000 }),
        (n) => {
          expect(formatIndianCurrency(n)).toContain('crore');
        }
      ),
      { numRuns: 200 }
    );
  });

  it('contains "lakh" for values in [1,00,000, 99,99,999]', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 100_000, max: 9_999_999 }),
        (n) => {
          expect(formatIndianCurrency(n)).toContain('lakh');
        }
      ),
      { numRuns: 200 }
    );
  });

  it('does not contain "lakh" or "crore" for values below 1 lakh', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 99_999 }),
        (n) => {
          const result = formatIndianCurrency(n);
          expect(result).not.toContain('lakh');
          expect(result).not.toContain('crore');
        }
      ),
      { numRuns: 200 }
    );
  });

  // Boundary checks
  it('formats ₹1,00,000 as lakh', () => {
    expect(formatIndianCurrency(100000)).toContain('lakh');
  });

  it('formats ₹1,00,00,000 as crore', () => {
    expect(formatIndianCurrency(10000000)).toContain('crore');
  });
});

// ---------------------------------------------------------------------------
// Property 1: RAG Status Monotonicity
// ---------------------------------------------------------------------------
describe('getStatusColor', () => {
  // Feature: lakhpati-didi-dashboard, Property 1: RAG status monotonicity
  it('returns success/warning/danger monotonically based on thresholds', () => {
    fc.assert(
      fc.property(
        fc.float({ min: 0, max: 100, noNaN: true }),
        fc.tuple(
          fc.float({ min: 0, max: 49, noNaN: true }),
          fc.float({ min: 50, max: 100, noNaN: true })
        ),
        (value, [medium, high]) => {
          const status = getStatusColor(value, { high, medium });
          expect(['success', 'warning', 'danger']).toContain(status);

          if (value >= high) expect(status).toBe('success');
          else if (value >= medium) expect(status).toBe('warning');
          else expect(status).toBe('danger');
        }
      ),
      { numRuns: 500 }
    );
  });

  it('never returns an invalid status string', () => {
    fc.assert(
      fc.property(
        fc.float({ min: 0, max: 100, noNaN: true }),
        fc.float({ min: 0, max: 50, noNaN: true }),
        fc.float({ min: 50, max: 100, noNaN: true }),
        (value, medium, high) => {
          const status = getStatusColor(value, { high, medium });
          expect(status).toBeDefined();
          expect(typeof status).toBe('string');
          expect(['success', 'warning', 'danger']).toContain(status);
        }
      ),
      { numRuns: 300 }
    );
  });
});
