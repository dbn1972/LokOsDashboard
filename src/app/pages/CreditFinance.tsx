import { PremiumKPICard } from '../components/dashboard/PremiumKPICard';
import { AIInsightCard } from '../components/dashboard/AIInsightCard';
import { PremiumChartWrapper } from '../components/dashboard/PremiumChartWrapper';
import { FilterBar } from '../components/dashboard/FilterBar';
import { Card } from '../components/ui/card';
import { formatIndianCurrency, formatNumber, formatPercentage } from '../lib/utils';
import { creditFunnel } from '../lib/mockData';
import { applyPeriodFilter, computeFilterScaleFactor } from '../lib/filterUtils';
import { useFilters } from '../../lib/context/FilterContext';
import { motion } from 'motion/react';
import { CreditCard, TrendingUp, AlertCircle, CheckCircle2, DollarSign } from 'lucide-react';
import {
  BarChart, Bar, LineChart, Line, ScatterChart, Scatter,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell,
} from 'recharts';
import { SkeletonCard, SkeletonChart, SkeletonTable } from '../components/dashboard/SkeletonCard';
import { useUrlFilters } from '../../lib/hooks/useUrlFilters';
import { useNationalOverview, useQuarterlyIncome } from '../../lib/api/hooks';
import { adaptNationalKpis, adaptQuarterlyToMonthly } from '../../lib/api/adapters';

