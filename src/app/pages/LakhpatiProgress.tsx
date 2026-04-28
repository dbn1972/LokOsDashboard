import { PremiumKPICard } from '../components/dashboard/PremiumKPICard';
import { AIInsightCard } from '../components/dashboard/AIInsightCard';
import { PremiumChartWrapper } from '../components/dashboard/PremiumChartWrapper';
import { FilterBar } from '../components/dashboard/FilterBar';
import { GeoBreadcrumb } from '../components/dashboard/GeoBreadcrumb';
import { Card } from '../components/ui/card';
import { formatNumber, formatPercentage } from '../lib/utils';
import { funnelData } from '../lib/mockData';
import { motion } from 'motion/react';
import { Target, TrendingUp, Users, Clock, Award, AlertTriangle } from 'lucide-react';
import { SkeletonCard, SkeletonChart } from '../components/dashboard/SkeletonCard';
import { useUrlFilters } from '../../lib/hooks/useUrlFilters';
import { useNationalOverview } from '../../lib/api/hooks';
import { adaptNationalKpis } from '../../lib/api/adapters';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, Cell,
} from 'recharts';

export function LakhpatiProgress() {
  useUrlFilters();
  const { data: overviewData, isLoading } = useNationalOverview();

  const kpis = overviewData?.kpis ? adaptNationalKpis(overviewData.kpis) : null;
  const totalPLDsIdentified = kpis?.totalPLDsIdentified ?? 3_200_000;
  const targetPLDs = kpis?.targetPLDs ?? 3_500_000;
  const currentLakhpatiDidis = kpis?.currentLakhpatiDidis ?? 945_000;
  const cumulativeLakhpatiDidis = kpis?.cumulativeLakhpatiDidis ?? 1_250_000;
  const identificationProgress = (totalPLDsIdentified / targetPLDs) * 100;
  const achievementRate = (currentLakhpatiDidis / totalPLDsIdentified) * 100;
  const newLakhpatiDidis = Math.round(currentLakhpatiDidis * 0.07);

  const cohortData = [
    { quarters: '< 2 Quarters', count: 125000 },
    { quarters: '2-4 Quarters', count: 285000 },
    { quarters: '4-6 Quarters', count: 320000 },
    { quarters: '6-8 Quarters', count: 165000 },
    { quarters: '> 8 Quarters', count: 50000 },
  ];

  const colors = ['var(--color-success)', 'var(--color-info)', 'var(--color-warning)', 'var(--color-danger)', 'var(--color-purple)'];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <FilterBar />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <SkeletonCard /><SkeletonCard /><SkeletonCard />
          <SkeletonCard /><SkeletonCard /><SkeletonCard />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SkeletonChart /><SkeletonChart />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <SkeletonCard /><SkeletonCard /><SkeletonCard />
        </div>
      </div>
    );
  }

  return (
    <div>
      <FilterBar />
      <GeoBreadcrumb />

      {/* Top KPIs — 6 cards in 2 rows of 3 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
        <PremiumKPICard
          title="PLD Identification"
          value={formatPercentage(identificationProgress)}
          change={2.5}
          changeLabel="vs last month"
          status={identificationProgress >= 80 ? 'success' : 'warning'}
          tooltip="PLDs Identified / Target PLDs"
          sparklineData={[85, 87, 88.5, 90, 91.4]}
          icon={<Target className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="Current Lakhpati Didis"
          value={formatNumber(currentLakhpatiDidis)}
          change={5.8}
          changeLabel="vs last month"
          status="success"
          tooltip="Women with current annual income ≥ ₹1,00,000"
          icon={<Users className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="Cumulative Achievement"
          value={formatNumber(cumulativeLakhpatiDidis)}
          change={4.2}
          status="success"
          tooltip="Total women who ever crossed ₹1,00,000"
          icon={<Award className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="New This Month"
          value={formatNumber(newLakhpatiDidis)}
          change={6.2}
          changeLabel="vs last month"
          status="info"
          tooltip="Count of new achievers in current month"
          icon={<TrendingUp className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="Achievement Rate"
          value={formatPercentage(achievementRate)}
          change={1.8}
          status={achievementRate >= 25 ? 'success' : 'warning'}
          tooltip={{ formula: 'Current Lakhpati Didis / Total PLDs Identified × 100', source: 'LokOS App', lastUpdated: '27 Apr 2026' }}
          icon={<Clock className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="Non-Lakhpati Gap"
          value={formatNumber(totalPLDsIdentified - currentLakhpatiDidis)}
          change={-2.1}
          changeLabel="improvement"
          status={
            totalPLDsIdentified - currentLakhpatiDidis > 1000000
              ? 'danger'
              : totalPLDsIdentified - currentLakhpatiDidis > 500000
              ? 'warning'
              : 'success'
          }
          tooltip={{ formula: 'Total PLDs Identified − Current Lakhpati Didis', source: 'LokOS App', lastUpdated: '27 Apr 2026', description: 'PLDs yet to achieve ₹1,00,000 annual income' }}
          icon={<AlertTriangle className="w-4 h-4" />}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Conversion Funnel */}
        <PremiumChartWrapper
          title="Lakhpati Conversion Funnel"
          description="Journey from target to achievement"
        >
          <ResponsiveContainer width="100%" height={350} key="progress-funnel-chart">
            <BarChart data={funnelData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} />
              <XAxis type="number" tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`} />
              <YAxis dataKey="stage" type="category" width={180} tick={{ fontSize: 12 }} />
              <Tooltip
                formatter={(value: number) => [formatNumber(value), 'Count']}
                labelFormatter={(label) => `Stage: ${label}`}
                contentStyle={{
                  backgroundColor: 'rgba(0, 0, 0, 0.9)',
                  border: 'none',
                  borderRadius: '8px',
                  color: 'white',
                }}
              />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} animationDuration={800}>
                {funnelData.map((entry, index) => (
                  <Cell key={`progress-funnel-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </PremiumChartWrapper>

        {/* Time to Achievement Cohort Chart */}
        <PremiumChartWrapper
          title="Time to Achieve Lakhpati Status"
          description="Distribution by quarters taken"
        >
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={cohortData}>
              <defs>
                <linearGradient id="cohortGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop key="cohort-stop-0" offset="0%" stopColor="#3b82f6" />
                  <stop key="cohort-stop-1" offset="100%" stopColor="#2563eb" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} />
              <XAxis dataKey="quarters" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={(value) => `${(value / 1000)}K`} />
              <Tooltip
                formatter={(value: number) => [formatNumber(value), 'Women']}
                contentStyle={{
                  backgroundColor: 'rgba(0, 0, 0, 0.9)',
                  border: 'none',
                  borderRadius: '8px',
                  color: 'white',
                }}
              />
              <Bar dataKey="count" fill="url(#cohortGradient)" radius={[4, 4, 0, 0]} animationDuration={800} />
            </BarChart>
          </ResponsiveContainer>
        </PremiumChartWrapper>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Cohort chart only — new achievers chart removed (requires quarterly income API) */}
        <PremiumChartWrapper title="Time to Achieve Lakhpati Status" description="Distribution by quarters taken">
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={cohortData}>
              <defs>
                <linearGradient id="cohortGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop key="cohort-stop-0" offset="0%" stopColor="#3b82f6" />
                  <stop key="cohort-stop-1" offset="100%" stopColor="#2563eb" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} />
              <XAxis dataKey="quarters" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={(value) => `${(value / 1000)}K`} />
              <Tooltip formatter={(value: number) => [formatNumber(value), 'Women']}
                contentStyle={{ backgroundColor: 'rgba(0,0,0,0.9)', border: 'none', borderRadius: '8px', color: 'white' }} />
              <Bar dataKey="count" fill="url(#cohortGradient)" radius={[4, 4, 0, 0]} animationDuration={800} />
            </BarChart>
          </ResponsiveContainer>
        </PremiumChartWrapper>

        <PremiumChartWrapper title="Cumulative Progress" description="Current vs cumulative Lakhpati Didis">
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={[
              { label: 'Q1', current: Math.round(currentLakhpatiDidis * 0.55), cumulative: Math.round(cumulativeLakhpatiDidis * 0.46) },
              { label: 'Q2', current: Math.round(currentLakhpatiDidis * 0.72), cumulative: Math.round(cumulativeLakhpatiDidis * 0.62) },
              { label: 'Q3', current: Math.round(currentLakhpatiDidis * 0.86), cumulative: Math.round(cumulativeLakhpatiDidis * 0.74) },
              { label: 'Q4', current: currentLakhpatiDidis, cumulative: cumulativeLakhpatiDidis },
            ]}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} />
              <XAxis dataKey="label" />
              <YAxis tickFormatter={(v) => `${(v / 1000)}K`} />
              <Tooltip formatter={(v: number) => [formatNumber(v), '']}
                contentStyle={{ backgroundColor: 'rgba(0,0,0,0.9)', border: 'none', borderRadius: '8px', color: 'white' }} />
              <Legend />
              <Line type="monotone" dataKey="current" stroke="#10b981" strokeWidth={3} name="Current Lakhpati Didis" dot={{ r: 4 }} />
              <Line type="monotone" dataKey="cumulative" stroke="#3b82f6" strokeWidth={2} strokeDasharray="5 5" name="Cumulative (Ever Achieved)" dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </PremiumChartWrapper>
      </div>

      {/* Key Metrics Breakdown */}
      <Card className="p-6 mb-6 border-l-4 border-l-[var(--color-info)] shadow-lg">
        <h3 className="font-semibold mb-6">Achievement Metrics Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="p-4 rounded-lg bg-gradient-to-br from-gray-50 to-transparent"
          >
            <h4 className="text-sm text-muted-foreground mb-2">Identification</h4>
            <p className="text-3xl font-bold tabular-nums">{formatNumber(totalPLDsIdentified)}</p>
            <p className="text-sm text-muted-foreground mt-2">
              of {formatNumber(targetPLDs)} target ({formatPercentage(identificationProgress)})
            </p>
            <div className="mt-3 h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${identificationProgress}%` }}
                transition={{ duration: 1, delay: 0.3 }}
                className="h-full bg-gradient-to-r from-[#3b82f6] to-[#2563eb]"
              />
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-4 rounded-lg bg-gradient-to-br from-green-50 to-transparent"
          >
            <h4 className="text-sm text-muted-foreground mb-2">Current Achievement</h4>
            <p className="text-3xl font-bold tabular-nums text-[var(--color-success)]">
              {formatNumber(currentLakhpatiDidis)}
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Active Lakhpati Didis earning ₹1L+
            </p>
            <div className="mt-3 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[var(--color-success)]" />
              <span className="text-sm font-semibold text-[var(--color-success)]">+5.8% growth</span>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="p-4 rounded-lg bg-gradient-to-br from-amber-50 to-transparent"
          >
            <h4 className="text-sm text-muted-foreground mb-2">Gap to Target</h4>
            <p className="text-3xl font-bold tabular-nums text-[var(--color-warning)]">
              {formatNumber(totalPLDsIdentified - currentLakhpatiDidis)}
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              PLDs yet to reach ₹1,00,000
            </p>
            <p className="text-xs text-[var(--color-warning)] mt-3 font-semibold">
              {formatPercentage(100 - achievementRate)} remaining
            </p>
          </motion.div>
        </div>
      </Card>

      {/* AI Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <AIInsightCard
          title="Fast Achievers"
          insight="32% of women achieved Lakhpati status in under 4 quarters. Food processing and tailoring led with 65% fast-track rate."
          impact="high"
          type="opportunity"
          metric="32% fast achievers"
        />
        <AIInsightCard
          title="Acceleration Needed"
          insight="165K women taking 6-8 quarters. Credit access improvement could reduce time-to-achievement by 2 quarters on average."
          impact="medium"
          type="alert"
          metric="2 quarters reduction potential"
        />
        <AIInsightCard
          title="New Achiever Momentum"
          insight="67K new Lakhpati Didis this month, 12% above target. Consistent acceleration for 4 consecutive months."
          impact="low"
          type="trend"
          metric="+12% above target"
        />
      </div>
    </div>
  );
}
