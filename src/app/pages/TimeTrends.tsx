import { useState } from 'react';
import { PremiumKPICard } from '../components/dashboard/PremiumKPICard';
import { FYComparisonToggle } from '../components/dashboard/FYComparisonToggle';
import { FilterBar } from '../components/dashboard/FilterBar';
import { Card } from '../components/ui/card';
import { formatIndianCurrency, formatNumber } from '../lib/utils';
import { previousFYTrend } from '../lib/mockData';
import { applyPeriodFilter, computeFilterScaleFactor } from '../lib/filterUtils';
import { useFilters } from '../../lib/context/FilterContext';
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { SkeletonCard, SkeletonChart } from '../components/dashboard/SkeletonCard';
import { useUrlFilters } from '../../lib/hooks/useUrlFilters';
import { TrendingUp, Users, Briefcase, BarChart2 } from 'lucide-react';
import { useQuarterlyIncome } from '../../lib/api/hooks';
import { adaptQuarterlyToMonthly } from '../../lib/api/adapters';

export function TimeTrends() {
  useUrlFilters();
  const { filters } = useFilters();
  const [showPreviousFY, setShowPreviousFY] = useState(false);

  // Use UP as default state for quarterly income (first available state)
  const { data: quarterlyData, isLoading } = useQuarterlyIncome(filters.state ?? 'UP');

  const scaleFactor = computeFilterScaleFactor(filters);
  const apiTrend = quarterlyData?.data ? adaptQuarterlyToMonthly(quarterlyData.data as any[]) : [];
  const filteredTrend = applyPeriodFilter(apiTrend.length > 0 ? apiTrend : [], filters.period ?? filters.quarter);
  const filteredPrevTrend = applyPeriodFilter(previousFYTrend, filters.period ?? filters.quarter);

  const currentMonth = filteredTrend[filteredTrend.length - 1];
  const previousMonth = filteredTrend[filteredTrend.length - 2];

  const incomeGrowth = currentMonth && previousMonth
    ? ((currentMonth.income - previousMonth.income) / previousMonth.income) * 100
    : 8.5;
  const lakhpatiGrowth = currentMonth && previousMonth
    ? ((currentMonth.lakhpatiDidis - previousMonth.lakhpatiDidis) / previousMonth.lakhpatiDidis) * 100
    : 5.8;

  const enterpriseCreationData = filteredTrend.map((month, index) => ({
    month: month.month,
    newEnterprises: Math.round((15000 + index * 2500) * scaleFactor),
  }));

  const seasonalData = [
    { month: 'Apr', income: 72000, enterprises: 180000 },
    { month: 'May', income: 68000, enterprises: 185000 },
    { month: 'Jun', income: 75000, enterprises: 192000 },
    { month: 'Jul', income: 82000, enterprises: 205000 },
    { month: 'Aug', income: 88000, enterprises: 218000 },
    { month: 'Sep', income: 95000, enterprises: 235000 },
    { month: 'Oct', income: 105000, enterprises: 252000 },
    { month: 'Nov', income: 98000, enterprises: 265000 },
    { month: 'Dec', income: 92000, enterprises: 278000 },
    { month: 'Jan', income: 85000, enterprises: 288000 },
    { month: 'Feb', income: 88000, enterprises: 295000 },
    { month: 'Mar', income: 94000, enterprises: 305000 },
  ];

  const digitalAdoptionTrend = filteredTrend.map((month, index) => ({
    month: month.month,
    registered: Math.round((650000 + index * 16000) * scaleFactor),
    active: Math.round((420000 + index * 13000) * scaleFactor),
  }));

  if (isLoading) {
    return (
      <div>
        <FilterBar />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <SkeletonChart /><SkeletonChart />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <SkeletonChart /><SkeletonChart />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <SkeletonChart /><SkeletonChart />
        </div>
        <SkeletonCard />
      </div>
    );
  }

  return (
    <div>
      <FilterBar />

      {/* Page header with FY toggle */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold">Time-Based Trends</h2>
          <p className="text-sm text-muted-foreground">FY 2025-26 program movement</p>
        </div>
        <FYComparisonToggle value={showPreviousFY} onChange={setShowPreviousFY} />
      </div>

      {/* Top KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <PremiumKPICard
          title="Monthly Income Growth"
          value={`+${incomeGrowth.toFixed(1)}%`}
          change={0.8}
          status="success"
          tooltip={{ formula: '(Current Month Income − Previous Month Income) / Previous Month Income × 100', source: 'DAR App', lastUpdated: '27 Apr 2026' }}
          icon={<TrendingUp className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="Monthly Lakhpati Growth"
          value={`+${lakhpatiGrowth.toFixed(1)}%`}
          change={1.2}
          status="success"
          tooltip={{ formula: '(Current Month Lakhpati Didis − Previous Month) / Previous Month × 100', source: 'LokOS App', lastUpdated: '27 Apr 2026' }}
          icon={<Users className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="New Enterprises (This Month)"
          value={formatNumber(Math.round(42500 * scaleFactor))}
          change={8.5}
          status="success"
          tooltip={{ formula: 'Count of new enterprises registered in the current month', source: 'DAR App', lastUpdated: '27 Apr 2026' }}
          icon={<Briefcase className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="YoY Growth Rate"
          value="+24.8%"
          status="success"
          tooltip={{ formula: '(Current FY Total − Previous FY Total) / Previous FY Total × 100', source: 'LokOS App', lastUpdated: '27 Apr 2026' }}
          icon={<BarChart2 className="w-4 h-4" />}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Income Trend */}
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Average Income Trend</h3>
          <p className="text-sm text-muted-foreground mb-4">Monthly average income movement</p>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" allowDuplicatedCategory={false} />
              <YAxis tickFormatter={(value) => formatIndianCurrency(value)} />
              <Tooltip formatter={(value: number) => [formatIndianCurrency(value), 'Income']} />
              <Legend />
              <Line
                data={filteredTrend}
                type="monotone"
                dataKey="income"
                stroke="var(--color-success)"
                strokeWidth={3}
                name="FY 2025-26"
                dot={{ r: 4 }}
              />
              {showPreviousFY && (
                <Line
                  data={filteredPrevTrend}
                  type="monotone"
                  dataKey="income"
                  stroke="#94a3b8"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  name="FY 2024-25"
                  dot={{ r: 3 }}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Lakhpati Achievement Trend */}
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Lakhpati Achievement Trend</h3>
          <p className="text-sm text-muted-foreground mb-4">Cumulative Lakhpati Didis growth</p>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" allowDuplicatedCategory={false} />
              <YAxis tickFormatter={(value) => `${(value / 1000)}K`} />
              <Tooltip formatter={(value: number) => [formatNumber(value), '']} />
              <Legend />
              <Area
                data={filteredTrend}
                type="monotone"
                dataKey="lakhpatiDidis"
                stroke="var(--color-success)"
                fill="var(--color-success-light)"
                name="FY 2025-26"
              />
              {showPreviousFY && (
                <Area
                  data={filteredPrevTrend}
                  type="monotone"
                  dataKey="lakhpatiDidis"
                  stroke="#94a3b8"
                  fill="#f1f5f9"
                  strokeDasharray="5 5"
                  name="FY 2024-25"
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Credit Mobilization Trend */}
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Credit Mobilization Trend</h3>
          <p className="text-sm text-muted-foreground mb-4">Total credit mobilized over time</p>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={filteredTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis tickFormatter={(value) => `₹${(value / 10000000000).toFixed(0)}K Cr`} />
              <Tooltip formatter={(value: number) => [formatIndianCurrency(value), 'Credit']} />
              <Legend />
              <Area
                type="monotone"
                dataKey="credit"
                stroke="var(--color-info)"
                fill="var(--color-info-light)"
                name="Total Credit"
              />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Enterprise Creation Rate */}
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Enterprise Creation Rate</h3>
          <p className="text-sm text-muted-foreground mb-4">New enterprises created each month</p>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={enterpriseCreationData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis tickFormatter={(value) => `${(value / 1000)}K`} />
              <Tooltip formatter={(value: number) => [formatNumber(value), 'New Enterprises']} />
              <Bar dataKey="newEnterprises" fill="var(--color-purple)" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Seasonal Performance */}
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Seasonal Performance Index</h3>
          <p className="text-sm text-muted-foreground mb-4">Income and enterprise activity by month</p>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={seasonalData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis yAxisId="left" tickFormatter={(value) => formatIndianCurrency(value)} />
              <YAxis yAxisId="right" orientation="right" tickFormatter={(value) => `${(value / 1000)}K`} />
              <Tooltip />
              <Legend />
              <Line yAxisId="left" type="monotone" dataKey="income" stroke="var(--color-success)" strokeWidth={2} name="Avg Income" />
              <Line yAxisId="right" type="monotone" dataKey="enterprises" stroke="var(--color-purple)" strokeWidth={2} name="Active Enterprises" />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Digital App Adoption Trend */}
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Digital App Adoption Trend</h3>
          <p className="text-sm text-muted-foreground mb-4">Mela App registration and active usage</p>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={digitalAdoptionTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis tickFormatter={(value) => `${(value / 1000)}K`} />
              <Tooltip formatter={(value: number) => [formatNumber(value), 'Users']} />
              <Legend />
              <Line type="monotone" dataKey="registered" stroke="var(--color-info)" strokeWidth={2} name="Registered" />
              <Line type="monotone" dataKey="active" stroke="var(--color-success)" strokeWidth={2} name="Active" />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Quarterly Summary */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4">FY 2025-26 Quarterly Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { label: 'Q1 (Apr–Jun)', value: '578K' },
            { label: 'Q2 (Jul–Sep)', value: '685K' },
            { label: 'Q3 (Oct–Dec)', value: '808K' },
            { label: 'Q4 (Jan–Mar)', value: '945K' },
          ].map(({ label, value }) => (
            <div key={label}>
              <h4 className="text-sm text-muted-foreground mb-2">{label}</h4>
              <p className="text-2xl font-semibold">{value}</p>
              <p className="text-sm text-muted-foreground mt-1">Lakhpati Didis</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
