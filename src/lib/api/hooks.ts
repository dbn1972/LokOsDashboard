/**
 * React Query hooks for all Lakhpati Didi API endpoints.
 * These replace direct mockData.ts imports in page components.
 */

import { useQuery } from '@tanstack/react-query';
import {
  getHealth,
  getMetadata,
  getFilters,
  getNationalOverview,
  getStateOverview,
  getDistrictOverview,
  getBlockOverview,
  getLivelihood,
  getSocialInclusion,
  getQuarterlyIncome,
  getMembers,
  getMemberDetail,
  type MemberSearchParams,
} from './lakhpati';

// Default FY and quarter — can be overridden by filter context
export const DEFAULT_FY = '2025-2026';
export const DEFAULT_QUARTER = 'Q4';

export function useHealth() {
  return useQuery({
    queryKey: ['health'],
    queryFn: getHealth,
    staleTime: 30_000,
  });
}

export function useMetadata(fy = DEFAULT_FY, quarter = DEFAULT_QUARTER) {
  return useQuery({
    queryKey: ['metadata', fy, quarter],
    queryFn: () => getMetadata(fy, quarter),
    staleTime: 5 * 60_000,
  });
}

export function useFiltersData(fy = DEFAULT_FY, quarter = DEFAULT_QUARTER) {
  return useQuery({
    queryKey: ['filters', fy, quarter],
    queryFn: () => getFilters(fy, quarter),
    staleTime: 5 * 60_000,
  });
}

export function useNationalOverview(fy = DEFAULT_FY, quarter = DEFAULT_QUARTER) {
  return useQuery({
    queryKey: ['overview', 'national', fy, quarter],
    queryFn: () => getNationalOverview(fy, quarter),
    staleTime: 5 * 60_000,
  });
}

export function useStateOverview(state_code: string, fy = DEFAULT_FY, quarter = DEFAULT_QUARTER) {
  return useQuery({
    queryKey: ['overview', 'state', state_code, fy, quarter],
    queryFn: () => getStateOverview(fy, quarter, state_code),
    enabled: !!state_code,
    staleTime: 5 * 60_000,
  });
}

export function useDistrictOverview(state_code: string, fy = DEFAULT_FY, quarter = DEFAULT_QUARTER) {
  return useQuery({
    queryKey: ['overview', 'district', state_code, fy, quarter],
    queryFn: () => getDistrictOverview(fy, quarter, state_code),
    enabled: !!state_code,
    staleTime: 5 * 60_000,
  });
}

export function useBlockOverview(state_code: string, district_id: string, fy = DEFAULT_FY, quarter = DEFAULT_QUARTER) {
  return useQuery({
    queryKey: ['overview', 'block', state_code, district_id, fy, quarter],
    queryFn: () => getBlockOverview(fy, quarter, state_code, district_id),
    enabled: !!state_code && !!district_id,
    staleTime: 5 * 60_000,
  });
}

export function useLivelihood(
  level: 'state' | 'district' | 'block',
  state_code: string,
  fy = DEFAULT_FY,
  quarter = DEFAULT_QUARTER,
  district_id?: string
) {
  return useQuery({
    queryKey: ['livelihood', level, state_code, district_id, fy, quarter],
    queryFn: () => getLivelihood(fy, quarter, level, state_code, district_id),
    enabled: !!state_code,
    staleTime: 5 * 60_000,
  });
}

export function useSocialInclusion(
  level: 'state' | 'district',
  state_code: string,
  fy = DEFAULT_FY,
  quarter = DEFAULT_QUARTER
) {
  return useQuery({
    queryKey: ['social-inclusion', level, state_code, fy, quarter],
    queryFn: () => getSocialInclusion(fy, quarter, level, state_code),
    enabled: !!state_code,
    staleTime: 5 * 60_000,
  });
}

export function useQuarterlyIncome(state_code: string, fy = DEFAULT_FY, quarter = DEFAULT_QUARTER) {
  return useQuery({
    queryKey: ['quarterly-income', state_code, fy, quarter],
    queryFn: () => getQuarterlyIncome(fy, quarter, state_code),
    enabled: !!state_code,
    staleTime: 5 * 60_000,
  });
}

export function useMembers(params: MemberSearchParams) {
  return useQuery({
    queryKey: ['members', params],
    queryFn: () => getMembers(params),
    enabled: !!params.state_code && !!params.district_id,
    staleTime: 2 * 60_000,
  });
}

export function useMemberDetail(
  member_code: string,
  state_code: string,
  district_id: string,
  fy = DEFAULT_FY,
  quarter = DEFAULT_QUARTER
) {
  return useQuery({
    queryKey: ['member', member_code, state_code, district_id, fy, quarter],
    queryFn: () => getMemberDetail(member_code, fy, quarter, state_code, district_id),
    enabled: !!member_code && !!state_code && !!district_id,
    staleTime: 5 * 60_000,
  });
}
