/**
 * Shared TypeScript interfaces for the Lakhpati Didi Dashboard.
 * Import from this file to ensure consistent data shapes across pages.
 */

/** A single month's program metrics for trend charts */
export interface MonthlyTrendPoint {
  month: string;
  /** Women currently earning ₹1,00,000+ annually */
  lakhpatiDidis: number;
  /** Women who have EVER crossed ₹1,00,000 (monotonically increasing) */
  cumulativeLakhpatiDidis: number;
  /** Average annual income (₹) */
  income: number;
  /** Total credit mobilized (₹) */
  credit: number;
}

/** State-level program performance data */
export interface StateData {
  name: string;
  pldsIdentified: number;
  targetPLDs: number;
  lakhpatiDidis: number;
  /** Average annual income (₹) */
  income: number;
  /** % of households with loan access */
  creditAccess: number;
}

/**
 * Structured tooltip content for KPI cards.
 * Satisfies Requirements 14.6 and 16.4 — formula, source, and last-updated
 * must be visible for every KPI.
 */
export interface KPITooltipContent {
  /** Human-readable formula, e.g. "PLDs Identified / Target PLDs" */
  formula: string;
  /** Source system name, e.g. "LokOS App" */
  source: string;
  /** ISO date string or human-readable date */
  lastUpdated: string;
  /** Optional additional description */
  description?: string;
}
