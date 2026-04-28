import { useState } from 'react';
import { PremiumKPICard } from '../components/dashboard/PremiumKPICard';
import { FilterBar } from '../components/dashboard/FilterBar';
import { GeoBreadcrumb } from '../components/dashboard/GeoBreadcrumb';
import { IndiaMap } from '../components/dashboard/IndiaMap';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { formatIndianCurrency, formatNumber, formatPercentage } from '../lib/utils';
import { computeFilterScaleFactor } from '../lib/filterUtils';
import { useFilters } from '../../lib/context/FilterContext';
import { ChevronRight, Map, Trophy, BarChart2, Globe } from 'lucide-react';
import { SkeletonCard, SkeletonChart, SkeletonTable } from '../components/dashboard/SkeletonCard';
import { useUrlFilters } from '../../lib/hooks/useUrlFilters';
import { useNationalOverview } from '../../lib/api/hooks';
import { adaptStateRows } from '../../lib/api/adapters';

export function GeographicPerformance() {
  useUrlFilters();
  const { data: overviewData, isLoading } = useNationalOverview();
  const { filters, updateFilter } = useFilters();
  const [selectedState, setSelectedState] = useState<string | null>(null);

  const scaleFactor = computeFilterScaleFactor(filters);
  const statesFromApi = overviewData?.data ? adaptStateRows(overviewData.data as any[]) : [];

  // Map data for IndiaMap — achievement rate per state
  const mapData = statesFromApi.map((s) => ({
    state: s.name,
    value: s.targetPLDs > 0 ? (s.lakhpatiDidis / s.pldsIdentified) * 100 : 0,
  }));

  const handleStateClick = (stateName: string) => {
    updateFilter('state', stateName);
    setSelectedState(stateName);
  };

  if (isLoading) {
    return (
      <div>
        <FilterBar />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-2"><SkeletonChart /></div>
          <SkeletonCard />
        </div>
        <SkeletonTable />
        <div className="mt-6"><SkeletonTable /></div>
        <div className="mt-6"><SkeletonTable /></div>
      </div>
    );
  }

  return (
    <div>
      <FilterBar />
      <GeoBreadcrumb />

      {/* Top KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <PremiumKPICard
          title="Top Performing State"
          value="Tamil Nadu"
          status="success"
          tooltip={{ formula: 'Composite score: PLD ID % + Achievement % + Credit Access %', source: 'LokOS App', lastUpdated: '27 Apr 2026' }}
          icon={<Trophy className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="States Above 90% PLD ID"
          value="6 / 10"
          status="success"
          tooltip={{ formula: 'Count of states with PLDs Identified / Target PLDs ≥ 90%', source: 'LokOS App', lastUpdated: '27 Apr 2026' }}
          icon={<BarChart2 className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="Districts Tracked"
          value={formatNumber(Math.round(650 * scaleFactor))}
          status="info"
          tooltip={{ formula: 'Total districts under active monitoring', source: 'LokOS App', lastUpdated: '27 Apr 2026' }}
          icon={<Map className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="Blocks Tracked"
          value={formatNumber(Math.round(6500 * scaleFactor))}
          status="info"
          tooltip={{ formula: 'Total blocks under active monitoring', source: 'LokOS App', lastUpdated: '27 Apr 2026' }}
          icon={<Globe className="w-4 h-4" />}
        />
      </div>

      {/* Geographic Drilldown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* India Map — wired to FilterContext */}
        <Card className="p-6 lg:col-span-2">
          <h3 className="font-semibold mb-1">India — State Performance Map</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Click a state to drill down. Colour = Lakhpati achievement rate.
          </p>
          <IndiaMap
            data={mapData}
            onStateClick={handleStateClick}
            metric="Achievement Rate"
          />
        </Card>

        {/* Quick Stats */}
        <Card className="p-6">
          <h3 className="font-semibold mb-4">National Coverage</h3>
          <div className="space-y-4">
            {[
              { label: 'States', value: '28' },
              { label: 'Districts', value: '650+' },
              { label: 'Blocks', value: '6,500+' },
              { label: 'Villages', value: '95,000+' },
              { label: 'SHGs', value: '3,85,000+' },
            ].map(({ label, value }) => (
              <div key={label}>
                <p className="text-sm text-muted-foreground mb-1">{label}</p>
                <p className="text-2xl font-semibold">{value}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* State Performance Table */}
      <Card className="p-6 mb-6">
        <h3 className="font-semibold mb-4">State-wise Performance Ranking</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left p-3">Rank</th>
                <th className="text-left p-3">State</th>
                <th className="text-right p-3">PLDs Identified</th>
                <th className="text-right p-3">Identification %</th>
                <th className="text-right p-3">Lakhpati Didis</th>
                <th className="text-right p-3">Achievement %</th>
                <th className="text-right p-3">Avg Income</th>
                <th className="text-right p-3">Credit Access</th>
                <th className="text-left p-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {statesFromApi
                .sort((a, b) => (b.lakhpatiDidis / b.pldsIdentified) - (a.lakhpatiDidis / a.pldsIdentified))
                .map((state, index) => {
                  const identificationRate = state.targetPLDs > 0 ? (state.pldsIdentified / state.targetPLDs) * 100 : 0;
                  const achievementRate = state.pldsIdentified > 0 ? (state.lakhpatiDidis / state.pldsIdentified) * 100 : 0;
                  return (
                    <tr key={index} className="border-b hover:bg-accent">
                      <td className="p-3">{index + 1}</td>
                      <td className="p-3 font-medium">{state.name}</td>
                      <td className="text-right p-3">{formatNumber(state.pldsIdentified)}</td>
                      <td className="text-right p-3">
                        <span className={
                          identificationRate >= 90 ? 'text-[var(--color-success)]'
                          : identificationRate >= 80 ? 'text-[var(--color-warning)]'
                          : 'text-[var(--color-danger)]'
                        }>
                          {formatPercentage(identificationRate)}
                          {identificationRate < 80 && ' ⚠'}
                        </span>
                      </td>
                      <td className="text-right p-3">{formatNumber(state.lakhpatiDidis)}</td>
                      <td className="text-right p-3">{formatPercentage(achievementRate)}</td>
                      <td className="text-right p-3">{formatIndianCurrency(state.income)}</td>
                      <td className="text-right p-3">{state.creditAccess}%</td>
                      <td className="p-3">
                        <Button variant="ghost" size="sm" onClick={() => handleStateClick(state.name)}>
                          View <ChevronRight className="w-4 h-4 ml-1" />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* District Level Data */}
      <Card className="p-6 mb-6">
        <h3 className="font-semibold mb-4">District-level Performance</h3>
        <p className="text-sm text-muted-foreground">Select a state from the map or table above to view district-level data.</p>
      </Card>

      {/* Performance Metrics Comparison */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4">Performance Metrics — Best vs Worst</h3>
        {statesFromApi.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3">State</th>
                  <th className="text-right p-3">PLDs Identified</th>
                  <th className="text-right p-3">Lakhpati Didis</th>
                  <th className="text-right p-3">Achievement %</th>
                  <th className="text-right p-3">Avg Income</th>
                </tr>
              </thead>
              <tbody>
                {statesFromApi.slice(0, 5).map((s, i) => (
                  <tr key={i} className="border-b hover:bg-accent">
                    <td className="p-3 font-medium">{s.name}</td>
                    <td className="text-right p-3">{formatNumber(s.pldsIdentified)}</td>
                    <td className="text-right p-3">{formatNumber(s.lakhpatiDidis)}</td>
                    <td className="text-right p-3">{formatPercentage(s.pldsIdentified > 0 ? (s.lakhpatiDidis / s.pldsIdentified) * 100 : 0)}</td>
                    <td className="text-right p-3">{formatIndianCurrency(s.income)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No data available.</p>
        )}
      </Card>
    </div>
  );
}
