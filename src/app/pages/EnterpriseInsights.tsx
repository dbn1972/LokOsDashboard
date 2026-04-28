import { PremiumKPICard } from '../components/dashboard/PremiumKPICard';
import { AIInsightCard } from '../components/dashboard/AIInsightCard';
import { PremiumChartWrapper } from '../components/dashboard/PremiumChartWrapper';
import { FilterBar } from '../components/dashboard/FilterBar';
import { Card } from '../components/ui/card';
import { formatIndianCurrency, formatNumber, formatPercentage } from '../lib/utils';
import { applyEnterpriseFilter, computeFilterScaleFactor } from '../lib/filterUtils';
import { useFilters } from '../../lib/context/FilterContext';
import { motion } from 'motion/react';
import { Briefcase, TrendingUp, Award, Factory } from 'lucide-react';
import { SkeletonCard, SkeletonChart, SkeletonTable } from '../components/dashboard/SkeletonCard';
import { useUrlFilters } from '../../lib/hooks/useUrlFilters';
import { useLivelihood } from '../../lib/api/hooks';
import { adaptLivehoodRows } from '../../lib/api/adapters';
import {
  BarChart, Bar, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, ZAxis, Cell, Treemap,
} from 'recharts';

export function EnterpriseInsights() {
  useUrlFilters();
  const { filters } = useFilters();
  const stateCode = filters.state ?? 'UP';
  const { data: livelihoodData, isLoading } = useLivelihood('state', stateCode);

  const scaleFactor = computeFilterScaleFactor(filters);
  const apiEnterprises = livelihoodData?.data ? adaptLivehoodRows(livelihoodData.data as any[]) : [];
  const filteredEnterprises = applyEnterpriseFilter(
    apiEnterprises.length > 0 ? apiEnterprises : [], filters.enterprise
  );

  const farmEnterprises = 68;
  const nonFarmEnterprises = 45;
  const topSector = filteredEnterprises.length > 0
    ? filteredEnterprises.reduce((a, b) => a.avgIncome > b.avgIncome ? a : b).category
    : 'Animal Husbandry';
  const avgGrowth = filteredEnterprises.length > 0
    ? filteredEnterprises.reduce((s, e) => s + e.growth, 0) / filteredEnterprises.length
    : 18.5;

  const scatterData = filteredEnterprises.map((item) => ({
    name: item.category, income: item.avgIncome, growth: item.growth, count: item.count / 1000,
  }));
  const treemapData = filteredEnterprises.map((item) => ({
    name: item.category, size: item.count * item.avgIncome, count: item.count, avgIncome: item.avgIncome,
  }));
  const colors = ['var(--color-success)', 'var(--color-info)', 'var(--color-warning)', 'var(--color-purple)', '#22c55e', '#3b82f6', '#f59e0b', '#ec4899'];
  const CustomTreemapContent = (props: any) => {
    const { x, y, width, height, index, name } = props;
    return (
      <g>
        <rect x={x} y={y} width={width} height={height}
          style={{ fill: colors[index % colors.length], stroke: '#fff', strokeWidth: 2 }} />
        {width > 80 && height > 40 && (
          <text x={x + width / 2} y={y + height / 2} textAnchor="middle" fill="#fff" fontSize={12} fontWeight="bold">{name}</text>
        )}
      </g>
    );
  };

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
        <SkeletonTable />
      </div>
    );
  }

  return (
    <div>
      <FilterBar />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <PremiumKPICard title="Farm Enterprises" value={formatPercentage(farmEnterprises)} change={4.5} status="success"
          tooltip="Households with farm enterprises / total households" icon={<Briefcase className="w-4 h-4" />} />
        <PremiumKPICard title="Non-Farm Enterprises" value={formatPercentage(nonFarmEnterprises)} change={6.2} status="info"
          tooltip="Households with non-farm enterprises / total households" icon={<Factory className="w-4 h-4" />} />
        <PremiumKPICard title="Top Sector" value={topSector} status="success"
          tooltip="Highest income livelihood category" icon={<Award className="w-4 h-4" />} />
        <PremiumKPICard title="Enterprise Growth" value={`+${avgGrowth.toFixed(1)}%`} change={3.2} status="success"
          tooltip="Average livelihood income growth" sparklineData={[12, 14, 15, 16.5, avgGrowth]}
          icon={<TrendingUp className="w-4 h-4" />} />
      </div>
      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Enterprise Treemap */}
        <PremiumChartWrapper
          title="Enterprise Categories by Total Income"
          description="Size represents total income generated"
        >
          <ResponsiveContainer width="100%" height={350}>
            <Treemap
              data={treemapData}
              dataKey="size"
              aspectRatio={4 / 3}
              stroke="#fff"
              content={<CustomTreemapContent />}
            >
              <Tooltip
                content={({ payload }) => {
                  if (payload && payload[0]) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-black/90 border-none rounded-lg p-3 shadow-xl text-white">
                        <p className="font-semibold mb-1">{data.name}</p>
                        <p className="text-sm text-gray-300">Count: {formatNumber(data.count)}</p>
                        <p className="text-sm text-gray-300">Avg Income: {formatIndianCurrency(data.avgIncome)}</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
            </Treemap>
          </ResponsiveContainer>
        </PremiumChartWrapper>

        {/* Average Income by Type */}
        <PremiumChartWrapper
          title="Average Income by Enterprise Type"
          description="Comparison across enterprise categories"
        >
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={filteredEnterprises}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} />
              <XAxis dataKey="category" angle={-15} textAnchor="end" height={100} tick={{ fontSize: 11 }} />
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
              <Bar dataKey="avgIncome" radius={[4, 4, 0, 0]} animationDuration={800}>
                {filteredEnterprises.map((entry, index) => (
                  <Cell key={`ent-inc-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </PremiumChartWrapper>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Income vs Growth Scatter */}
        <PremiumChartWrapper
          title="Income vs Growth vs Scale"
          description="Bubble size represents enterprise count"
        >
          <ResponsiveContainer width="100%" height={350}>
            <ScatterChart>
              <defs>
                <linearGradient id="scatterGradient" x1="0" y1="0" x2="1" y2="1">
                  <stop key="ent-scatter-stop-0" offset="0%" stopColor="#3b82f6" />
                  <stop key="ent-scatter-stop-1" offset="100%" stopColor="#2563eb" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} />
              <XAxis
                type="number"
                dataKey="income"
                name="Average Income"
                tickFormatter={(value) => `₹${(value / 1000)}K`}
                tick={{ fontSize: 11 }}
              />
              <YAxis type="number" dataKey="growth" name="Growth Rate" unit="%" />
              <ZAxis type="number" dataKey="count" range={[50, 500]} />
              <Tooltip
                cursor={{ strokeDasharray: '3 3' }}
                content={({ payload }) => {
                  if (payload && payload[0]) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-black/90 border-none rounded-lg p-3 shadow-xl text-white">
                        <p className="font-semibold mb-1">{data.name}</p>
                        <p className="text-sm text-gray-300">Income: {formatIndianCurrency(data.income)}</p>
                        <p className="text-sm text-gray-300">Growth: {data.growth}%</p>
                        <p className="text-sm text-gray-300">Count: {formatNumber(data.count * 1000)}</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Scatter data={scatterData} fill="url(#scatterGradient)" />
            </ScatterChart>
          </ResponsiveContainer>
        </PremiumChartWrapper>

        {/* Enterprise Growth Rates */}
        <PremiumChartWrapper
          title="Enterprise Growth Rates"
          description="Year-over-year growth by category"
        >
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={filteredEnterprises} layout="horizontal">
              <defs>
                <linearGradient id="growthGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop key="ent-growth-stop-0" offset="0%" stopColor="#10b981" />
                  <stop key="ent-growth-stop-1" offset="100%" stopColor="#059669" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} />
              <XAxis type="number" unit="%" />
              <YAxis dataKey="category" type="category" width={120} tick={{ fontSize: 11 }} />
              <Tooltip
                formatter={(value: number) => [`${value}%`, 'Growth']}
                contentStyle={{
                  backgroundColor: 'rgba(0, 0, 0, 0.9)',
                  border: 'none',
                  borderRadius: '8px',
                  color: 'white',
                }}
              />
              <Bar dataKey="growth" fill="url(#growthGradient)" radius={[0, 4, 4, 0]} animationDuration={800} />
            </BarChart>
          </ResponsiveContainer>
        </PremiumChartWrapper>
      </div>

      {/* Enterprise Performance Table */}
      <Card className="p-6 mb-6">
        <h3 className="font-semibold mb-4">Enterprise Performance Rankings</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left p-3">Rank</th>
                <th className="text-left p-3">Category</th>
                <th className="text-right p-3">Count</th>
                <th className="text-right p-3">Avg Income</th>
                <th className="text-right p-3">Growth %</th>
                <th className="text-right p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredEnterprises
                .sort((a, b) => b.avgIncome - a.avgIncome)
                .map((enterprise, index) => (
                  <tr key={index} className="border-b hover:bg-accent transition-colors">
                    <td className="p-3 font-semibold text-muted-foreground">{index + 1}</td>
                    <td className="p-3 font-medium">{enterprise.category}</td>
                    <td className="text-right p-3 tabular-nums">{formatNumber(enterprise.count)}</td>
                    <td className="text-right p-3 tabular-nums">{formatIndianCurrency(enterprise.avgIncome)}</td>
                    <td className="text-right p-3 tabular-nums">
                      <span className="text-[var(--color-success)] font-semibold">+{enterprise.growth}%</span>
                    </td>
                    <td className="text-right p-3">
                      <span
                        className={`px-2 py-1 rounded text-xs font-semibold ${
                          enterprise.growth >= 20
                            ? 'bg-[var(--color-success-light)] text-[var(--color-success)]'
                            : enterprise.growth >= 15
                            ? 'bg-[var(--color-info-light)] text-[var(--color-info)]'
                            : 'bg-[var(--color-warning-light)] text-[var(--color-warning)]'
                        }`}
                      >
                        {enterprise.growth >= 20 ? 'High Potential' : enterprise.growth >= 15 ? 'Growing' : 'Moderate'}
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
          title="Food Processing Leader"
          insight="Food processing enterprises generate ₹1.25L average income with 28% growth. Scale-up potential identified in 12 high-performing districts."
          impact="high"
          type="opportunity"
          metric="₹1.25L avg income"
        />
        <AIInsightCard
          title="Non-Farm Expansion"
          insight="Non-farm enterprises growing at 18.5% but represent only 45% of households. Significant untapped potential for enterprise diversification."
          impact="medium"
          type="opportunity"
          metric="45% current penetration"
        />
        <AIInsightCard
          title="Handloom Revival"
          insight="Handloom & Handicrafts show 24% growth with strong market linkage. Digital sales channels could amplify income by 35-40%."
          impact="medium"
          type="trend"
          metric="+24% growth"
        />
      </div>
    </div>
  );
}
