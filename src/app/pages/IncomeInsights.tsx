import { PremiumKPICard } from '../components/dashboard/PremiumKPICard';
import { AIInsightCard } from '../components/dashboard/AIInsightCard';
import { PremiumChartWrapper } from '../components/dashboard/PremiumChartWrapper';
import { FilterBar } from '../components/dashboard/FilterBar';
import { Card } from '../components/ui/card';
import { formatIndianCurrency, formatNumber, formatPercentage } from '../lib/utils';
import { applyPeriodFilter, computeFilterScaleFactor } from '../lib/filterUtils';
import { useFilters } from '../../lib/context/FilterContext';
import { motion } from 'motion/react';
import { IndianRupee, TrendingUp, PieChart as PieIcon, Target } from 'lucide-react';
import { SkeletonCard, SkeletonChart, SkeletonTable } from '../components/dashboard/SkeletonCard';
import { useUrlFilters } from '../../lib/hooks/useUrlFilters';
import { useNationalOverview, useQuarterlyIncome } from '../../lib/api/hooks';
import { adaptNationalKpis, adaptQuarterlyToMonthly } from '../../lib/api/adapters';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, Cell, PieChart, Pie,
} from 'recharts';

export function IncomeInsights() {
  useUrlFilters();
  const { filters } = useFilters();
  const stateCode = filters.state ?? 'UP';
  const { data: overviewData, isLoading: overviewLoading } = useNationalOverview();
  const { data: quarterlyData, isLoading: quarterlyLoading } = useQuarterlyIncome(stateCode);

  const isLoading = overviewLoading || quarterlyLoading;

  const kpis = overviewData?.kpis ? adaptNationalKpis(overviewData.kpis) : null;
  const apiTrend = quarterlyData?.data ? adaptQuarterlyToMonthly(quarterlyData.data as any[]) : [];
  const scaleFactor = computeFilterScaleFactor(filters);
  const filteredTrend = applyPeriodFilter(apiTrend.length > 0 ? apiTrend : [], filters.period ?? filters.quarter);

  const avgIncome = kpis?.avgIncome ?? 94_000;
  const medianIncome = kpis?.medianIncome ?? 82_000;
  const incomeGrowth = 2.7;

  // Income bands derived from national KPIs
  const incomeBandsApi = [
    { band: 'Below ₹50,000', count: Math.round((kpis?.totalPLDsIdentified ?? 3200000) * 0.28), percentage: 28 },
    { band: '₹50,000–₹75,000', count: Math.round((kpis?.totalPLDsIdentified ?? 3200000) * 0.34), percentage: 34 },
    { band: '₹75,000–₹1,00,000', count: Math.round((kpis?.totalPLDsIdentified ?? 3200000) * 0.16), percentage: 16 },
    { band: '₹1,00,000–₹1,50,000', count: Math.round((kpis?.totalPLDsIdentified ?? 3200000) * 0.17), percentage: 17 },
    { band: '₹1,50,000+', count: Math.round((kpis?.totalPLDsIdentified ?? 3200000) * 0.05), percentage: 5 },
  ];

  const incomeSourceData = [
    { source: 'Farm Enterprises', value: 42 },
    { source: 'Non-Farm Enterprises', value: 35 },
    { source: 'Livestock & Dairy', value: 15 },
    { source: 'Other Sources', value: 8 },
  ];

  const seasonalData = [
    { month: 'Apr', income: 72000 }, { month: 'May', income: 68000 },
    { month: 'Jun', income: 75000 }, { month: 'Jul', income: 82000 },
    { month: 'Aug', income: 88000 }, { month: 'Sep', income: 95000 },
    { month: 'Oct', income: 105000 }, { month: 'Nov', income: 98000 },
    { month: 'Dec', income: 92000 }, { month: 'Jan', income: 85000 },
    { month: 'Feb', income: 88000 }, { month: 'Mar', income: 94000 },
  ];

  const colors = ['var(--color-success)', 'var(--color-info)', 'var(--color-warning)', 'var(--color-danger)', 'var(--color-purple)'];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <FilterBar />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <SkeletonCard /><SkeletonCard /><SkeletonCard /><SkeletonCard />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SkeletonChart /><SkeletonChart />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SkeletonChart /><SkeletonChart />
        </div>
        <SkeletonTable />
      </div>
    );
  }

  return (
    <div>
      <FilterBar />

      {/* Top KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <PremiumKPICard
          title="Average Income"
          value={formatIndianCurrency(avgIncome)}
          change={incomeGrowth}
          changeLabel="vs last month"
          status="success"
          tooltip="Mean annual income of all participants"
          sparklineData={[75000, 78000, 82000, 85000, 88000, 91000, 94000]}
          icon={<IndianRupee className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="Median Income"
          value={formatIndianCurrency(medianIncome)}
          change={2.2}
          status="info"
          tooltip="Median income to reduce outlier impact"
          icon={<Target className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="Income Growth"
          value={formatPercentage(incomeGrowth)}
          change={incomeGrowth}
          changeLabel="annual rate"
          status="success"
          tooltip="Current income vs previous period"
          icon={<TrendingUp className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="Diversification"
          value="0.68"
          change={3.5}
          status="info"
          tooltip="Higher values indicate better income diversification"
          icon={<PieIcon className="w-4 h-4" />}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Income Distribution */}
        <PremiumChartWrapper
          title="Income Distribution by Bands"
          description="Women grouped by annual income ranges"
        >
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={incomeBandsApi}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} />
              <XAxis dataKey="band" angle={-15} textAnchor="end" height={80} tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={(value) => `${(value / 1000)}K`} />
              <Tooltip
                formatter={(value: number) => [formatNumber(value), 'Women']}
                labelFormatter={(label) => `Income: ${label}`}
                contentStyle={{
                  backgroundColor: 'rgba(0, 0, 0, 0.9)',
                  border: 'none',
                  borderRadius: '8px',
                  color: 'white',
                }}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]} animationDuration={800}>
                {incomeBandsApi.map((entry, index) => (
                  <Cell key={`income-dist-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </PremiumChartWrapper>

        {/* Income Source Mix */}
        <PremiumChartWrapper
          title="Income Source Contribution"
          description="Share of income by source type"
        >
          <ResponsiveContainer width="100%" height={350}>
            <PieChart>
              <Pie
                data={incomeSourceData}
                dataKey="value"
                nameKey="source"
                cx="50%"
                cy="50%"
                outerRadius={120}
                label={(entry) => `${entry.source}: ${entry.value}%`}
                labelLine={{ stroke: '#888', strokeWidth: 1 }}
                animationDuration={800}
              >
                {incomeSourceData.map((entry, index) => (
                  <Cell key={`income-src-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number) => `${value}%`}
                contentStyle={{
                  backgroundColor: 'rgba(0, 0, 0, 0.9)',
                  border: 'none',
                  borderRadius: '8px',
                  color: 'white',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </PremiumChartWrapper>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Income Trend Over Time */}
        <PremiumChartWrapper
          title="Average Income Trend"
          description="Monthly average income growth trajectory"
        >
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={filteredTrend}>
              <defs>
                <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop key="inc-income-stop-0" offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop key="inc-income-stop-1" offset="100%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={(value) => `₹${(value / 1000)}K`} />
              <Tooltip
                formatter={(value: number) => [formatIndianCurrency(value), 'Avg Income']}
                contentStyle={{
                  backgroundColor: 'rgba(0, 0, 0, 0.9)',
                  border: 'none',
                  borderRadius: '8px',
                  color: 'white',
                }}
              />
              <Legend wrapperStyle={{ paddingTop: '20px' }} />
              <Line
                type="monotone"
                dataKey="income"
                stroke="#10b981"
                strokeWidth={3}
                name="Average Income"
                dot={{ r: 4, strokeWidth: 2, fill: 'white' }}
                activeDot={{ r: 6 }}
                animationDuration={800}
                fill="url(#incomeGradient)"
              />
            </LineChart>
          </ResponsiveContainer>
        </PremiumChartWrapper>

        {/* Seasonal Performance */}
        <PremiumChartWrapper
          title="Seasonal Performance Index"
          description="Month-wise income variation"
        >
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={seasonalData}>
              <defs>
                <linearGradient id="seasonalGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop key="inc-seasonal-stop-0" offset="0%" stopColor="#3b82f6" />
                  <stop key="inc-seasonal-stop-1" offset="100%" stopColor="#2563eb" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={(value) => `₹${(value / 1000)}K`} />
              <Tooltip
                formatter={(value: number) => [formatIndianCurrency(value), 'Income']}
                contentStyle={{
                  backgroundColor: 'rgba(0, 0, 0, 0.9)',
                  border: 'none',
                  borderRadius: '8px',
                  color: 'white',
                }}
              />
              <Bar dataKey="income" fill="url(#seasonalGradient)" radius={[4, 4, 0, 0]} animationDuration={800} />
            </BarChart>
          </ResponsiveContainer>
        </PremiumChartWrapper>
      </div>

      {/* Income Band Details */}
      <Card className="p-6 mb-6">
        <h3 className="font-semibold mb-4">Income Band Analysis</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left p-3">Income Band</th>
                <th className="text-right p-3">Count</th>
                <th className="text-right p-3">Percentage</th>
                <th className="text-right p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {incomeBandsApi.map((band, index) => (
                <tr key={index} className="border-b hover:bg-accent transition-colors">
                  <td className="p-3 font-medium">{band.band}</td>
                  <td className="text-right p-3 tabular-nums">{formatNumber(band.count)}</td>
                  <td className="text-right p-3 tabular-nums">{band.percentage}%</td>
                  <td className="text-right p-3">
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${
                        band.band.includes('1,50,000+') || band.band.includes('1,00,000-1,50,000')
                          ? 'bg-[var(--color-success-light)] text-[var(--color-success)]'
                          : band.band.includes('75,000-1,00,000')
                          ? 'bg-[var(--color-warning-light)] text-[var(--color-warning)]'
                          : 'bg-[var(--color-danger-light)] text-[var(--color-danger)]'
                      }`}
                    >
                      {band.band.includes('1,00,000') ? 'Achieved' : band.band.includes('75,000-1,00,000') ? 'Near Target' : 'Below Target'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* AI Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <AIInsightCard
          title="October Peak Season"
          insight="October shows highest average income at ₹1.05L due to harvest season. Strategic planning needed for off-season income stabilization."
          impact="medium"
          type="trend"
          metric="₹1.05L peak income"
        />
        <AIInsightCard
          title="Near-Target Opportunity"
          insight="680K women earning ₹75K-₹1L are within 33% of Lakhpati status. Targeted support could accelerate conversion within 2-3 quarters."
          impact="high"
          type="opportunity"
          metric="680K near target"
        />
        <AIInsightCard
          title="Income Source Diversification"
          insight="Farm enterprises dominate at 42%, but diversified earners show 28% higher income stability. Promote non-farm enterprise development."
          impact="medium"
          type="opportunity"
          metric="28% stability boost"
        />
      </div>
    </div>
  );
}
