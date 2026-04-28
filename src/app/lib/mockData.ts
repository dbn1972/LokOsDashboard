import type { MonthlyTrendPoint, StateData } from './types';

export const statesData: StateData[] = [
  { name: 'Uttar Pradesh', pldsIdentified: 450000, targetPLDs: 500000, lakhpatiDidis: 125000, income: 85000, creditAccess: 68 },
  { name: 'Bihar', pldsIdentified: 380000, targetPLDs: 450000, lakhpatiDidis: 95000, income: 78000, creditAccess: 62 },
  { name: 'Madhya Pradesh', pldsIdentified: 320000, targetPLDs: 350000, lakhpatiDidis: 88000, income: 82000, creditAccess: 71 },
  { name: 'Rajasthan', pldsIdentified: 280000, targetPLDs: 300000, lakhpatiDidis: 78000, income: 86000, creditAccess: 74 },
  { name: 'West Bengal', pldsIdentified: 350000, targetPLDs: 400000, lakhpatiDidis: 92000, income: 79000, creditAccess: 65 },
  { name: 'Maharashtra', pldsIdentified: 310000, targetPLDs: 320000, lakhpatiDidis: 98000, income: 95000, creditAccess: 78 },
  { name: 'Tamil Nadu', pldsIdentified: 240000, targetPLDs: 250000, lakhpatiDidis: 82000, income: 105000, creditAccess: 82 },
  { name: 'Karnataka', pldsIdentified: 220000, targetPLDs: 230000, lakhpatiDidis: 75000, income: 98000, creditAccess: 80 },
  { name: 'Gujarat', pldsIdentified: 190000, targetPLDs: 200000, lakhpatiDidis: 68000, income: 102000, creditAccess: 85 },
  { name: 'Odisha', pldsIdentified: 260000, targetPLDs: 300000, lakhpatiDidis: 65000, income: 72000, creditAccess: 58 },
];

/**
 * FY 2025-26 monthly trend data.
 * cumulativeLakhpatiDidis >= lakhpatiDidis always (Property 2).
 */
export const monthlyTrend: MonthlyTrendPoint[] = [
  { month: 'Apr 2025', lakhpatiDidis: 520000, cumulativeLakhpatiDidis: 580000, income: 75000, credit: 180000000000 },
  { month: 'May 2025', lakhpatiDidis: 545000, cumulativeLakhpatiDidis: 612000, income: 76500, credit: 195000000000 },
  { month: 'Jun 2025', lakhpatiDidis: 578000, cumulativeLakhpatiDidis: 648000, income: 78000, credit: 210000000000 },
  { month: 'Jul 2025', lakhpatiDidis: 612000, cumulativeLakhpatiDidis: 688000, income: 80000, credit: 225000000000 },
  { month: 'Aug 2025', lakhpatiDidis: 648000, cumulativeLakhpatiDidis: 730000, income: 82000, credit: 242000000000 },
  { month: 'Sep 2025', lakhpatiDidis: 685000, cumulativeLakhpatiDidis: 775000, income: 83500, credit: 258000000000 },
  { month: 'Oct 2025', lakhpatiDidis: 724000, cumulativeLakhpatiDidis: 822000, income: 85000, credit: 275000000000 },
  { month: 'Nov 2025', lakhpatiDidis: 765000, cumulativeLakhpatiDidis: 872000, income: 87000, credit: 292000000000 },
  { month: 'Dec 2025', lakhpatiDidis: 808000, cumulativeLakhpatiDidis: 925000, income: 88500, credit: 310000000000 },
  { month: 'Jan 2026', lakhpatiDidis: 852000, cumulativeLakhpatiDidis: 980000, income: 90000, credit: 328000000000 },
  { month: 'Feb 2026', lakhpatiDidis: 898000, cumulativeLakhpatiDidis: 1115000, income: 92000, credit: 345000000000 },
  { month: 'Mar 2026', lakhpatiDidis: 945000, cumulativeLakhpatiDidis: 1250000, income: 94000, credit: 362000000000 },
];

/**
 * FY 2024-25 monthly trend data — used for year-over-year comparison.
 */
