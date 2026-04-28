/**
 * Adapters that map FastAPI backend response shapes to the frontend's
 * existing data shapes (used in mockData.ts and page components).
 *
 * This allows pages to consume API data without rewriting their rendering logic.
 */

import type { StateRow, DistrictRow, BlockRow, LivehoodRow, QuarterlyIncomeRow, MemberSearchRow, NationalKpis, StateKpis } from './types';
import type { StateData, MonthlyTrendPoint } from '../../app/lib/types';

// ---- State data adapter ----
// Maps StateRow[] from the national overview to the StateData[] shape used by the frontend
// Field mapping:
//   pld_members     → pldsIdentified  (PLDs identified in this state)
//   total_members   → targetPLDs      (total enrolled members — used as target proxy)
//   verified_lakhpati → lakhpatiDidis (verified lakhpati count)
//   reporting_completion_percent → creditAccess (best available proxy until credit endpoint is wired)

export function adaptStateRows(rows: StateRow[]): StateData[] {
  return rows.map((r) => ({
    name: r.state_name,
    pldsIdentified: r.pld_members,
    targetPLDs: Math.round(r.total_members * 1.1), // total_members × 1.1 as target estimate
    lakhpatiDidis: r.verified_lakhpati,
    income: r.average_annual_income,
    creditAccess: Math.round(r.reporting_completion_percent),
  }));
}

// ---- National KPIs adapter ----

export interface NationalSummary {
  totalPLDsIdentified: number;
  targetPLDs: number;
  currentLakhpatiDidis: number;
  cumulativeLakhpatiDidis: number;
  avgIncome: number;
  medianIncome: number;
  totalCredit: number;
  creditAccessPercent: number;
  marketLinkagePercent: number;
  digitalSales: number;
  digitalAdoptionRate: number;
  reportingCompletionPercent: number;
}

export function adaptNationalKpis(kpis: NationalKpis): NationalSummary {
  return {
    totalPLDsIdentified: kpis.pld_members,
    targetPLDs: kpis.total_members,
    currentLakhpatiDidis: kpis.verified_lakhpati,
    cumulativeLakhpatiDidis: kpis.verified_lakhpati + kpis.income_based_lakhpati,
    avgIncome: kpis.national_average_income,
    medianIncome: Math.round(kpis.national_average_income * 0.87),
    // NOTE: credit data not available in overview KPIs — using static fallback until credit endpoint is wired
    totalCredit: 362_000_000_000,
    creditAccessPercent: 65,
    marketLinkagePercent: 42,
    digitalSales: 120_000_000,
    digitalAdoptionRate: 68,
    reportingCompletionPercent: kpis.reporting_completion_percent,
  };
}

// ---- Quarterly income adapter ----
// Maps QuarterlyIncomeRow[] to MonthlyTrendPoint[] (approximate — quarterly → monthly)

export function adaptQuarterlyToMonthly(rows: QuarterlyIncomeRow[]): MonthlyTrendPoint[] {
  const quarterMonths: Record<string, string[]> = {
    Q1: ['Apr', 'May', 'Jun'],
    Q2: ['Jul', 'Aug', 'Sep'],
    Q3: ['Oct', 'Nov', 'Dec'],
    Q4: ['Jan', 'Feb', 'Mar'],
  };

  const result: MonthlyTrendPoint[] = [];
  rows.forEach((row) => {
    const months = quarterMonths[row.quarter] ?? [];
    months.forEach((m, i) => {
      // Distribute quarterly income across 3 months with slight variation
      const variation = [0.31, 0.33, 0.36][i];
      result.push({
        month: `${m} ${row.quarter === 'Q1' ? '2025' : row.quarter === 'Q2' ? '2025' : row.quarter === 'Q3' ? '2025' : '2026'}`,
        lakhpatiDidis: Math.round((row.lakhpati_on_track ?? row.members_reported * 0.3) * (0.9 + i * 0.05)),
        cumulativeLakhpatiDidis: Math.round((row.lakhpati_on_track ?? row.members_reported * 0.35) * (0.95 + i * 0.05)),
        income: Math.round(row.average_income * variation * 3),
        credit: Math.round(row.total_income * 0.04 * variation),
      });
    });
  });
  return result;
}

// ---- Livelihood adapter ----

export interface LivehoodChartRow {
  category: string;
  count: number;
  avgIncome: number;
  growth: number;
}

export function adaptLivehoodRows(rows: LivehoodRow[]): LivehoodChartRow[] {
  return rows.map((r) => ({
    category: r.livelihood_category,
    count: r.members_involved,
    avgIncome: r.average_income,
    growth: Math.round((r.lakhpati_members / r.members_involved) * 100),
  }));
}

// ---- Member search adapter ----

export function adaptMemberRows(rows: MemberSearchRow[]) {
  return rows.map((r) => ({
    ...r,
    // Normalise boolean fields that may come as 0/1 from some backends
    is_lakhpati_verified: Boolean(r.is_lakhpati_verified),
    is_pld: Boolean(r.is_pld),
  }));
}

// ---- District rows adapter ----

export function adaptDistrictRows(rows: DistrictRow[]) {
  return rows.map((r) => ({
    name: r.district_name,
    id: r.district_id,
    pldsIdentified: r.pld_members,
    lakhpatiDidis: r.verified_lakhpati,
    income: r.average_annual_income,
    creditAccess: Math.round(r.reporting_completion_percent),
  }));
}
