/**
 * Response envelope types matching the FastAPI backend.
 */

export interface ApiMeta {
  dashboard: string;
  report_name: string;
  financial_year: string;
  quarter: string;
  level: string;
  state_code: string | null;
  generated_at: string;
  schema_version: string;
}

export interface ApiEnvelope<TKpis = Record<string, unknown>, TData = unknown[]> {
  meta: ApiMeta;
  kpis: TKpis | null;
  data: TData;
}

export interface ApiPaginatedEnvelope<T> {
  meta: ApiMeta;
  pagination: {
    page: number;
    page_size: number;
    total_records: number;
    total_pages: number;
  };
  data: T[];
}

// ---- KPI shapes ----

export interface NationalKpis {
  total_members: number;
  pld_members: number;
  verified_lakhpati: number;
  income_based_lakhpati: number;
  national_average_income: number;
  total_annual_income: number;
  reporting_completion_percent: number;
}

export interface StateKpis {
  total_members: number;
  pld_members: number;
  verified_lakhpati: number;
  income_based_lakhpati: number;
  average_annual_income: number;
  total_annual_income: number;
  reporting_completion_percent: number;
  total_shgs?: number;
  active_members_percent?: number;
}

// ---- Row shapes ----

export interface StateRow {
  state_code: string;
  state_name: string;
  total_members: number;
  pld_members: number;
  verified_lakhpati: number;
  income_based_lakhpati: number;
  average_annual_income: number;
  reporting_completion_percent: number;
}

export interface DistrictRow {
  district_id: string;
  district_name: string;
  total_members: number;
  pld_members: number;
  verified_lakhpati: number;
  income_based_lakhpati: number;
  average_annual_income: number;
  reporting_completion_percent: number;
}

export interface BlockRow {
  block_id: string;
  block_name: string;
  district_id: string;
  district_name: string;
  total_members: number;
  pld_members: number;
  verified_lakhpati: number;
  income_based_lakhpati: number;
  average_annual_income: number;
  reporting_completion_percent: number;
}

export interface LivehoodRow {
  livelihood_category: string;
  members_involved: number;
  total_income: number;
  average_income: number;
  lakhpati_members: number;
}

export interface QuarterlyIncomeRow {
  quarter: string;
  period: string;
  total_income: number;
  members_reported: number;
  average_income: number;
  approval_completion_percent: number;
  lakhpati_on_track?: number;
}

export interface MemberSearchRow {
  member_code: string;
  member_name: string;
  shg_code: string;
  shg_name: string;
  state_name: string;
  district_name: string;
  block_name: string;
  village_name: string;
  annual_income: number;
  is_lakhpati_verified: boolean;
  is_pld: boolean;
  livelihood_type: string;
}

export interface FilterMasterData {
  states: Array<{ state_code: string; state_name: string; state_id: string }>;
  districts_by_state: Record<string, Array<{ district_id: string; district_name: string }>>;
  valid_fy_quarter_combinations: Array<{ fy: string; quarters: string[] }>;
}

export interface DashboardMetadata {
  available_financial_years: string[];
  available_quarters: string[];
  default_fy: string;
  default_quarter: string;
  dashboard_title: string;
  program: string;
  income_threshold: number;
  currency: string;
}
