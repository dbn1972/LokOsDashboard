/**
 * Typed API functions for all Lakhpati Didi backend endpoints.
 * Each function maps to one FastAPI endpoint.
 */

import { api } from './client';
import type {
  ApiEnvelope,
  ApiPaginatedEnvelope,
  NationalKpis,
  StateKpis,
  StateRow,
  DistrictRow,
  BlockRow,
  LivehoodRow,
  QuarterlyIncomeRow,
  MemberSearchRow,
  FilterMasterData,
  DashboardMetadata,
} from './types';

const BASE = '/api/v1/lakhpati';

export interface OverviewParams {
  fy: string;
  quarter: string;
  level: 'national' | 'state' | 'district' | 'block' | 'panchayat' | 'village';
  state_code?: string;
  district_id?: string;
  block_id?: string;
  panchayat_id?: string;
}

export interface MemberSearchParams {
  fy: string;
  quarter: string;
  state_code: string;
  district_id: string;
  page?: number;
  page_size?: number;
  search?: string;
}

// Health
export const getHealth = () =>
  api.request<{ status: string; app_env: string; data_mode: string; timestamp: string }>('/api/v1/health');

// Metadata
export const getMetadata = (fy?: string, quarter?: string) =>
  api.request<ApiEnvelope<null, DashboardMetadata>>(`${BASE}/metadata`, { fy, quarter });

// Filters
export const getFilters = (fy?: string, quarter?: string) =>
  api.request<ApiEnvelope<null, FilterMasterData>>(`${BASE}/filters`, { fy, quarter });

// Overview — national
export const getNationalOverview = (fy: string, quarter: string) =>
  api.request<ApiEnvelope<NationalKpis, StateRow[]>>(`${BASE}/overview`, { fy, quarter, level: 'national' });

// Overview — state
export const getStateOverview = (fy: string, quarter: string, state_code: string) =>
  api.request<ApiEnvelope<StateKpis, DistrictRow[]>>(`${BASE}/overview`, { fy, quarter, level: 'state', state_code });

// Overview — district list under a state
export const getDistrictOverview = (fy: string, quarter: string, state_code: string) =>
  api.request<ApiEnvelope<StateKpis, DistrictRow[]>>(`${BASE}/overview`, { fy, quarter, level: 'district', state_code });

// Overview — block list under a district
export const getBlockOverview = (fy: string, quarter: string, state_code: string, district_id: string) =>
  api.request<ApiEnvelope<StateKpis, BlockRow[]>>(`${BASE}/overview`, { fy, quarter, level: 'block', state_code, district_id });

// Generic overview (any level)
export const getOverview = (params: OverviewParams) =>
  api.request<ApiEnvelope>(`${BASE}/overview`, params as Record<string, string>);

// Livelihood
export const getLivelihood = (fy: string, quarter: string, level: 'state' | 'district' | 'block', state_code: string, district_id?: string) =>
  api.request<ApiEnvelope<Record<string, unknown>, LivehoodRow[]>>(`${BASE}/livelihood`, { fy, quarter, level, state_code, district_id });

// Social inclusion
export const getSocialInclusion = (fy: string, quarter: string, level: 'state' | 'district', state_code: string) =>
  api.request<ApiEnvelope>(`${BASE}/social-inclusion`, { fy, quarter, level, state_code });

// Quarterly income
export const getQuarterlyIncome = (fy: string, quarter: string, state_code: string) =>
  api.request<ApiEnvelope<Record<string, unknown>, QuarterlyIncomeRow[]>>(`${BASE}/quarterly-income`, { fy, quarter, level: 'state', state_code });

// Members search
export const getMembers = (params: MemberSearchParams) =>
  api.request<ApiPaginatedEnvelope<MemberSearchRow>>(`${BASE}/members`, params as Record<string, string | number>);

// Member detail
export const getMemberDetail = (member_code: string, fy: string, quarter: string, state_code: string, district_id: string) =>
  api.request<ApiEnvelope>(`${BASE}/members/${member_code}`, { fy, quarter, state_code, district_id });
