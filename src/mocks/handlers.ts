import { http, HttpResponse } from 'msw';

// Import all mock data
import nationalSummary from '../../mock-api-data/national-summary.json';
import monthlyTrends from '../../mock-api-data/monthly-trends.json';
import quarterlyTrends from '../../mock-api-data/quarterly-trends.json';
import states from '../../mock-api-data/states.json';
import funnel from '../../mock-api-data/funnel.json';
import incomeBands from '../../mock-api-data/income-bands.json';
import incomeSources from '../../mock-api-data/income-sources.json';
import enterprises from '../../mock-api-data/enterprises.json';
import creditSummary from '../../mock-api-data/credit-summary.json';
import creditFunnel from '../../mock-api-data/credit-funnel.json';
import districtRisk from '../../mock-api-data/district-risk.json';
import marketLinkage from '../../mock-api-data/market-linkage.json';
import digitalFunnel from '../../mock-api-data/digital-funnel.json';
import demographics from '../../mock-api-data/demographics.json';
import aiInsights from '../../mock-api-data/ai-insights.json';
import districtClassifications from '../../mock-api-data/district-classifications.json';
import dataQuality from '../../mock-api-data/data-quality.json';
import geographicPerformance from '../../mock-api-data/geographic-performance.json';
import achievementCohort from '../../mock-api-data/achievement-cohort.json';
import seasonalPerformance from '../../mock-api-data/seasonal-performance.json';

const API_BASE_URL = 'https://api.lakhpatididi.gov.in/v1';
const LOCAL_API_URL = 'http://localhost:8000';

// Demo users for local auth fallback
const DEMO_USERS: Record<string, { password: string; name: string; role: string }> = {
  'admin@nrlm.gov.in': { password: 'demo1234', name: 'National Admin', role: 'national' },
  'state@nrlm.gov.in': { password: 'demo1234', name: 'State Officer', role: 'state' },
};

function makeMockToken(email: string) {
  return 'mock-jwt-' + btoa(JSON.stringify({ sub: '1', email, exp: Date.now() / 1000 + 28800 }));
}

