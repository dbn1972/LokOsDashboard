import { useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { useFilters } from '../context/FilterContext';
import { FilterState } from '../context/FilterContext';

/** Pure helper: encode a FilterState into a URLSearchParams string */
export function encodeFiltersToParams(filters: FilterState): string {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  return params.toString();
}

/** Pure helper: decode a URLSearchParams string back into a FilterState */
export function decodeParamsToFilters(paramsString: string): FilterState {
  const params = new URLSearchParams(paramsString);
  const filterKeys: Array<keyof FilterState> = [
    'state', 'district', 'block', 'fy', 'quarter',
    'period', 'enterprise', 'income', 'startDate', 'endDate',
  ];
  const result: FilterState = {};
  filterKeys.forEach((key) => {
    const val = params.get(key);
    if (val) result[key] = val;
  });
  return result;
}

/**
 * Syncs filter state with URL query parameters
 * Enables shareable dashboard links with pre-set filters
 */
export function useUrlFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { filters, setFilters } = useFilters();

  // Load filters from URL on mount
  useEffect(() => {
    const urlFilters: FilterState = {};

    // Extract all filter params from URL
    const state = searchParams.get('state');
    const district = searchParams.get('district');
    const block = searchParams.get('block');
    const fy = searchParams.get('fy');
    const quarter = searchParams.get('quarter');
    const period = searchParams.get('period');
    const enterprise = searchParams.get('enterprise');
    const income = searchParams.get('income');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    if (state) urlFilters.state = state;
    if (district) urlFilters.district = district;
    if (block) urlFilters.block = block;
    if (fy) urlFilters.fy = fy;
    if (quarter) urlFilters.quarter = quarter;
    if (period) urlFilters.period = period;
    if (enterprise) urlFilters.enterprise = enterprise;
    if (income) urlFilters.income = income;
    if (startDate) urlFilters.startDate = startDate;
    if (endDate) urlFilters.endDate = endDate;

    // Only set if we found filters in URL
    if (Object.keys(urlFilters).length > 0) {
      setFilters(urlFilters);
    }
  }, []); // Only run on mount

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();

    // Add all active filters to URL
    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      }
    });

    // Update URL without triggering navigation
    setSearchParams(params, { replace: true });
  }, [filters, setSearchParams]);

  return { filters };
}
