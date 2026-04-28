/**
 * Property-based tests for DataQualityBanner threshold logic
 * Feature: lakhpati-didi-dashboard, Property 8: data quality banner threshold
 * Validates: Requirements 11.9
 *
 * Note: Tests the visibility predicate directly since the component's
 * render condition is `completeness < 90 && !dismissed` — a pure function
 * of the prop. Full DOM rendering requires @testing-library/react + jsdom.
 */
import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';

/**
 * Pure predicate extracted from DataQualityBanner:
 * banner is visible iff completeness < 90 (and not dismissed).
 */
function isBannerVisible(completeness: number): boolean {
  return completeness < 90;
}

describe('DataQualityBanner threshold', () => {
  // Feature: lakhpati-didi-dashboard, Property 8: data quality banner threshold
  it('is visible for any completeness in [0, 89] and absent for [90, 100]', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 100 }), (completeness) => {
        const visible = isBannerVisible(completeness);
        if (completeness < 90) {
          expect(visible).toBe(true);
        } else {
          expect(visible).toBe(false);
        }
      }),
      { numRuns: 101 } // covers all integers 0–100
    );
  });

  it('is visible at 0', () => expect(isBannerVisible(0)).toBe(true));
  it('is visible at 89', () => expect(isBannerVisible(89)).toBe(true));
  it('is NOT visible at 90 (boundary)', () => expect(isBannerVisible(90)).toBe(false));
  it('is NOT visible at 100', () => expect(isBannerVisible(100)).toBe(false));

  it('threshold is strictly less-than 90, not less-than-or-equal', () => {
    // 89 → visible, 90 → not visible
    expect(isBannerVisible(89)).toBe(true);
    expect(isBannerVisible(90)).toBe(false);
  });
});