export const handlers = [
  // ---------------------------------------------------------------------------
  // Auth — handle both MSW base URL and localhost:8000 (for local dev)
  // ---------------------------------------------------------------------------
  http.post(`${API_BASE_URL}/auth/login`, async ({ request }) => {
    const body: any = await request.json();
    await new Promise(resolve => setTimeout(resolve, 400));
    const user = DEMO_USERS[body.email];
    if (!user || user.password !== body.password) {
      return HttpResponse.json({ detail: 'Invalid email or password.' }, { status: 401 });
    }
    return HttpResponse.json({
      status: 'success',
      data: {
        token: makeMockToken(body.email),
        user: { id: '1', name: user.name, email: body.email, role: user.role },
      },
    });
  }),

  http.post(`${LOCAL_API_URL}/api/v1/auth/login`, async ({ request }) => {
    const body: any = await request.json();
    await new Promise(resolve => setTimeout(resolve, 400));
    const user = DEMO_USERS[body.email];
    if (!user || user.password !== body.password) {
      return HttpResponse.json({ detail: 'Invalid email or password.' }, { status: 401 });
    }
    return HttpResponse.json({
      status: 'success',
      data: {
        token: makeMockToken(body.email),
        user: { id: '1', name: user.name, email: body.email, role: user.role },
      },
    });
  }),

  http.post(`${API_BASE_URL}/auth/refresh`, async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return HttpResponse.json({
      status: 'success',
      data: { token: 'mock-jwt-token-refreshed-' + Date.now() },
    });
  }),

  http.post(`${LOCAL_API_URL}/api/v1/auth/logout`, async () => {
    return HttpResponse.json({ status: 'success', data: { message: 'Logged out' } });
  }),

  http.post(`${API_BASE_URL}/auth/logout`, async () => {
    await new Promise(resolve => setTimeout(resolve, 200));

    return HttpResponse.json({
      status: 'success',
      data: {
        message: 'Logged out successfully'
      }
    });
  }),

  // Dashboard endpoints
  http.get(`${API_BASE_URL}/dashboard/national-summary`, async () => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return HttpResponse.json(nationalSummary);
  }),

  http.get(`${API_BASE_URL}/dashboard/monthly-trends`, async () => {
    await new Promise(resolve => setTimeout(resolve, 600));
    return HttpResponse.json(monthlyTrends);
  }),

  http.get(`${API_BASE_URL}/dashboard/quarterly-trends`, async () => {
    await new Promise(resolve => setTimeout(resolve, 550));
    return HttpResponse.json(quarterlyTrends);
  }),

  http.get(`${API_BASE_URL}/dashboard/states`, async () => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return HttpResponse.json(states);
  }),

  http.get(`${API_BASE_URL}/dashboard/funnel`, async () => {
    await new Promise(resolve => setTimeout(resolve, 450));
    return HttpResponse.json(funnel);
  }),

  http.get(`${API_BASE_URL}/dashboard/income-bands`, async () => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return HttpResponse.json(incomeBands);
  }),

  http.get(`${API_BASE_URL}/dashboard/income-sources`, async () => {
    await new Promise(resolve => setTimeout(resolve, 480));
    return HttpResponse.json(incomeSources);
  }),

  http.get(`${API_BASE_URL}/dashboard/enterprises`, async () => {
    await new Promise(resolve => setTimeout(resolve, 520));
    return HttpResponse.json(enterprises);
  }),

  http.get(`${API_BASE_URL}/dashboard/credit-summary`, async () => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return HttpResponse.json(creditSummary);
  }),

  http.get(`${API_BASE_URL}/dashboard/credit-funnel`, async () => {
    await new Promise(resolve => setTimeout(resolve, 490));
    return HttpResponse.json(creditFunnel);
  }),

  http.get(`${API_BASE_URL}/dashboard/district-risk`, async () => {
    await new Promise(resolve => setTimeout(resolve, 510));
    return HttpResponse.json(districtRisk);
  }),

  http.get(`${API_BASE_URL}/dashboard/market-linkage`, async () => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return HttpResponse.json(marketLinkage);
  }),

  http.get(`${API_BASE_URL}/dashboard/digital-funnel`, async () => {
    await new Promise(resolve => setTimeout(resolve, 480));
    return HttpResponse.json(digitalFunnel);
  }),

  http.get(`${API_BASE_URL}/dashboard/demographics`, async () => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return HttpResponse.json(demographics);
  }),

  http.get(`${API_BASE_URL}/dashboard/ai-insights`, async () => {
    await new Promise(resolve => setTimeout(resolve, 600));
    return HttpResponse.json(aiInsights);
  }),

  http.get(`${API_BASE_URL}/dashboard/district-classifications`, async () => {
    await new Promise(resolve => setTimeout(resolve, 530));
    return HttpResponse.json(districtClassifications);
  }),

  http.get(`${API_BASE_URL}/dashboard/data-quality`, async () => {
    await new Promise(resolve => setTimeout(resolve, 400));
    return HttpResponse.json(dataQuality);
  }),

  http.get(`${API_BASE_URL}/dashboard/geographic-performance`, async () => {
    await new Promise(resolve => setTimeout(resolve, 550));
    return HttpResponse.json(geographicPerformance);
  }),

  http.get(`${API_BASE_URL}/dashboard/achievement-cohort`, async () => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return HttpResponse.json(achievementCohort);
  }),

  http.get(`${API_BASE_URL}/dashboard/seasonal-performance`, async () => {
    await new Promise(resolve => setTimeout(resolve, 490));
    return HttpResponse.json(seasonalPerformance);
  }),

  // Error simulation endpoint (for testing)
  http.get(`${API_BASE_URL}/dashboard/test-error`, () => {
    return new HttpResponse(null, { status: 500 });
  }),

  http.get(`${API_BASE_URL}/dashboard/test-network-error`, () => {
    return HttpResponse.error();
  }),

  // ---------------------------------------------------------------------------
  // FastAPI backend passthrough — let these go directly to localhost:8000
  // MSW intercepts them and re-serves from mock data so the app works
  // even without the backend running.
  // ---------------------------------------------------------------------------
  http.get(`${LOCAL_API_URL}/api/v1/health`, async () => {
    return HttpResponse.json({
      status: 'ok', service: 'lakhpati-dashboard-api',
      app_env: 'dev', data_mode: 'dummy',
      timestamp: new Date().toISOString(),
    });
  }),

  http.get(`${LOCAL_API_URL}/api/v1/lakhpati/overview`, async ({ request }) => {
    const url = new URL(request.url);
    const level = url.searchParams.get('level') ?? 'national';
    await new Promise(r => setTimeout(r, 400));
    return HttpResponse.json({
      meta: { dashboard: 'lakhpati_dashboard', report_name: `${level.toUpperCase()}_LAKHPATI_OVERVIEW_REPORT`,
        financial_year: url.searchParams.get('fy') ?? '2025-2026', quarter: url.searchParams.get('quarter') ?? 'Q4',
        level, state_code: url.searchParams.get('state_code') ?? null,
        generated_at: '2026-04-27T00:00:00Z', schema_version: '1.0' },
      kpis: { total_members: 3200000, pld_members: 945000, verified_lakhpati: 820000,
        income_based_lakhpati: 125000, national_average_income: 94000,
        total_annual_income: 300800000000, reporting_completion_percent: 78.4 },
      data: [
        { state_code: 'UP', state_name: 'Uttar Pradesh', total_members: 425000, pld_members: 125000, verified_lakhpati: 110000, income_based_lakhpati: 15000, average_annual_income: 92000, reporting_completion_percent: 87.5 },
        { state_code: 'AP', state_name: 'Andhra Pradesh', total_members: 380000, pld_members: 118000, verified_lakhpati: 105000, income_based_lakhpati: 13000, average_annual_income: 98500, reporting_completion_percent: 91.2 },
        { state_code: 'MP', state_name: 'Madhya Pradesh', total_members: 310000, pld_members: 89000, verified_lakhpati: 78000, income_based_lakhpati: 11000, average_annual_income: 88000, reporting_completion_percent: 74.3 },
        { state_code: 'RJ', state_name: 'Rajasthan', total_members: 275000, pld_members: 76000, verified_lakhpati: 68000, income_based_lakhpati: 8000, average_annual_income: 85000, reporting_completion_percent: 69.8 },
        { state_code: 'OD', state_name: 'Odisha', total_members: 290000, pld_members: 82000, verified_lakhpati: 72000, income_based_lakhpati: 10000, average_annual_income: 91000, reporting_completion_percent: 82.1 },
        { state_code: 'JH', state_name: 'Jharkhand', total_members: 195000, pld_members: 54000, verified_lakhpati: 47000, income_based_lakhpati: 7000, average_annual_income: 83000, reporting_completion_percent: 65.4 },
        { state_code: 'BR', state_name: 'Bihar', total_members: 350000, pld_members: 98000, verified_lakhpati: 86000, income_based_lakhpati: 12000, average_annual_income: 79000, reporting_completion_percent: 71.6 },
        { state_code: 'WB', state_name: 'West Bengal', total_members: 265000, pld_members: 74000, verified_lakhpati: 65000, income_based_lakhpati: 9000, average_annual_income: 87500, reporting_completion_percent: 76.9 },
      ],
    });
  }),

  http.get(`${LOCAL_API_URL}/api/v1/lakhpati/filters`, async () => {
    await new Promise(r => setTimeout(r, 300));
    return HttpResponse.json({
      meta: { dashboard: 'lakhpati_dashboard', report_name: 'FILTER_MASTER', financial_year: '2025-2026', quarter: 'Q4', level: 'national', state_code: null, generated_at: '2026-04-27T00:00:00Z', schema_version: '1.0' },
      kpis: null,
      data: {
        states: [
          { state_code: 'UP', state_name: 'Uttar Pradesh', state_id: '9' },
          { state_code: 'AP', state_name: 'Andhra Pradesh', state_id: '28' },
          { state_code: 'MP', state_name: 'Madhya Pradesh', state_id: '23' },
          { state_code: 'RJ', state_name: 'Rajasthan', state_id: '8' },
          { state_code: 'OD', state_name: 'Odisha', state_id: '21' },
          { state_code: 'JH', state_name: 'Jharkhand', state_id: '20' },
          { state_code: 'BR', state_name: 'Bihar', state_id: '10' },
          { state_code: 'WB', state_name: 'West Bengal', state_id: '19' },
        ],
        available_financial_years: ['2024-2025', '2025-2026'],
        available_quarters: ['Q1', 'Q2', 'Q3', 'Q4'],
      },
    });
  }),

  http.get(`${LOCAL_API_URL}/api/v1/lakhpati/quarterly-income`, async ({ request }) => {
    const url = new URL(request.url);
    await new Promise(r => setTimeout(r, 350));
    return HttpResponse.json({
      meta: { dashboard: 'lakhpati_dashboard', report_name: 'STATE_LAKHPATI_QUARTERLY_INCOME_REPORT',
        financial_year: url.searchParams.get('fy') ?? '2025-2026', quarter: url.searchParams.get('quarter') ?? 'Q4',
        level: 'state', state_code: url.searchParams.get('state_code') ?? 'UP',
        generated_at: '2026-04-27T00:00:00Z', schema_version: '1.0' },
      kpis: { total_members: 425000, total_annual_income: 39100000000, average_annual_income: 92000 },
      data: [
        { quarter: 'Q1', period: 'Apr-Jun 2025', total_income: 8602000000, members_reported: 361250, average_income: 23800, approval_completion_percent: 85.0, lakhpati_on_track: 89250 },
        { quarter: 'Q2', period: 'Jul-Sep 2025', total_income: 9137500000, members_reported: 369750, average_income: 24700, approval_completion_percent: 87.0, lakhpati_on_track: 97500 },
        { quarter: 'Q3', period: 'Oct-Dec 2025', total_income: 10413750000, members_reported: 378250, average_income: 27500, approval_completion_percent: 89.0, lakhpati_on_track: 104500 },
        { quarter: 'Q4', period: 'Jan-Mar 2026', total_income: 10946750000, members_reported: 371875, average_income: 29450, approval_completion_percent: 87.5, lakhpati_on_track: 110000 },
      ],
    });
  }),

  http.get(`${LOCAL_API_URL}/api/v1/lakhpati/metadata`, async () => {
    return HttpResponse.json({
      meta: { dashboard: 'lakhpati_dashboard', report_name: 'DASHBOARD_METADATA', financial_year: '2025-2026', quarter: 'Q4', level: 'national', state_code: null, generated_at: '2026-04-27T00:00:00Z', schema_version: '1.0' },
      kpis: null,
      data: { available_financial_years: ['2024-2025', '2025-2026'], available_quarters: ['Q1','Q2','Q3','Q4'], default_fy: '2025-2026', default_quarter: 'Q4', income_threshold: 100000 },
    });
  }),

  // Livelihood endpoint — seeded data for all states
  http.get(`${LOCAL_API_URL}/api/v1/lakhpati/livelihood`, async ({ request }) => {
    const url = new URL(request.url);
    const stateCode = url.searchParams.get('state_code') ?? 'UP';
    await new Promise(r => setTimeout(r, 350));
    return HttpResponse.json({
      meta: { dashboard: 'lakhpati_dashboard', report_name: 'STATE_LAKHPATI_LIVELIHOOD_REPORT', financial_year: '2025-2026', quarter: 'Q4', level: 'state', state_code: stateCode, generated_at: '2026-04-27T00:00:00Z', schema_version: '1.0' },
      kpis: { total_livelihood_members: 398000, multi_livelihood_members: 142000, top_livelihood: 'Animal Husbandry' },
      data: [
        { livelihood_category: 'Animal Husbandry', members_involved: 210000, total_income: 21000000000, average_income: 100000, lakhpati_members: 58000, q1_income: 5000000000, q2_income: 5200000000, q3_income: 5500000000, q4_income: 5300000000 },
        { livelihood_category: 'Trading', members_involved: 82000, total_income: 9840000000, average_income: 120000, lakhpati_members: 31000, q1_income: 2300000000, q2_income: 2400000000, q3_income: 2600000000, q4_income: 2540000000 },
        { livelihood_category: 'Manufacturing', members_involved: 68000, total_income: 7480000000, average_income: 110000, lakhpati_members: 22000, q1_income: 1800000000, q2_income: 1850000000, q3_income: 1950000000, q4_income: 1880000000 },
        { livelihood_category: 'Crop Based', members_involved: 145000, total_income: 11600000000, average_income: 80000, lakhpati_members: 32000, q1_income: 2800000000, q2_income: 2900000000, q3_income: 3000000000, q4_income: 2900000000 },
        { livelihood_category: 'Services', members_involved: 55000, total_income: 6600000000, average_income: 120000, lakhpati_members: 19800, q1_income: 1600000000, q2_income: 1650000000, q3_income: 1700000000, q4_income: 1650000000 },
        { livelihood_category: 'Wages', members_involved: 120000, total_income: 8400000000, average_income: 70000, lakhpati_members: 18000, q1_income: 2000000000, q2_income: 2100000000, q3_income: 2200000000, q4_income: 2100000000 },
        { livelihood_category: 'Aqua Farming', members_involved: 28000, total_income: 3080000000, average_income: 110000, lakhpati_members: 9800, q1_income: 750000000, q2_income: 780000000, q3_income: 800000000, q4_income: 750000000 },
        { livelihood_category: 'NTFP', members_involved: 42000, total_income: 3360000000, average_income: 80000, lakhpati_members: 8400, q1_income: 820000000, q2_income: 840000000, q3_income: 860000000, q4_income: 840000000 },
        { livelihood_category: 'Regular Source', members_involved: 38000, total_income: 4940000000, average_income: 130000, lakhpati_members: 15200, q1_income: 1200000000, q2_income: 1230000000, q3_income: 1260000000, q4_income: 1250000000 },
        { livelihood_category: 'Farming', members_involved: 185000, total_income: 14800000000, average_income: 80000, lakhpati_members: 42000, q1_income: 3600000000, q2_income: 3700000000, q3_income: 3800000000, q4_income: 3700000000 },
        { livelihood_category: 'Non-Farming', members_involved: 95000, total_income: 8550000000, average_income: 90000, lakhpati_members: 28000, q1_income: 2100000000, q2_income: 2150000000, q3_income: 2150000000, q4_income: 2150000000 },
      ],
    });
  }),

  // Social inclusion endpoint
  http.get(`${LOCAL_API_URL}/api/v1/lakhpati/social-inclusion`, async ({ request }) => {
    const url = new URL(request.url);
    const stateCode = url.searchParams.get('state_code') ?? 'UP';
    await new Promise(r => setTimeout(r, 350));
    return HttpResponse.json({
      meta: { dashboard: 'lakhpati_dashboard', report_name: 'STATE_LAKHPATI_SOCIAL_INCLUSION_REPORT', financial_year: '2025-2026', quarter: 'Q4', level: 'state', state_code: stateCode, generated_at: '2026-04-27T00:00:00Z', schema_version: '1.0' },
      kpis: { total_members: 425000, pvtg_members: 21250, pwd_members: 12750 },
      data: {
        social_category_distribution: [
          { category: 'SC', members: 114750, percent: 27.0, verified_lakhpati: 27540, income_based_lakhpati: 22950, average_annual_income: 88000 },
          { category: 'ST', members: 80750, percent: 19.0, verified_lakhpati: 16958, income_based_lakhpati: 16958, average_annual_income: 82000 },
          { category: 'OBC', members: 144500, percent: 34.0, verified_lakhpati: 40460, income_based_lakhpati: 36125, average_annual_income: 95000 },
          { category: 'General', members: 85000, percent: 20.0, verified_lakhpati: 26350, income_based_lakhpati: 21250, average_annual_income: 102000 },
        ],
        pvtg_distribution: [
          { category: 'PVTG', members: 21250, percent: 5.0, verified_lakhpati: 4250, income_based_lakhpati: 3825, average_annual_income: 78000 },
          { category: 'Non-PVTG', members: 403750, percent: 95.0, verified_lakhpati: 107058, income_based_lakhpati: 93458, average_annual_income: 93000 },
        ],
        pwd_distribution: [
          { category: 'PWD', members: 12750, percent: 3.0, verified_lakhpati: 2550, income_based_lakhpati: 2295, average_annual_income: 75000 },
          { category: 'Non-PWD', members: 412250, percent: 97.0, verified_lakhpati: 108758, income_based_lakhpati: 94988, average_annual_income: 93000 },
        ],
        gender_distribution: [
          { category: 'Female', members: 425000, percent: 100.0, verified_lakhpati: 111308, income_based_lakhpati: 97283, average_annual_income: 92000 },
        ],
        education_distribution: [
          { category: 'Illiterate', members: 85000, percent: 20.0, verified_lakhpati: 17000, income_based_lakhpati: 14875, average_annual_income: 72000 },
          { category: 'Primary (1-5)', members: 127500, percent: 30.0, verified_lakhpati: 31875, income_based_lakhpati: 28688, average_annual_income: 88000 },
          { category: 'Middle (6-8)', members: 106250, percent: 25.0, verified_lakhpati: 29750, income_based_lakhpati: 26563, average_annual_income: 94000 },
          { category: 'Secondary (9-10)', members: 63750, percent: 15.0, verified_lakhpati: 19125, income_based_lakhpati: 17219, average_annual_income: 102000 },
          { category: 'Higher Secondary+', members: 42500, percent: 10.0, verified_lakhpati: 13558, income_based_lakhpati: 12538, average_annual_income: 115000 },
        ],
        age_group_distribution: [
          { category: 'Below 25', members: 42500, percent: 10.0, verified_lakhpati: 8500, income_based_lakhpati: 7650, average_annual_income: 78000 },
          { category: '25-35', members: 127500, percent: 30.0, verified_lakhpati: 35700, income_based_lakhpati: 32088, average_annual_income: 94000 },
          { category: '36-45', members: 148750, percent: 35.0, verified_lakhpati: 44625, income_based_lakhpati: 40163, average_annual_income: 96000 },
          { category: '46-60', members: 85000, percent: 20.0, verified_lakhpati: 21250, income_based_lakhpati: 19125, average_annual_income: 88000 },
          { category: 'Above 60', members: 21250, percent: 5.0, verified_lakhpati: 4250, income_based_lakhpati: 3825, average_annual_income: 72000 },
        ],
        active_status_distribution: [
          { category: 'Active', members: 400250, percent: 94.2, verified_lakhpati: 108308, income_based_lakhpati: 95283, average_annual_income: 93500 },
          { category: 'Inactive', members: 24750, percent: 5.8, verified_lakhpati: 3000, income_based_lakhpati: 2000, average_annual_income: 62000 },
        ],
      },
    });
  }),

  // Members search endpoint
  http.get(`${LOCAL_API_URL}/api/v1/lakhpati/members`, async ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') ?? '1');
    const pageSize = parseInt(url.searchParams.get('page_size') ?? '20');
    const search = (url.searchParams.get('search') ?? '').toLowerCase();
    await new Promise(r => setTimeout(r, 400));

    const allMembers = [
      { member_code: 'M001', member_name: 'Sunita Devi', shg_code: 'SHG001', shg_name: 'Shakti Mahila SHG', state_name: 'Uttar Pradesh', district_name: 'Lucknow', block_name: 'Sarojini Nagar', village_name: 'Rampur', annual_income: 125000, is_lakhpati_verified: true, is_pld: true, livelihood_type: 'Animal Husbandry' },
      { member_code: 'M002', member_name: 'Lakshmi Bai', shg_code: 'SHG001', shg_name: 'Shakti Mahila SHG', state_name: 'Uttar Pradesh', district_name: 'Lucknow', block_name: 'Sarojini Nagar', village_name: 'Rampur', annual_income: 112000, is_lakhpati_verified: true, is_pld: true, livelihood_type: 'Trading' },
      { member_code: 'M003', member_name: 'Radha Kumari', shg_code: 'SHG002', shg_name: 'Pragati Mahila SHG', state_name: 'Uttar Pradesh', district_name: 'Lucknow', block_name: 'Sarojini Nagar', village_name: 'Sitapur', annual_income: 98000, is_lakhpati_verified: false, is_pld: true, livelihood_type: 'Farming' },
      { member_code: 'M004', member_name: 'Geeta Sharma', shg_code: 'SHG002', shg_name: 'Pragati Mahila SHG', state_name: 'Uttar Pradesh', district_name: 'Lucknow', block_name: 'Sarojini Nagar', village_name: 'Sitapur', annual_income: 135000, is_lakhpati_verified: true, is_pld: true, livelihood_type: 'Manufacturing' },
      { member_code: 'M005', member_name: 'Savitri Devi', shg_code: 'SHG003', shg_name: 'Nari Shakti SHG', state_name: 'Uttar Pradesh', district_name: 'Lucknow', block_name: 'Bakshi Ka Talab', village_name: 'Mohanganj', annual_income: 87000, is_lakhpati_verified: false, is_pld: false, livelihood_type: 'Wages' },
      { member_code: 'M006', member_name: 'Pushpa Yadav', shg_code: 'SHG003', shg_name: 'Nari Shakti SHG', state_name: 'Uttar Pradesh', district_name: 'Lucknow', block_name: 'Bakshi Ka Talab', village_name: 'Mohanganj', annual_income: 108000, is_lakhpati_verified: true, is_pld: true, livelihood_type: 'Services' },
      { member_code: 'M007', member_name: 'Meena Gupta', shg_code: 'SHG004', shg_name: 'Swayam Siddha SHG', state_name: 'Uttar Pradesh', district_name: 'Lucknow', block_name: 'Bakshi Ka Talab', village_name: 'Deoria', annual_income: 145000, is_lakhpati_verified: true, is_pld: true, livelihood_type: 'Trading' },
      { member_code: 'M008', member_name: 'Anita Singh', shg_code: 'SHG004', shg_name: 'Swayam Siddha SHG', state_name: 'Uttar Pradesh', district_name: 'Lucknow', block_name: 'Bakshi Ka Talab', village_name: 'Deoria', annual_income: 76000, is_lakhpati_verified: false, is_pld: false, livelihood_type: 'Farming' },
      { member_code: 'M009', member_name: 'Rekha Verma', shg_code: 'SHG005', shg_name: 'Udyami Mahila SHG', state_name: 'Uttar Pradesh', district_name: 'Lucknow', block_name: 'Malihabad', village_name: 'Kakori', annual_income: 118000, is_lakhpati_verified: true, is_pld: true, livelihood_type: 'Animal Husbandry' },
      { member_code: 'M010', member_name: 'Sushma Patel', shg_code: 'SHG005', shg_name: 'Udyami Mahila SHG', state_name: 'Uttar Pradesh', district_name: 'Lucknow', block_name: 'Malihabad', village_name: 'Kakori', annual_income: 92000, is_lakhpati_verified: false, is_pld: true, livelihood_type: 'NTFP' },
      { member_code: 'M011', member_name: 'Kamla Devi', shg_code: 'SHG006', shg_name: 'Jyoti Mahila SHG', state_name: 'Uttar Pradesh', district_name: 'Lucknow', block_name: 'Malihabad', village_name: 'Malihabad', annual_income: 103000, is_lakhpati_verified: true, is_pld: true, livelihood_type: 'Crop Based' },
      { member_code: 'M012', member_name: 'Usha Rani', shg_code: 'SHG006', shg_name: 'Jyoti Mahila SHG', state_name: 'Uttar Pradesh', district_name: 'Lucknow', block_name: 'Malihabad', village_name: 'Malihabad', annual_income: 68000, is_lakhpati_verified: false, is_pld: false, livelihood_type: 'Wages' },
      { member_code: 'M013', member_name: 'Parvati Mishra', shg_code: 'SHG007', shg_name: 'Samridhi SHG', state_name: 'Uttar Pradesh', district_name: 'Lucknow', block_name: 'Mohanlalganj', village_name: 'Mohanlalganj', annual_income: 127000, is_lakhpati_verified: true, is_pld: true, livelihood_type: 'Manufacturing' },
      { member_code: 'M014', member_name: 'Durga Devi', shg_code: 'SHG007', shg_name: 'Samridhi SHG', state_name: 'Uttar Pradesh', district_name: 'Lucknow', block_name: 'Mohanlalganj', village_name: 'Mohanlalganj', annual_income: 89000, is_lakhpati_verified: false, is_pld: true, livelihood_type: 'Services' },
      { member_code: 'M015', member_name: 'Shanti Kumari', shg_code: 'SHG008', shg_name: 'Vikas Mahila SHG', state_name: 'Uttar Pradesh', district_name: 'Lucknow', block_name: 'Mohanlalganj', village_name: 'Gosainganj', annual_income: 156000, is_lakhpati_verified: true, is_pld: true, livelihood_type: 'Regular Source' },
      { member_code: 'M016', member_name: 'Nirmala Devi', shg_code: 'SHG008', shg_name: 'Vikas Mahila SHG', state_name: 'Uttar Pradesh', district_name: 'Lucknow', block_name: 'Mohanlalganj', village_name: 'Gosainganj', annual_income: 74000, is_lakhpati_verified: false, is_pld: false, livelihood_type: 'Farming' },
      { member_code: 'M017', member_name: 'Champa Devi', shg_code: 'SHG009', shg_name: 'Pragyan SHG', state_name: 'Uttar Pradesh', district_name: 'Varanasi', block_name: 'Arajiline', village_name: 'Sarnath', annual_income: 111000, is_lakhpati_verified: true, is_pld: true, livelihood_type: 'Animal Husbandry' },
      { member_code: 'M018', member_name: 'Saraswati Yadav', shg_code: 'SHG009', shg_name: 'Pragyan SHG', state_name: 'Uttar Pradesh', district_name: 'Varanasi', block_name: 'Arajiline', village_name: 'Sarnath', annual_income: 95000, is_lakhpati_verified: false, is_pld: true, livelihood_type: 'Trading' },
      { member_code: 'M019', member_name: 'Kiran Devi', shg_code: 'SHG010', shg_name: 'Shakti SHG', state_name: 'Uttar Pradesh', district_name: 'Varanasi', block_name: 'Arajiline', village_name: 'Ramnagar', annual_income: 138000, is_lakhpati_verified: true, is_pld: true, livelihood_type: 'Manufacturing' },
      { member_code: 'M020', member_name: 'Manju Lata', shg_code: 'SHG010', shg_name: 'Shakti SHG', state_name: 'Uttar Pradesh', district_name: 'Varanasi', block_name: 'Arajiline', village_name: 'Ramnagar', annual_income: 82000, is_lakhpati_verified: false, is_pld: false, livelihood_type: 'Wages' },
    ];

    const filtered = search
      ? allMembers.filter(m => m.member_name.toLowerCase().includes(search) || m.member_code.toLowerCase().includes(search))
      : allMembers;

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const start = (page - 1) * pageSize;
    const pageData = filtered.slice(start, start + pageSize);

    return HttpResponse.json({
      meta: { dashboard: 'lakhpati_dashboard', report_name: 'MEMBER_LAKHPATI_SEARCH_INDEX', financial_year: '2025-2026', quarter: 'Q4', level: 'district', state_code: url.searchParams.get('state_code') ?? 'UP', generated_at: '2026-04-27T00:00:00Z', schema_version: '1.0' },
      pagination: { page, page_size: pageSize, total_records: total, total_pages: totalPages },
      data: pageData,
    });
  }),

  // Member detail endpoint
  http.get(`${LOCAL_API_URL}/api/v1/lakhpati/members/:member_code`, async ({ params }) => {
    const { member_code } = params;
    await new Promise(r => setTimeout(r, 300));
    return HttpResponse.json({
      meta: { dashboard: 'lakhpati_dashboard', report_name: `MEMBER_${member_code}`, financial_year: '2025-2026', quarter: 'Q4', level: 'member', state_code: 'UP', generated_at: '2026-04-27T00:00:00Z', schema_version: '1.0' },
      kpis: null,
      data: {
        profile: { member_code, member_name: 'Sunita Devi', age: 38, gender: 'Female', social_category: 'OBC', education: 'Primary (1-5)', pvtg: false, pwd: false, active_status: 'Active' },
        geography: { state_id: '9', state_name: 'Uttar Pradesh', district_id: 'D001', district_name: 'Lucknow', block_id: 'B001', block_name: 'Sarojini Nagar', panchayat_id: 'P001', panchayat_name: 'Rampur GP', village_id: 'V001', village_name: 'Rampur' },
        shg: { shg_code: 'SHG001', shg_name: 'Shakti Mahila SHG', shg_formation_date: '2018-04-15', shg_grade: 'A' },
        quarterly_income: { q1_income: 28000, q2_income: 30000, q3_income: 33000, q4_income: 34000, annual_income: 125000, quarters_entered: 4 },
        livelihood_source_income: { ah: 75000, af: 0, cb: 15000, ntfp: 0, manufacturing: 0, trading: 20000, services: 0, wages: 15000, regular_source: 0, farming: 0, non_farming: 35000 },
        livelihood_flags: { involved_in_farming: false, involved_in_non_farming: true, involved_in_animal_husbandry: true, involved_in_crop_based: true, involved_in_aqua_farming: false, involved_in_ntfp: false, involved_in_manufacturing: false, involved_in_trading: true, involved_in_services: false, involved_in_wages: true, involved_in_regular_source: false },
        verification: { is_lakhpati_verified: true, is_pld: true, pld_approve_date: '2025-09-15', verification_date: '2026-01-20', verified_by: 'Block Program Manager' },
      },
    });
  }),
];