export const previousFYTrend: MonthlyTrendPoint[] = [
  { month: 'Apr 2024', lakhpatiDidis: 380000, cumulativeLakhpatiDidis: 420000, income: 68000, credit: 140000000000 },
  { month: 'May 2024', lakhpatiDidis: 398000, cumulativeLakhpatiDidis: 440000, income: 69000, credit: 152000000000 },
  { month: 'Jun 2024', lakhpatiDidis: 415000, cumulativeLakhpatiDidis: 458000, income: 70000, credit: 162000000000 },
  { month: 'Jul 2024', lakhpatiDidis: 432000, cumulativeLakhpatiDidis: 476000, income: 71000, credit: 172000000000 },
  { month: 'Aug 2024', lakhpatiDidis: 450000, cumulativeLakhpatiDidis: 495000, income: 72000, credit: 182000000000 },
  { month: 'Sep 2024', lakhpatiDidis: 468000, cumulativeLakhpatiDidis: 514000, income: 73000, credit: 192000000000 },
  { month: 'Oct 2024', lakhpatiDidis: 486000, cumulativeLakhpatiDidis: 534000, income: 74000, credit: 202000000000 },
  { month: 'Nov 2024', lakhpatiDidis: 495000, cumulativeLakhpatiDidis: 544000, income: 74500, credit: 210000000000 },
  { month: 'Dec 2024', lakhpatiDidis: 504000, cumulativeLakhpatiDidis: 554000, income: 75000, credit: 218000000000 },
  { month: 'Jan 2025', lakhpatiDidis: 510000, cumulativeLakhpatiDidis: 560000, income: 75500, credit: 225000000000 },
  { month: 'Feb 2025', lakhpatiDidis: 515000, cumulativeLakhpatiDidis: 568000, income: 76000, credit: 232000000000 },
  { month: 'Mar 2025', lakhpatiDidis: 520000, cumulativeLakhpatiDidis: 580000, income: 76500, credit: 240000000000 },
];

export const incomeBands = [
  { band: 'Below ₹50,000', count: 1200000, percentage: 28 },
  { band: '₹50,000-₹75,000', count: 1450000, percentage: 34 },
  { band: '₹75,000-₹1,00,000', count: 680000, percentage: 16 },
  { band: '₹1,00,000-₹1,50,000', count: 720000, percentage: 17 },
  { band: '₹1,50,000+', count: 225000, percentage: 5 },
];

export const enterpriseData = [
  { category: 'Dairy', count: 850000, avgIncome: 115000, growth: 18 },
  { category: 'Poultry', count: 420000, avgIncome: 98000, growth: 22 },
  { category: 'Agriculture', count: 1250000, avgIncome: 72000, growth: 12 },
  { category: 'Handicrafts', count: 380000, avgIncome: 95000, growth: 15 },
  { category: 'Food Processing', count: 290000, avgIncome: 125000, growth: 28 },
  { category: 'Livestock', count: 520000, avgIncome: 88000, growth: 14 },
  { category: 'Retail', count: 180000, avgIncome: 105000, growth: 19 },
  { category: 'Fisheries', count: 150000, avgIncome: 92000, growth: 16 },
];

export const funnelData = [
  { stage: 'Target PLDs', value: 3500000, percentage: 100 },
  { stage: 'Identified PLDs', value: 3200000, percentage: 91 },
  { stage: 'Active Participants', value: 2850000, percentage: 81 },
  { stage: 'Income Growing', value: 1680000, percentage: 48 },
  { stage: 'Current Lakhpati Didis', value: 945000, percentage: 27 },
];

export const creditFunnel = [
  { stage: 'Eligible', value: 3200000, percentage: 100 },
  { stage: 'Applied', value: 2560000, percentage: 80 },
  { stage: 'Approved', value: 2240000, percentage: 70 },
  { stage: 'Disbursed', value: 2080000, percentage: 65 },
  { stage: 'Utilized', value: 1856000, percentage: 58 },
];

export const marketLinkageData = [
  { month: 'Apr', sales: 45000000, orders: 12500 },
  { month: 'May', sales: 52000000, orders: 14200 },
  { month: 'Jun', sales: 58000000, orders: 15800 },
  { month: 'Jul', sales: 65000000, orders: 17500 },
  { month: 'Aug', sales: 71000000, orders: 19200 },
  { month: 'Sep', sales: 78000000, orders: 21000 },
  { month: 'Oct', sales: 85000000, orders: 22800 },
  { month: 'Nov', sales: 92000000, orders: 24500 },
  { month: 'Dec', sales: 98000000, orders: 26200 },
  { month: 'Jan', sales: 105000000, orders: 28000 },
  { month: 'Feb', sales: 112000000, orders: 29800 },
  { month: 'Mar', sales: 120000000, orders: 31500 },
];

/** Total national PLDs identified — used as denominator for state scale factors */
export const TOTAL_PLDS_IDENTIFIED = statesData.reduce((sum, s) => sum + s.pldsIdentified, 0);
