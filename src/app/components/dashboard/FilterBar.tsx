import { Filter, X } from 'lucide-react';
import { Button } from '../ui/button';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '../ui/select';
import { Badge } from '../ui/badge';
import { useFilters } from '../../../lib/context/FilterContext';
import { useFiltersData } from '../../../lib/api/hooks';

interface FilterBarProps {
  onFilterChange?: (filters: Record<string, string>) => void;
}

export function FilterBar({ onFilterChange }: FilterBarProps) {
  const { filters, updateFilter: updateGlobalFilter, clearFilters: clearGlobalFilters } = useFilters();
  const { data: filtersData } = useFiltersData();

  // Use API states if available, fall back to static list
  const states = filtersData?.data?.states ?? [
    { state_code: 'UP', state_name: 'Uttar Pradesh' },
    { state_code: 'BR', state_name: 'Bihar' },
    { state_code: 'MP', state_name: 'Madhya Pradesh' },
    { state_code: 'RJ', state_name: 'Rajasthan' },
    { state_code: 'WB', state_name: 'West Bengal' },
    { state_code: 'AP', state_name: 'Andhra Pradesh' },
    { state_code: 'OD', state_name: 'Odisha' },
    { state_code: 'JH', state_name: 'Jharkhand' },
  ];

  const updateFilter = (key: string, value: string) => {
    if (value === 'all') {
      updateGlobalFilter(key as any, undefined);
    } else {
      updateGlobalFilter(key as any, value);
    }
    onFilterChange?.(filters);
  };

  const clearFilters = () => {
    clearGlobalFilters();
    onFilterChange?.({});
  };

  const activeFilterCount = Object.keys(filters).length;

  return (
    <div className="bg-card border rounded-lg p-3 md:p-4 mb-4 md:mb-6" role="search" aria-label="Dashboard filters">
      <div className="flex items-center gap-2 md:gap-4 flex-wrap">
        <div className="flex items-center gap-2 w-full sm:w-auto mb-2 sm:mb-0">
          <Filter className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
          <span className="font-medium text-sm md:text-base">Filters</span>
          {activeFilterCount > 0 && (
            <Badge variant="secondary" className="text-xs" aria-label={`${activeFilterCount} active filters`}>{activeFilterCount}</Badge>
          )}
        </div>

        <Select value={filters.state || 'all'} onValueChange={(value) => updateFilter('state', value)}>
          <SelectTrigger className="w-full sm:w-[160px] md:w-[180px]" aria-label="Filter by state">
            <SelectValue placeholder="Select State" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All States</SelectItem>
            {states.map((s: any) => (
              <SelectItem key={s.state_code} value={s.state_code}>{s.state_name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filters.period || 'all'} onValueChange={(value) => updateFilter('period', value)}>
          <SelectTrigger className="w-full sm:w-[160px] md:w-[180px]" aria-label="Filter by time period">
            <SelectValue placeholder="Time Period" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Time</SelectItem>
            <SelectItem value="fy2025-26">FY 2025-26</SelectItem>
            <SelectItem value="fy2024-25">FY 2024-25</SelectItem>
            <SelectItem value="q4">Q4 2025-26</SelectItem>
            <SelectItem value="q3">Q3 2025-26</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filters.enterprise || 'all'} onValueChange={(value) => updateFilter('enterprise', value)}>
          <SelectTrigger className="w-full sm:w-[160px] md:w-[180px]" aria-label="Filter by enterprise type">
            <SelectValue placeholder="Enterprise Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Enterprises</SelectItem>
            <SelectItem value="farm">Farm</SelectItem>
            <SelectItem value="non-farm">Non-Farm</SelectItem>
            <SelectItem value="dairy">Dairy</SelectItem>
            <SelectItem value="handicrafts">Handicrafts</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filters.income || 'all'} onValueChange={(value) => updateFilter('income', value)}>
          <SelectTrigger className="w-full sm:w-[180px] md:w-[200px]" aria-label="Filter by income band">
            <SelectValue placeholder="Income Band" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Income Levels</SelectItem>
            <SelectItem value="below-50k">Below ₹50,000</SelectItem>
            <SelectItem value="50k-75k">₹50,000–₹75,000</SelectItem>
            <SelectItem value="75k-1L">₹75,000–₹1,00,000</SelectItem>
            <SelectItem value="1L-1.5L">₹1,00,000–₹1,50,000</SelectItem>
            <SelectItem value="above-1.5L">₹1,50,000+</SelectItem>
          </SelectContent>
        </Select>

        {activeFilterCount > 0 && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="ml-auto w-full sm:w-auto">
            <X className="w-4 h-4 mr-1" />
            Clear All
          </Button>
        )}
      </div>
    </div>
  );
}
