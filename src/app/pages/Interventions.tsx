import { PremiumKPICard } from '../components/dashboard/PremiumKPICard';
import { InsightCard } from '../components/dashboard/InsightCard';
import { FilterBar } from '../components/dashboard/FilterBar';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { formatNumber } from '../lib/utils';
import { Target, TrendingUp, AlertTriangle, Lightbulb, MapPin, Users } from 'lucide-react';
import { SkeletonCard, SkeletonTable } from '../components/dashboard/SkeletonCard';
import { useUrlFilters } from '../../lib/hooks/useUrlFilters';
import { useNationalOverview } from '../../lib/api/hooks';
import { adaptNationalKpis } from '../../lib/api/adapters';

export function Interventions() {
  useUrlFilters();
  const { data: overviewData, isLoading } = useNationalOverview();
  const kpis = overviewData?.kpis ? adaptNationalKpis(overviewData.kpis) : null;

  const highPriorityAffected = Math.round((kpis?.totalPLDsIdentified ?? 3200000) * 0.82);
  const recommendations = [
    {
      id: 1,
      title: 'Odisha: Low PLD Identification Progress',
      problem: 'Odisha has only 87% PLD identification progress, below the national average of 91%.',
      evidence: '260,000 identified out of 300,000 target (40,000 gap)',
      intervention: 'Intensify PLD identification drives through block-level mobilization camps and digital outreach.',
      priority: 'high' as const,
      level: 'State',
      impact: 'Identification Coverage',
      type: 'alert' as const,
      affected: 40000,
    },
    {
      id: 2,
      title: '680K Women in ₹75K-₹1L Income Band',
      problem: 'Large cohort of women earning ₹75,000-₹1,00,000 are closest to Lakhpati conversion.',
      evidence: '680,000 women just below ₹1 lakh threshold (21% of identified PLDs)',
      intervention: 'Provide targeted market linkage, working capital support, and skill upgrades to push them above ₹1 lakh.',
      priority: 'high' as const,
      level: 'National',
      impact: 'Lakhpati Conversion',
      type: 'success' as const,
      affected: 680000,
    },
    {
      id: 3,
      title: 'Bihar: Low Credit Access Despite High Need',
      problem: 'Bihar has only 62% credit access despite having 380,000 PLDs identified.',
      evidence: '145,000 households lack credit access in high-potential areas',
      intervention: 'Scale up SHG-bank linkage programs and simplify loan application processes.',
      priority: 'high' as const,
      level: 'State',
      impact: 'Credit Access',
      type: 'alert' as const,
      affected: 145000,
    },
    {
      id: 4,
      title: '58% Enterprises Lack Market Linkage',
      problem: 'Majority of enterprises are not connected to markets, limiting income growth potential.',
      evidence: 'Only 42% of enterprises have market linkage. Market-linked enterprises earn 74% more.',
      intervention: 'Accelerate Mela App adoption, organize regular haats/melas, and establish rural retail partnerships.',
      priority: 'high' as const,
      level: 'National',
      impact: 'Market Access',
      type: 'warning' as const,
      affected: 1800000,
    },
    {
      id: 5,
      title: 'Food Processing Shows 28% Growth',
      problem: 'Food processing enterprises show highest growth rate but represent only 9% of total enterprises.',
      evidence: '290,000 food processing enterprises with average income of ₹1.25 lakh',
      intervention: 'Scale up food processing training, provide equipment support, and create processing clusters.',
      priority: 'medium' as const,
      level: 'National',
      impact: 'Enterprise Growth',
      type: 'success' as const,
      affected: 290000,
    },
    {
      id: 6,
      title: 'District E: High Loan Overdue Ratio',
      problem: 'District E shows 11.2% loan overdue ratio, well above the national average of 5.2%.',
      evidence: 'Credit risk concentrated in specific blocks',
      intervention: 'Conduct loan utilization audits, provide enterprise mentoring, and restructure repayment schedules.',
      priority: 'medium' as const,
      level: 'District',
      impact: 'Credit Risk',
      type: 'alert' as const,
      affected: 15000,
    },
    {
      id: 7,
      title: 'Vulnerable Groups Need Priority Support',
      problem: '1.46 million vulnerable women (widows, disabled, elderly, single women) require targeted support.',
      evidence: 'Vulnerable groups show 18% lower Lakhpati achievement rates',
      intervention: 'Create dedicated support programs with counseling, skill training, and preferential credit access.',
      priority: 'medium' as const,
      level: 'National',
      impact: 'Inclusion',
      type: 'warning' as const,
      affected: 1460000,
    },
    {
      id: 8,
      title: 'Digital Adoption Rate at 68%',
      problem: 'Digital app adoption is growing but 32% of registered users remain inactive.',
      evidence: '272,000 registered users not actively using the Mela App',
      intervention: 'Conduct digital literacy workshops, provide smartphone support, and simplify app interface.',
      priority: 'low' as const,
      level: 'National',
      impact: 'Digital Adoption',
      type: 'info' as const,
      affected: 272000,
    },
  ];

  const classificationSummary = [
    { category: 'High Performing', count: 185, color: 'bg-[var(--color-success)]' },
    { category: 'On Track', count: 312, color: 'bg-[var(--color-info)]' },
    { category: 'Needs Credit Support', count: 98, color: 'bg-[var(--color-warning)]' },
    { category: 'Needs Market Linkage', count: 142, color: 'bg-[var(--color-warning)]' },
    { category: 'Needs Enterprise Training', count: 76, color: 'bg-[var(--color-warning)]' },
    { category: 'High Overdue Risk', count: 28, color: 'bg-[var(--color-danger)]' },
    { category: 'High Scale-Up Potential', count: 154, color: 'bg-[var(--color-success)]' },
    { category: 'High Vulnerability', count: 89, color: 'bg-[var(--color-danger)]' },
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
        <SkeletonCard />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 mt-6">
          {[...Array(4)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {[...Array(3)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <SkeletonCard />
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
          title="High Priority Actions"
          value={recommendations.filter(r => r.priority === 'high').length.toString()}
          status="danger"
          tooltip={{ formula: 'Count of interventions classified as High Priority', source: 'LokOS App', lastUpdated: '27 Apr 2026' }}
          icon={<AlertTriangle className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="People Affected (High Priority)"
          value={formatNumber(highPriorityAffected)}
          status="warning"
          tooltip={{ formula: 'Sum of affected count across all High Priority interventions', source: 'LokOS App', lastUpdated: '27 Apr 2026' }}
          icon={<Users className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="Districts Needing Support"
          value="89"
          status="warning"
          tooltip={{ formula: 'Count of districts classified as Needs Credit/Market/Training support', source: 'LokOS App', lastUpdated: '27 Apr 2026' }}
          icon={<MapPin className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="High Scale-Up Potential Areas"
          value="154"
          status="success"
          tooltip={{ formula: 'Count of districts/sectors with Scale-Up Potential Score ≥ 70', source: 'DAR App', lastUpdated: '27 Apr 2026' }}
          icon={<TrendingUp className="w-4 h-4" />}
        />
      </div>

      {/* Classification Summary */}
      <Card className="p-6 mb-6">
        <h3 className="font-semibold mb-4">District Classification Summary</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Districts categorized by performance and support needs
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {classificationSummary.map((item, index) => (
            <div key={index} className="p-4 border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <div className={`w-3 h-3 rounded-full ${item.color}`}></div>
                <span className="text-sm font-medium">{item.category}</span>
              </div>
              <p className="text-2xl font-semibold">{item.count}</p>
              <p className="text-xs text-muted-foreground mt-1">Districts</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Priority Recommendations */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle className="w-5 h-5 text-[var(--color-danger)]" />
          <h3 className="font-semibold">High Priority Interventions</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {recommendations
            .filter(r => r.priority === 'high')
            .map(rec => (
              <InsightCard
                key={rec.id}
                title={rec.title}
                description={`${rec.problem} Evidence: ${rec.evidence}`}
                priority={rec.priority}
                action={rec.intervention}
                type={rec.type}
                category={`${rec.level} | ${rec.impact}`}
              />
            ))}
        </div>
      </div>

      {/* Medium Priority Recommendations */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Target className="w-5 h-5 text-[var(--color-warning)]" />
          <h3 className="font-semibold">Medium Priority Interventions</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {recommendations
            .filter(r => r.priority === 'medium')
            .map(rec => (
              <InsightCard
                key={rec.id}
                title={rec.title}
                description={rec.evidence}
                priority={rec.priority}
                action={rec.intervention}
                type={rec.type}
                category={`${rec.level} | ${rec.impact}`}
              />
            ))}
        </div>
      </div>

      {/* Opportunities */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Lightbulb className="w-5 h-5 text-[var(--color-success)]" />
          <h3 className="font-semibold">Growth Opportunities</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recommendations
            .filter(r => r.priority === 'low')
            .map(rec => (
              <InsightCard
                key={rec.id}
                title={rec.title}
                description={rec.evidence}
                priority={rec.priority}
                action={rec.intervention}
                type={rec.type}
                category={`${rec.level} | ${rec.impact}`}
              />
            ))}
        </div>
      </div>

      {/* Detailed Recommendations Table */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4">All Recommendations</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left p-3">Issue</th>
                <th className="text-left p-3">Level</th>
                <th className="text-left p-3">Impact Area</th>
                <th className="text-right p-3">Affected</th>
                <th className="text-left p-3">Priority</th>
              </tr>
            </thead>
            <tbody>
              {recommendations.map((rec) => (
                <tr key={rec.id} className="border-b hover:bg-accent">
                  <td className="p-3 font-medium max-w-xs">{rec.title}</td>
                  <td className="p-3">
                    <Badge variant="outline">{rec.level}</Badge>
                  </td>
                  <td className="p-3">{rec.impact}</td>
                  <td className="text-right p-3">{formatNumber(rec.affected)}</td>
                  <td className="p-3">
                    <Badge
                      className={
                        rec.priority === 'high'
                          ? 'bg-[var(--color-danger)] text-white'
                          : rec.priority === 'medium'
                          ? 'bg-[var(--color-warning)] text-white'
                          : 'bg-[var(--color-info)] text-white'
                      }
                    >
                      {rec.priority.toUpperCase()}
                    </Badge>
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
