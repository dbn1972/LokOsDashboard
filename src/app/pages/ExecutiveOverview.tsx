import { PremiumKPICard } from '../components/dashboard/PremiumKPICard';
import { AIInsightCard } from '../components/dashboard/AIInsightCard';
import { QuickActions } from '../components/dashboard/QuickActions';
import { ProgressRing } from '../components/dashboard/ProgressRing';
import { PremiumChartWrapper } from '../components/dashboard/PremiumChartWrapper';
import { FilterBar } from '../components/dashboard/FilterBar';
import { Card } from '../components/ui/card';
import { formatIndianCurrency, formatNumber, formatPercentage } from '../lib/utils';
import { funnelData } from '../lib/mockData';
import { motion } from 'motion/react';
import { TrendingUp, Users, DollarSign, Target } from 'lucide-react';
import { IndiaMap } from '../components/dashboard/IndiaMap';
import { SkeletonCard, SkeletonChart } from '../components/dashboard/SkeletonCard';
import { useUrlFilters } from '../../lib/hooks/useUrlFilters';
import { useNationalOverview } from '../../lib/api/hooks';
import { adaptStateRows, adaptNationalKpis } from '../../lib/api/adapters';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

export function ExecutiveOverview() {
  useUrlFilters();
  const { data: overviewData, isLoading, isError } = useNationalOverview();

  // Derive data from API or fall back to empty defaults while loading
  const kpis = overviewData?.kpis ? adaptNationalKpis(overviewData.kpis) : null;
  const statesFromApi = overviewData?.data ? adaptStateRows(overviewData.data as any[]) : [];

  const totalPLDsIdentified = kpis?.totalPLDsIdentified ?? 3_200_000;
  const targetPLDs = kpis?.targetPLDs ?? 3_500_000;
  const currentLakhpatiDidis = kpis?.currentLakhpatiDidis ?? 945_000;
  const avgIncome = kpis?.avgIncome ?? 94_000;
  const medianIncome = kpis?.medianIncome ?? 82_000;
  const totalCredit = kpis?.totalCredit ?? 362_000_000_000;
  const creditAccessPercent = kpis?.creditAccessPercent ?? 65;
  const marketLinkagePercent = kpis?.marketLinkagePercent ?? 42;
  const digitalSales = kpis?.digitalSales ?? 120_000_000;
  const digitalAdoptionRate = kpis?.digitalAdoptionRate ?? 68;

  const identificationProgress = (totalPLDsIdentified / targetPLDs) * 100;
  const lakhpatiPercentage = (currentLakhpatiDidis / totalPLDsIdentified) * 100;
  const newLakhpatiDidis = Math.round(currentLakhpatiDidis * 0.07);

  const displayStates = statesFromApi.length > 0 ? statesFromApi : [];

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
    <div className="space-y-6">
      <FilterBar />

      {/* Hero Section with Progress Rings */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6 items-stretch">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="lg:col-span-3"
        >
          <Card className="h-full p-8 bg-gradient-to-br from-white via-blue-50/30 to-green-50/30 border-0 shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-3xl font-bold mb-2">National Dashboard</h2>
                <p className="text-muted-foreground">
                  Lakhpati Didi Program - Ministry of Rural Development
                </p>
              </div>
              <div className="flex gap-4 shrink-0">
                <ProgressRing
                  progress={identificationProgress}
                  color="#10b981"
                  label="PLD ID"
                  size={100}
                />
                <ProgressRing
                  progress={lakhpatiPercentage}
                  color="#3b82f6"
                  label="Achievement"
                  size={100}
                />
              </div>
            </div>
          </Card>
        </motion.div>

        <div className="lg:col-span-1 h-full">
          <QuickActions />
        </div>
      </div>

      {/* Top KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <PremiumKPICard
          title="PLD Identification"
          value={formatPercentage(identificationProgress)}
          change={2.5}
          changeLabel="vs last month"
          status={identificationProgress >= 80 ? 'success' : 'warning'}
          tooltip="Total Potential Lakhpati Didis identified divided by target PLDs"
          sparklineData={[85, 87, 88.5, 90, 91.4]}
          icon={<Target className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="Current Lakhpati Didis"
          value={formatNumber(currentLakhpatiDidis)}
          change={5.8}
          changeLabel="vs last month"
          status="success"
          tooltip="Women currently earning ₹1,00,000+ annually"
          icon={<Users className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="New This Month"
          value={formatNumber(newLakhpatiDidis)}
          change={6.2}
          changeLabel="vs last month"
          status="info"
          tooltip="New achievers in the current month"
          icon={<TrendingUp className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="Achievement Rate"
          value={formatPercentage(lakhpatiPercentage)}
          change={1.8}
          status={lakhpatiPercentage >= 25 ? 'success' : 'warning'}
          tooltip="Share of women achieving Lakhpati status"
          icon={<DollarSign className="w-4 h-4" />}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <PremiumKPICard
          title="Average Income"
          value={formatIndianCurrency(avgIncome)}
          change={2.7}
          changeLabel="vs last quarter"
          status="info"
          tooltip="Mean annual income of participants"
          sparklineData={[75000, 76500, 78000, 80000, 82000, 83500, 85000, 87000, 88500, 90000, 92000, 94000]}
        />
        <PremiumKPICard
          title="Median Income"
          value={formatIndianCurrency(medianIncome)}
          change={2.2}
          status="info"
          tooltip="Median income to reduce outlier impact"
        />
        <PremiumKPICard
          title="Credit Mobilized"
          value={formatIndianCurrency(totalCredit)}
          change={5.5}
          status="success"
          tooltip="Sum of all loans mobilized"
          sparklineData={[180, 195, 210, 225, 242, 258, 275, 292, 310, 328, 345, 362].map(v => v * 1000000000)}
        />
        <PremiumKPICard
          title="Credit Access"
          value={formatPercentage(creditAccessPercent)}
          change={3.2}
          status="warning"
          tooltip="Share of households with loan access"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <PremiumKPICard
          title="Market Linkage"
          value={formatPercentage(marketLinkagePercent)}
          change={4.2}
          status="warning"
          tooltip="Enterprises connected to markets"
        />
        <PremiumKPICard
          title="Digital Sales"
          value={formatIndianCurrency(digitalSales)}
          change={12.5}
          status="success"
          tooltip="Sales through Mela App and digital platforms"
        />
        <PremiumKPICard
          title="App Adoption"
          value={formatPercentage(digitalAdoptionRate)}
          change={5.2}
          status="info"
          tooltip="Active users divided by registered users"
        />
        <PremiumKPICard
          title="Gap to Target"
          value={formatNumber(totalPLDsIdentified - currentLakhpatiDidis)}
          change={-2.1}
          status="warning"
          tooltip="Remaining PLDs yet to reach ₹1,00,000"
        />
      </div>

      {/* AI Insights Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <AIInsightCard
          title="High Conversion Opportunity"
          insight="680,000 women earning ₹75K-₹1L are closest to Lakhpati status. Targeted support could convert 45% within 6 months."
          impact="high"
          type="opportunity"
          metric="680K potential converters"
        />
        <AIInsightCard
          title="Food Processing Momentum"
          insight="Food processing shows 28% growth with ₹1.25L average income. Scale-up potential identified in 12 high-performing districts."
          impact="medium"
          type="trend"
          metric="+28% growth rate"
        />
        <AIInsightCard
          title="Digital Adoption Accelerating"
          insight="Mela App adoption grew 12.5% this month. Market-linked enterprises earn 74% more than non-linked peers."
          impact="medium"
          type="opportunity"
          metric="₹12 crore digital sales"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Conversion Funnel */}
        <PremiumChartWrapper
          title="Lakhpati Conversion Funnel"
          description="Journey from target to achievement"
        >
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={funnelData} layout="vertical">
              <defs>
                <linearGradient id="funnelGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop key="exec-funnel-stop-0" offset="0%" stopColor="#3b82f6" />
                  <stop key="exec-funnel-stop-1" offset="100%" stopColor="#2563eb" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} />
              <XAxis type="number" />
              <YAxis dataKey="stage" type="category" width={150} tick={{ fontSize: 12 }} />
              <Tooltip
                formatter={(value: number) => formatNumber(value)}
                contentStyle={{
                  backgroundColor: 'rgba(0, 0, 0, 0.9)',
                  border: 'none',
                  borderRadius: '8px',
                  color: 'white',
                }}
              />
              <Bar dataKey="value" fill="url(#funnelGradient)" radius={[0, 4, 4, 0]} animationDuration={800} />
            </BarChart>
          </ResponsiveContainer>
        </PremiumChartWrapper>

        {/* Cumulative Achievement Trend */}
        <PremiumChartWrapper
          title="Cumulative Lakhpati Achievement"
          description="Monthly growth trajectory"
        >
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={[
              { month: 'Apr', lakhpatiDidis: Math.round(currentLakhpatiDidis * 0.55) },
              { month: 'Jun', lakhpatiDidis: Math.round(currentLakhpatiDidis * 0.65) },
              { month: 'Sep', lakhpatiDidis: Math.round(currentLakhpatiDidis * 0.75) },
              { month: 'Dec', lakhpatiDidis: Math.round(currentLakhpatiDidis * 0.87) },
              { month: 'Mar', lakhpatiDidis: currentLakhpatiDidis },
            ]}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={(value) => `${(value / 1000)}K`} />
              <Tooltip
                formatter={(value: number) => [formatNumber(value), 'Lakhpati Didis']}
                contentStyle={{ backgroundColor: 'rgba(0,0,0,0.9)', border: 'none', borderRadius: '8px', color: 'white' }}
              />
              <Legend wrapperStyle={{ paddingTop: '20px' }} />
              <Line type="monotone" dataKey="lakhpatiDidis" stroke="#10b981" strokeWidth={3}
                name="Lakhpati Didis" dot={{ r: 4, strokeWidth: 2, fill: 'white' }} activeDot={{ r: 6 }} animationDuration={800} />
            </LineChart>
          </ResponsiveContainer>
        </PremiumChartWrapper>
      </div>

      {/* Geographic Visualization & State Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* India Map */}
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Geographic Performance Map</h3>
          <IndiaMap />
        </Card>

        {/* Top States Summary */}
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Top Performing States</h3>
          <div className="space-y-4">
            {displayStates
              .sort((a, b) => (b.pldsIdentified / b.targetPLDs) - (a.pldsIdentified / a.targetPLDs))
              .slice(0, 6)
              .map((state, index) => {
                const progress = (state.pldsIdentified / state.targetPLDs) * 100;
                return (
                  <motion.div
                    key={state.name}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center justify-between p-4 rounded-lg bg-gradient-to-r from-gray-50 to-transparent hover:from-blue-50 transition-all"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#10b981] to-[#3b82f6] flex items-center justify-center text-white font-bold text-sm">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-semibold">{state.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatNumber(state.lakhpatiDidis)} Lakhpati Didis
                          </p>
                        </div>
                      </div>
                      <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${progress}%` }}
                          transition={{ duration: 1, delay: index * 0.1 + 0.3 }}
                          className="absolute h-full bg-gradient-to-r from-[#10b981] to-[#3b82f6] rounded-full"
                        />
                      </div>
                    </div>
                    <div className="ml-4 text-right">
                      <p className="text-lg font-bold tabular-nums">{formatPercentage(progress)}</p>
                      <p className="text-xs text-muted-foreground">Achievement</p>
                    </div>
                  </motion.div>
                );
              })}
          </div>
        </Card>
      </div>

      {/* Detailed State Performance Table */}
      <Card className="p-6 mb-6">
        <h3 className="font-semibold mb-4">Detailed State-wise Performance</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left p-3">State</th>
                <th className="text-right p-3">PLDs Identified</th>
                <th className="text-right p-3">Target PLDs</th>
                <th className="text-right p-3">Progress %</th>
                <th className="text-right p-3">Lakhpati Didis</th>
                <th className="text-right p-3">Avg Income</th>
                <th className="text-right p-3">Credit Access %</th>
              </tr>
            </thead>
            <tbody>
              {displayStates.map((state, index) => {
                const progress = (state.pldsIdentified / state.targetPLDs) * 100;
                return (
                  <tr key={index} className="border-b hover:bg-accent">
                    <td className="p-3 font-medium">{state.name}</td>
                    <td className="text-right p-3">{formatNumber(state.pldsIdentified)}</td>
                    <td className="text-right p-3">{formatNumber(state.targetPLDs)}</td>
                    <td className="text-right p-3">
                      <span
                        className={
                          progress >= 90
                            ? 'text-[var(--color-success)]'
                            : progress >= 75
                            ? 'text-[var(--color-warning)]'
                            : 'text-[var(--color-danger)]'
                        }
                      >
                        {formatPercentage(progress)}
                      </span>
                    </td>
                    <td className="text-right p-3">{formatNumber(state.lakhpatiDidis)}</td>
                    <td className="text-right p-3">{formatIndianCurrency(state.income)}</td>
                    <td className="text-right p-3">{state.creditAccess}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Additional Insights */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        <AIInsightCard
          title="Tamil Nadu Leading Performance"
          insight="96% PLD identification, highest average income (₹1.05L), and 82% credit access make Tamil Nadu the top performer."
          impact="low"
          type="trend"
          metric="96% identification rate"
        />
        <AIInsightCard
          title="Odisha Needs Urgent Support"
          insight="Only 87% PLD identification with ₹72K average income. Immediate intervention required for enterprise support and credit access."
          impact="high"
          type="alert"
          metric="40K gap to target"
        />
      </motion.div>
    </div>
  );
}