export function CreditFinance() {
  useUrlFilters();
  const { filters } = useFilters();
  const stateCode = filters.state ?? 'UP';
  const { data: overviewData, isLoading: overviewLoading } = useNationalOverview();
  const { data: quarterlyData, isLoading: quarterlyLoading } = useQuarterlyIncome(stateCode);
  const isLoading = overviewLoading || quarterlyLoading;

  const scaleFactor = computeFilterScaleFactor(filters);
  const kpis = overviewData?.kpis ? adaptNationalKpis(overviewData.kpis) : null;
  const apiTrend = quarterlyData?.data ? adaptQuarterlyToMonthly(quarterlyData.data as any[]) : [];
  const filteredTrend = applyPeriodFilter(apiTrend.length > 0 ? apiTrend : [], filters.period ?? filters.quarter);

  const creditAccess = 65;
  const totalCredit = (kpis?.totalCredit ?? 362_000_000_000) * scaleFactor;
  const utilizationRate = 89;
  const overdueRatio = 5.2;
  const creditToIncomeRatio = 1.8;

  const loanTrendData = filteredTrend.map((month) => ({
    month: month.month, credit: month.credit * scaleFactor,
  }));

  const comparisonData = [
    { category: 'Credit-Linked', avgIncome: 112000, growth: 24 },
    { category: 'Non-Credit-Linked', avgIncome: 68000, growth: 8 },
  ];

  const riskData = [
    { district: 'District A', creditAccess: 82, overdueRatio: 2.5, color: 'var(--color-success)' },
    { district: 'District B', creditAccess: 75, overdueRatio: 4.8, color: 'var(--color-info)' },
    { district: 'District C', creditAccess: 68, overdueRatio: 6.2, color: 'var(--color-warning)' },
    { district: 'District D', creditAccess: 58, overdueRatio: 8.5, color: 'var(--color-danger)' },
    { district: 'District E', creditAccess: 52, overdueRatio: 11.2, color: 'var(--color-danger)' },
  ];

  const colors = ['var(--color-success)', 'var(--color-info)', 'var(--color-warning)', 'var(--color-danger)', 'var(--color-purple)'];

  if (isLoading) {
    return (
      <div>
        <FilterBar />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          {[...Array(5)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <SkeletonChart />
          <SkeletonChart />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <SkeletonChart />
          <SkeletonChart />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {[...Array(3)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
        <SkeletonTable />
      </div>
    );
  }

  return (
    <div>
      <FilterBar />

      {/* Top KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <PremiumKPICard
          title="Credit Access"
          value={formatPercentage(creditAccess)}
          change={3.2}
          changeLabel="vs last month"
          status="warning"
          tooltip="Share of households with loan access"
          icon={<CreditCard className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="Total Mobilized"
          value={formatIndianCurrency(totalCredit)}
          change={5.5}
          changeLabel="growth"
          status="success"
          tooltip="Sum of all loans mobilized"
          sparklineData={[180, 195, 210, 225, 242, 258, 275, 292, 310, 328, 345, 362].map(v => v * 1000000000)}
          icon={<DollarSign className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="Utilization Rate"
          value={formatPercentage(utilizationRate)}
          change={2.8}
          status="success"
          tooltip="Utilized amount / disbursed amount"
          icon={<CheckCircle2 className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="Overdue Ratio"
          value={formatPercentage(overdueRatio)}
          change={-0.5}
          changeLabel="improvement"
          status="success"
          tooltip="Overdue amount / total outstanding"
          icon={<AlertCircle className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="Credit-Income Ratio"
          value={creditToIncomeRatio.toFixed(1)}
          change={0.3}
          status="info"
          tooltip="Loan amount / annual income"
          icon={<TrendingUp className="w-4 h-4" />}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Credit Funnel */}
        <PremiumChartWrapper
          title="Credit Access Funnel"
          description="Journey from eligibility to utilization"
        >
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={creditFunnel} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} />
              <XAxis type="number" tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`} />
              <YAxis dataKey="stage" type="category" width={120} tick={{ fontSize: 11 }} />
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
                {creditFunnel.map((entry, index) => (
                  <Cell key={`cred-funnel-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </PremiumChartWrapper>

        {/* Loan Disbursement Trend */}
        <PremiumChartWrapper
          title="Loan Disbursement Trend"
          description="Credit mobilization growth trajectory"
        >
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={loanTrendData}>
              <defs>
                <linearGradient id="creditTrendGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop key="cred-trend-stop-0" offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop key="cred-trend-stop-1" offset="100%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={(value) => `₹${(value / 10000000000).toFixed(0)}K Cr`} />
              <Tooltip
                formatter={(value: number) => [formatIndianCurrency(value), 'Credit']}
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
                dataKey="credit"
                stroke="#10b981"
                strokeWidth={3}
                name="Total Credit"
                dot={{ r: 4, strokeWidth: 2, fill: 'white' }}
                activeDot={{ r: 6 }}
                animationDuration={800}
                fill="url(#creditTrendGradient)"
              />
            </LineChart>
          </ResponsiveContainer>
        </PremiumChartWrapper>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Credit-Linked vs Non-Credit-Linked */}
        <PremiumChartWrapper
          title="Credit Impact on Income"
          description="Credit-linked vs non-credit-linked households"
        >
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={comparisonData}>
              <defs>
                <linearGradient id="incomeComparisonGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop key="cred-inccomp-stop-0" offset="0%" stopColor="#10b981" />
                  <stop key="cred-inccomp-stop-1" offset="100%" stopColor="#059669" />
                </linearGradient>
                <linearGradient id="growthComparisonGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop key="cred-growcomp-stop-0" offset="0%" stopColor="#3b82f6" />
                  <stop key="cred-growcomp-stop-1" offset="100%" stopColor="#2563eb" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} />
              <XAxis dataKey="category" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={(value) => `₹${(value / 1000)}K`} />
              <Tooltip
                formatter={(value: number, name: string) =>
                  name === 'avgIncome'
                    ? [formatIndianCurrency(value), 'Avg Income']
                    : [`${value}%`, 'Growth Rate']
                }
                contentStyle={{
                  backgroundColor: 'rgba(0, 0, 0, 0.9)',
                  border: 'none',
                  borderRadius: '8px',
                  color: 'white',
                }}
              />
              <Legend wrapperStyle={{ paddingTop: '20px' }} />
              <Bar dataKey="avgIncome" fill="url(#incomeComparisonGradient)" name="Avg Income" radius={[4, 4, 0, 0]} animationDuration={800} />
              <Bar dataKey="growth" fill="url(#growthComparisonGradient)" name="Growth %" radius={[4, 4, 0, 0]} animationDuration={800} />
            </BarChart>
          </ResponsiveContainer>
        </PremiumChartWrapper>

        {/* Overdue Risk Heatmap */}
        <PremiumChartWrapper
          title="District Risk Analysis"
          description="Credit access vs overdue ratio by district"
        >
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={riskData}>
              <defs>
                <linearGradient id="accessGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop key="cred-access-stop-0" offset="0%" stopColor="#3b82f6" />
                  <stop key="cred-access-stop-1" offset="100%" stopColor="#2563eb" />
                </linearGradient>
                <linearGradient id="riskGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop key="cred-risk-stop-0" offset="0%" stopColor="#ef4444" />
                  <stop key="cred-risk-stop-1" offset="100%" stopColor="#dc2626" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} />
              <XAxis dataKey="district" tick={{ fontSize: 11 }} />
              <YAxis yAxisId="left" orientation="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(0, 0, 0, 0.9)',
                  border: 'none',
                  borderRadius: '8px',
                  color: 'white',
                }}
              />
              <Legend wrapperStyle={{ paddingTop: '20px' }} />
              <Bar yAxisId="left" dataKey="creditAccess" fill="url(#accessGradient)" name="Credit Access %" radius={[4, 4, 0, 0]} animationDuration={800} />
              <Bar yAxisId="right" dataKey="overdueRatio" fill="url(#riskGradient)" name="Overdue %" radius={[4, 4, 0, 0]} animationDuration={800} />
            </BarChart>
          </ResponsiveContainer>
        </PremiumChartWrapper>
      </div>

      {/* AI Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <AIInsightCard
          title="High Utilization Rate"
          insight="89% of disbursed loans are being productively utilized by households, indicating strong program effectiveness."
          impact="low"
          type="trend"
          metric="89% utilization"
        />
        <AIInsightCard
          title="District E Intervention Needed"
          insight="Only 52% credit access with 11.2% overdue ratio. Urgent credit awareness campaigns and loan recovery measures required."
          impact="high"
          type="alert"
          metric="52% access rate"
        />
        <AIInsightCard
          title="Credit Multiplier Effect"
          insight="Credit-linked households earn ₹1.12L vs ₹68K for non-linked - a 65% income premium demonstrating credit's transformative impact."
          impact="high"
          type="opportunity"
          metric="+65% income boost"
        />
      </div>

      {/* District Performance Table */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4">District Credit Performance</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left p-3">District</th>
                <th className="text-right p-3">Credit Access %</th>
                <th className="text-right p-3">Overdue Ratio %</th>
                <th className="text-right p-3">Risk Status</th>
              </tr>
            </thead>
            <tbody>
              {riskData.map((district, index) => (
                <tr key={index} className="border-b hover:bg-accent">
                  <td className="p-3 font-medium">{district.district}</td>
                  <td className="text-right p-3">{district.creditAccess}%</td>
                  <td className="text-right p-3">{district.overdueRatio}%</td>
                  <td className="text-right p-3">
                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        district.overdueRatio < 5
                          ? 'bg-[var(--color-success-light)] text-[var(--color-success)]'
                          : district.overdueRatio < 8
                          ? 'bg-[var(--color-warning-light)] text-[var(--color-warning)]'
                          : 'bg-[var(--color-danger-light)] text-[var(--color-danger)]'
                      }`}
                    >
                      {district.overdueRatio < 5 ? 'Low Risk' : district.overdueRatio < 8 ? 'Medium Risk' : 'High Risk'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
