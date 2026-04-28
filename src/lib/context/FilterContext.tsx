import { createContext, useContext, useState, ReactNode } from 'react';

export interface FilterState {
  state?: string;
  district?: string;
  block?: string;
  fy?: string;
  quarter?: string;
  startDate?: string;
  endDate?: string;
  period?: string;
  enterprise?: string;
  income?: string;
}

interface FilterContextType {
  filters: FilterState;
  setFilters: (filters: FilterState) => void;
  clearFilters: () => void;
  updateFilter: (key: keyof FilterState, value: string | undefined) => void;
  /** Current data completeness % (0–100). Drives the DataQualityBanner. */
  dataCompleteness: number;
  setDataCompleteness: (value: number) => void;
}

const FilterContext = createContext<FilterContextType | undefined>(undefined);

export function FilterProvider({ children }: { children: ReactNode }) {
  const [filters, setFilters] = useState<FilterState>({});
  // Default 92 — matches the mock data quality value in DataQuality.tsx
  const [dataCompleteness, setDataCompleteness] = useState<number>(92);

  const updateFilter = (key: keyof FilterState, value: string | undefined) => {
    setFilters(prev => {
      const newFilters = { ...prev, [key]: value };

      // Clear dependent filters
      if (key === 'state') {
        delete newFilters.district;
        delete newFilters.block;
      }
      if (key === 'district') {
        delete newFilters.block;
      }
      if (key === 'fy') {
        delete newFilters.quarter;
      }

      return newFilters;
    });
  };

  const clearFilters = () => setFilters({});

  return (
    <FilterContext.Provider value={{ filters, setFilters, updateFilter, clearFilters, dataCompleteness, setDataCompleteness }}>
      {children}
    </FilterContext.Provider>
  );
}

export function useFilters() {
  const context = useContext(FilterContext);
  if (!context) {
    throw new Error('useFilters must be used within FilterProvider');
  }
  return context;
}
