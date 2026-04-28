import { PremiumKPICard } from '../components/dashboard/PremiumKPICard';
import { FilterBar } from '../components/dashboard/FilterBar';
import { Card } from '../components/ui/card';
import { formatNumber, formatPercentage } from '../lib/utils';
import { Users, ShieldAlert, GraduationCap, Heart } from 'lucide-react';
import {
  BarChart, Bar, PieChart, Pie, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, Cell,
} from 'recharts';
import { SkeletonCard, SkeletonChart, SkeletonTable } from '../components/dashboard/SkeletonCard';
import { useUrlFilters } from '../../lib/hooks/useUrlFilters';
import { useSocialInclusion } from '../../lib/api/hooks';
import { useFilters } from '../../lib/context/FilterContext';

export function Demographics() {
  useUrlFilters();
  const { filters } = useFilters();
  const stateCode = filters.state ?? 'UP';
  const { data: socialData, isLoading } = useSocialInclusion('state', stateCode);

  // Use API data if available, fall back to static data
  const apiSocialCat = (socialData?.data as any)?.social_category_distribution ?? null;
  const demographicData = apiSocialCat ? apiSocialCat.map((r: any) => ({
    category: r.category, count: r.members, percentage: Math.round(r.percent),
    lakhpatiRate: r.members > 0 ? Math.round((r.income_based_lakhpati / r.members) * 100) : 0,
  })) : [
    { category: 'SC', count: 850000, percentage: 27, lakhpatiRate: 24 },
    { category: 'ST', count: 620000, percentage: 19, lakhpatiRate: 21 },
    { category: 'OBC', count: 1100000, percentage: 34, lakhpatiRate: 28 },
    { category: 'General', count: 630000, percentage: 20, lakhpatiRate: 31 },
  ];

  const educationData = [
    { level: 'Illiterate', count: 580000 },
    { level: 'Primary', count: 920000 },
    { level: 'Secondary', count: 1150000 },
    { level: 'Higher Secondary', count: 420000 },
    { level: 'Graduate+', count: 130000 },
  ];

  const ageGroupData = [
    { age: '18-25', participants: 320000, enterprises: 185000 },
    { age: '26-35', participants: 980000, enterprises: 680000 },
    { age: '36-45', participants: 1200000, enterprises: 890000 },
    { age: '46-55', participants: 680000, enterprises: 450000 },
    { age: '56+', participants: 220000, enterprises: 95000 },
  ];

  const vulnerabilityData = [
    { category: 'Widows', count: 280000, support: 'high' },
    { category: 'Single Women', count: 195000, support: 'high' },
    { category: 'Disabled', count: 145000, support: 'high' },
    { category: 'Tribal', count: 620000, support: 'medium' },
    { category: 'Elderly', count: 220000, support: 'medium' },
  ];

  const colors = [
    'var(--color-success)',
    'var(--color-info)',
    'var(--color-warning)',
    'var(--color-purple)',
    'var(--color-danger)',
  ];

  if (isLoading) {
    return (
      <div>
        <FilterBar />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[...Array(4)].map((_, i) => (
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
        <SkeletonTable />
        <div className="mt-6">
          <SkeletonTable />
        </div>
      </div>
    );
  }

  return (
    <div>
      <FilterBar />

      {/* Top KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <PremiumKPICard
          title="SC Participation"
          value={formatPercentage(27)}
          status="info"
          tooltip={{ formula: 'SC Category Participants / Total Participants × 100', source: 'LokOS App', lastUpdated: '27 Apr 2026' }}
          icon={<Users className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="ST Participation"
          value={formatPercentage(19)}
          status="info"
          tooltip={{ formula: 'ST Category Participants / Total Participants × 100', source: 'LokOS App', lastUpdated: '27 Apr 2026' }}
          icon={<Users className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="Vulnerable Groups Covered"
          value={formatNumber(1460000)}
          status="warning"
          tooltip={{ formula: 'Count of widows, single women, disabled, elderly participants', source: 'LokOS App', lastUpdated: '27 Apr 2026' }}
          icon={<ShieldAlert className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="Women with Secondary+ Education"
          value={formatPercentage(52)}
          status="success"
          tooltip={{ formula: 'Participants with Secondary or Higher Education / Total Participants × 100', source: 'LokOS App', lastUpdated: '27 Apr 2026' }}
          icon={<GraduationCap className="w-4 h-4" />}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Demographic Distribution */}
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Participation by Social Category</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Distribution across SC, ST, OBC, and General categories
          </p>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={demographicData}
                dataKey="count"
                nameKey="category"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={(entry) => `${entry.category}: ${entry.percentage}%`}
              >
                {demographicData.map((entry, index) => (
                  <Cell key={`demographic-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => formatNumber(value)} />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        {/* Lakhpati Achievement by Category */}
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Lakhpati Achievement by Category</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Achievement rates across social categories
          </p>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={demographicData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="category" />
              <YAxis />
              <Tooltip formatter={(value: number) => `${value}%`} />
              <Legend />
              <Bar dataKey="lakhpatiRate" fill="var(--color-success)" name="Lakhpati Rate %" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Education Distribution */}
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Education Level Distribution</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Participants grouped by education level
          </p>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={educationData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="level" angle={-15} textAnchor="end" height={80} />
              <YAxis tickFormatter={(value) => `${(value / 1000)}K`} />
              <Tooltip formatter={(value: number) => formatNumber(value)} />
              <Bar dataKey="count" fill="var(--color-info)" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Age Group vs Enterprise Uptake */}
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Enterprise Uptake by Age Group</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Participation and enterprise creation by age
          </p>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={ageGroupData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="age" />
              <YAxis tickFormatter={(value) => `${(value / 1000)}K`} />
              <Tooltip formatter={(value: number) => formatNumber(value)} />
              <Legend />
              <Bar dataKey="participants" fill="var(--color-info)" name="Participants" />
              <Bar dataKey="enterprises" fill="var(--color-success)" name="Enterprises" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Vulnerable Groups Table */}
      <Card className="p-6 mb-6">
        <h3 className="font-semibold mb-4">Vulnerable Groups Analysis</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left p-3">Category</th>
                <th className="text-right p-3">Count</th>
                <th className="text-right p-3">% of Total</th>
                <th className="text-right p-3">Support Priority</th>
              </tr>
            </thead>
            <tbody>
              {vulnerabilityData.map((item, index) => (
                <tr key={index} className="border-b hover:bg-accent">
                  <td className="p-3 font-medium">{item.category}</td>
                  <td className="text-right p-3">{formatNumber(item.count)}</td>
                  <td className="text-right p-3">
                    {formatPercentage((item.count / 3200000) * 100)}
                  </td>
                  <td className="text-right p-3">
                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        item.support === 'high'
                          ? 'bg-[var(--color-danger-light)] text-[var(--color-danger)]'
                          : 'bg-[var(--color-warning-light)] text-[var(--color-warning)]'
                      }`}
                    >
                      {item.support.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Category Performance Table */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4">Social Category Performance Summary</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left p-3">Category</th>
                <th className="text-right p-3">Count</th>
                <th className="text-right p-3">% Share</th>
                <th className="text-right p-3">Lakhpati Rate</th>
                <th className="text-right p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {demographicData.map((item, index) => (
                <tr key={index} className="border-b hover:bg-accent">
                  <td className="p-3 font-medium">{item.category}</td>
                  <td className="text-right p-3">{formatNumber(item.count)}</td>
                  <td className="text-right p-3">{item.percentage}%</td>
                  <td className="text-right p-3">{item.lakhpatiRate}%</td>
                  <td className="text-right p-3">
                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        item.lakhpatiRate >= 28
                          ? 'bg-[var(--color-success-light)] text-[var(--color-success)]'
                          : item.lakhpatiRate >= 23
                          ? 'bg-[var(--color-info-light)] text-[var(--color-info)]'
                          : 'bg-[var(--color-warning-light)] text-[var(--color-warning)]'
                      }`}
                    >
                      {item.lakhpatiRate >= 28 ? 'Strong' : item.lakhpatiRate >= 23 ? 'Moderate' : 'Needs Support'}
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
