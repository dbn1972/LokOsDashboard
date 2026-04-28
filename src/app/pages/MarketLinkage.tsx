import { PremiumKPICard } from '../components/dashboard/PremiumKPICard';
import { FilterBar } from '../components/dashboard/FilterBar';
import { InsightCard } from '../components/dashboard/InsightCard';
import { Card } from '../components/ui/card';
import { formatIndianCurrency, formatNumber, formatPercentage } from '../lib/utils';
import { applyPeriodFilter, computeFilterScaleFactor } from '../lib/filterUtils';
import { useFilters } from '../../lib/context/FilterContext';
import { ShoppingBag, TrendingUp, IndianRupee, Smartphone, Package } from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, Cell,
} from 'recharts';
import { SkeletonCard, SkeletonChart } from '../components/dashboard/SkeletonCard';
import { useUrlFilters } from '../../lib/hooks/useUrlFilters';
import { useNationalOverview } from '../../lib/api/hooks';
import { adaptNationalKpis } from '../../lib/api/adapters';

export function MarketLinkage() {
  useUrlFilters();
  const { filters } = useFilters();
  const { data: overviewData, isLoading } = useNationalOverview();

  const scaleFactor = computeFilterScaleFactor(filters);
  const kpis = overviewData?.kpis ? adaptNationalKpis(overviewData.kpis) : null;

  // Static market linkage trend data (will be replaced when market linkage API endpoint is available)
  const marketLinkageData = [
    { month: 'Apr', sales: 45000000, orders: 12500 }, { month: 'May', sales: 52000000, orders: 14200 },
    { month: 'Jun', sales: 58000000, orders: 15800 }, { month: 'Jul', sales: 65000000, orders: 17500 },
    { month: 'Aug', sales: 71000000, orders: 19200 }, { month: 'Sep', sales: 78000000, orders: 21000 },
    { month: 'Oct', sales: 85000000, orders: 22800 }, { month: 'Nov', sales: 92000000, orders: 24500 },
    { month: 'Dec', sales: 98000000, orders: 26200 }, { month: 'Jan', sales: 105000000, orders: 28000 },
    { month: 'Feb', sales: 112000000, orders: 29800 }, { month: 'Mar', sales: 120000000, orders: 31500 },
  ];

  const filteredData = applyPeriodFilter(marketLinkageData as any, filters.period ?? filters.quarter) as typeof marketLinkageData;
  const marketLinkagePercent = kpis?.marketLinkagePercent ?? 42;
  const latestMonth = filteredData[filteredData.length - 1] ?? marketLinkageData[marketLinkageData.length - 1];
  const previousMonth = filteredData[filteredData.length - 2] ?? marketLinkageData[marketLinkageData.length - 2];
  const totalSales = (kpis?.digitalSales ?? latestMonth.sales) * scaleFactor;
  const avgOrderValue = latestMonth.sales / latestMonth.orders;
  const digitalAdoptionRate = kpis?.digitalAdoptionRate ?? 68;
  const salesGrowth = previousMonth ? ((latestMonth.sales - previousMonth.sales) / previousMonth.sales) * 100 : 0;

  const adoptionFunnelData = [
    { stage: 'Registered', value: 850000, percentage: 100 },
    { stage: 'Active Users', value: 578000, percentage: 68 },
    { stage: 'Sellers', value: 358000, percentage: 42 },
    { stage: 'Repeat Sellers', value: 245000, percentage: 29 },
  ];

  const comparisonData = [
    { category: 'Market-Linked', avgIncome: 125000, salesPerMonth: 8500 },
    { category: 'Non-Market-Linked', avgIncome: 72000, salesPerMonth: 0 },
  ];

  const topProducts = [
    { category: 'Handicrafts', sales: 38000000, growth: 22 },
    { category: 'Food Products', sales: 32000000, growth: 28 },
    { category: 'Textiles', sales: 24000000, growth: 18 },
    { category: 'Dairy Products', sales: 18000000, growth: 15 },
    { category: 'Organic Produce', sales: 8000000, growth: 35 },
  ];

  const colors = ['var(--color-purple)', 'var(--color-success)', 'var(--color-info)', 'var(--color-warning)', 'var(--color-danger)'];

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
        <SkeletonChart />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6 mt-6">
          {[...Array(3)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <FilterBar />

      {/* Top KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <PremiumKPICard
          title="% Enterprises with Market Linkage"
          value={formatPercentage(marketLinkagePercent)}
          change={4.2}
          status="warning"
          tooltip={{ formula: 'Linked Enterprises / Total Enterprises × 100', source: 'DAR App', lastUpdated: '27 Apr 2026' }}
          icon={<ShoppingBag className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="Total Digital Sales"
          value={formatIndianCurrency(totalSales)}
          change={salesGrowth}
          status="success"
          tooltip={{ formula: 'Sum of all order values on Mela App and digital platforms', source: 'Mela App', lastUpdated: '27 Apr 2026' }}
          icon={<IndianRupee className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="Average Order Value"
          value={formatIndianCurrency(avgOrderValue)}
          change={3.8}
          status="info"
          tooltip={{ formula: 'Total Digital Sales / Number of Orders', source: 'Mela App', lastUpdated: '27 Apr 2026' }}
          icon={<Package className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="Digital App Adoption Rate"
          value={formatPercentage(digitalAdoptionRate)}
          change={5.2}
          status="success"
          tooltip={{ formula: 'Active Users / Registered Users × 100', source: 'Mela App', lastUpdated: '27 Apr 2026' }}
          icon={<Smartphone className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="Total Orders (This Month)"
          value={formatNumber(Math.round(latestMonth.orders * scaleFactor))}
          change={6.5}
          status="success"
          tooltip={{ formula: 'Count of orders placed on digital platforms in the selected period', source: 'Mela App', lastUpdated: '27 Apr 2026' }}
          icon={<TrendingUp className="w-4 h-4" />}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Digital Sales Trend */}
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Digital Sales Trend</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Sales through Mela App and digital platforms
          </p>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={marketLinkageData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis tickFormatter={(value) => `₹${(value / 10000000).toFixed(0)}Cr`} />
              <Tooltip
                formatter={(value: number) => [formatIndianCurrency(value), 'Sales']}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="sales"
                stroke="var(--color-purple)"
                strokeWidth={3}
                name="Digital Sales"
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Adoption Funnel */}
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Digital Adoption Funnel</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Registered → Active → Seller → Repeat Seller
          </p>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={adoptionFunnelData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" tickFormatter={(value) => `${(value / 1000)}K`} />
              <YAxis dataKey="stage" type="category" width={120} />
              <Tooltip
                formatter={(value: number) => [formatNumber(value), 'Users']}
                labelFormatter={(label) => `Stage: ${label}`}
              />
              <Bar dataKey="value">
                {adoptionFunnelData.map((entry, index) => (
                  <Cell key={`adoption-funnel-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Market-Linked vs Non-Market-Linked */}
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Market Linkage Impact on Income</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Comparison of market-linked vs non-market-linked enterprises
          </p>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={comparisonData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="category" />
              <YAxis tickFormatter={(value) => formatIndianCurrency(value)} />
              <Tooltip
                formatter={(value: number, name: string) =>
                  name === 'avgIncome'
                    ? [formatIndianCurrency(value), 'Avg Income']
                    : [formatIndianCurrency(value), 'Sales/Month']
                }
              />
              <Legend />
              <Bar dataKey="avgIncome" fill="var(--color-success)" name="Avg Income" />
              <Bar dataKey="salesPerMonth" fill="var(--color-purple)" name="Avg Sales/Month" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Average Order Value Trend */}
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Average Order Value Trend</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Order value movement over time
          </p>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart
              data={marketLinkageData.map((item) => ({
                month: item.month,
                aov: item.sales / item.orders,
              }))}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis tickFormatter={(value) => formatIndianCurrency(value)} />
              <Tooltip formatter={(value: number) => [formatIndianCurrency(value), 'AOV']} />
              <Legend />
              <Line
                type="monotone"
                dataKey="aov"
                stroke="var(--color-info)"
                strokeWidth={3}
                name="Avg Order Value"
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Top Products */}
      <Card className="p-6 mb-6">
        <h3 className="font-semibold mb-4">Top Product Categories by Sales</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={topProducts}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="category" />
            <YAxis tickFormatter={(value) => `₹${(value / 10000000).toFixed(0)}Cr`} />
            <Tooltip
              formatter={(value: number, name: string) =>
                name === 'sales'
                  ? [formatIndianCurrency(value), 'Sales']
                  : [`${value}%`, 'Growth']
              }
            />
            <Legend />
            <Bar dataKey="sales" fill="var(--color-purple)" name="Total Sales" />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <InsightCard
          title="Strong Digital Adoption"
          description="68% of registered users are active, with 42% actively selling on digital platforms."
          priority="low"
          type="success"
          category="Market Performance"
        />
        <InsightCard
          title="Market-Linked Income 74% Higher"
          description="Enterprises with market linkage earn ₹1.25 lakh vs ₹72,000 for non-market-linked enterprises."
          priority="medium"
          type="info"
          category="Impact Analysis"
        />
        <InsightCard
          title="58% Enterprises Not Market-Linked"
          description="Majority of enterprises lack market access, limiting income potential."
          priority="high"
          type="alert"
          action="Scale up Mela App adoption and create more market linkage opportunities."
          category="Needs Intervention"
        />
      </div>
    </div>
  );
}
