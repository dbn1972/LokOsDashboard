import { useEffect } from 'react';
import { PremiumKPICard } from '../components/dashboard/PremiumKPICard';
import { FilterBar } from '../components/dashboard/FilterBar';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { formatNumber, formatPercentage } from '../lib/utils';
import { Database, CheckCircle, AlertCircle, Clock, RefreshCw, ShieldCheck, Layers, Server } from 'lucide-react';
import { SkeletonCard, SkeletonTable } from '../components/dashboard/SkeletonCard';
import { useUrlFilters } from '../../lib/hooks/useUrlFilters';
import { useFilters } from '../../lib/context/FilterContext';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api/client';

// Fetch data quality from the MSW mock endpoint (will switch to real API when available)
function useDataQuality() {
  return useQuery({
    queryKey: ['data-quality'],
    queryFn: () => api.request<any>('/dashboard/data-quality'),
    staleTime: 5 * 60_000,
  });
}

export function DataQuality() {
  useUrlFilters();
  const { data: dqData, isLoading } = useDataQuality();
  const { setDataCompleteness } = useFilters();

  // Sync data completeness from API to FilterContext so the banner reacts
  const completenessValue = dqData?.overall_completeness ?? dqData?.data_completeness ?? 92;
  useEffect(() => {
    setDataCompleteness(completenessValue);
  }, [completenessValue, setDataCompleteness]);
  const dataQualityMetrics = [
    { metric: 'Data Completeness', value: 92, threshold: 90, status: 'success' as const },
    { metric: 'Data Freshness (< 7 days)', value: 88, threshold: 85, status: 'success' as const },
    { metric: 'Duplicate Records', value: 2.3, threshold: 5, status: 'success' as const },
    { metric: 'Missing Income Data', value: 6.8, threshold: 10, status: 'warning' as const },
    { metric: 'Missing Enterprise Type', value: 4.2, threshold: 5, status: 'success' as const },
    { metric: 'Invalid Geography Mapping', value: 1.5, threshold: 2, status: 'success' as const },
  ];

  const sourceSyncStatus = [
    {
      source: 'LokOS App',
      lastSync: '27 Apr 2026, 09:45 AM',
      recordCount: 3200000,
      errorCount: 1250,
      status: 'success' as const,
      uptime: 99.8,
    },
    {
      source: 'DAR App',
      lastSync: '27 Apr 2026, 09:30 AM',
      recordCount: 2850000,
      errorCount: 890,
      status: 'success' as const,
      uptime: 99.6,
    },
    {
      source: 'Bank Loan App',
      lastSync: '27 Apr 2026, 08:15 AM',
      recordCount: 2080000,
      errorCount: 2100,
      status: 'warning' as const,
      uptime: 98.2,
    },
    {
      source: 'Mela App',
      lastSync: '27 Apr 2026, 10:00 AM',
      recordCount: 850000,
      errorCount: 420,
      status: 'success' as const,
      uptime: 99.9,
    },
    {
      source: 'SHG Records',
      lastSync: '27 Apr 2026, 09:00 AM',
      recordCount: 385000,
      errorCount: 180,
      status: 'success' as const,
      uptime: 99.5,
    },
  ];

  const dataIssues = [
    { issue: 'Missing Income Records', count: 218000, severity: 'medium', action: 'Request data from field officers' },
    { issue: 'Duplicate Individual Records', count: 73600, severity: 'high', action: 'Run deduplication process' },
    { issue: 'Incomplete Loan Utilization', count: 145000, severity: 'medium', action: 'Follow up with banks' },
    { issue: 'Stale Records (>30 days)', count: 384000, severity: 'low', action: 'Schedule data refresh' },
    { issue: 'Missing SHG Mapping', count: 92000, severity: 'medium', action: 'Update SHG linkages' },
    { issue: 'Incomplete Mela App Linkage', count: 156000, severity: 'low', action: 'Sync digital platform data' },
  ];

  const fieldCompletenessData = [
    { field: 'Name/ID', completeness: 100, mandatory: true },
    { field: 'Age', completeness: 98, mandatory: true },
    { field: 'Education', completeness: 94, mandatory: false },
    { field: 'Social Category', completeness: 97, mandatory: true },
    { field: 'SHG Mapping', completeness: 97, mandatory: true },
    { field: 'Annual Income', completeness: 93, mandatory: true },
    { field: 'Enterprise Type', completeness: 96, mandatory: false },
    { field: 'Enterprise Category', completeness: 89, mandatory: false },
    { field: 'Credit Amount', completeness: 91, mandatory: false },
    { field: 'Loan Utilization', completeness: 85, mandatory: false },
    { field: 'Market Linkage Status', completeness: 88, mandatory: false },
    { field: 'Digital App ID', completeness: 82, mandatory: false },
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
        <div className="mt-6">
          <SkeletonTable />
        </div>
        <div className="mt-6">
          <SkeletonTable />
        </div>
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
          title="Overall Data Completeness"
          value={formatPercentage(92)}
          change={1.5}
          status="success"
          tooltip={{ formula: 'Mandatory Fields Populated / Total Mandatory Fields × 100', source: 'All Source Systems', lastUpdated: '27 Apr 2026' }}
          icon={<ShieldCheck className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="Data Freshness"
          value={formatPercentage(88)}
          status="success"
          tooltip={{ formula: 'Records Updated Within 7 Days / Total Records × 100', source: 'All Source Systems', lastUpdated: '27 Apr 2026' }}
          icon={<Clock className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="Duplicate Records"
          value={formatPercentage(2.3)}
          status="success"
          tooltip={{ formula: 'Duplicate Records / Total Records × 100', source: 'All Source Systems', lastUpdated: '27 Apr 2026' }}
          icon={<Layers className="w-4 h-4" />}
        />
        <PremiumKPICard
          title="Source Systems Online"
          value="5 / 5"
          status="success"
          tooltip={{ formula: 'Count of source systems with last sync within 24 hours', source: 'System Monitor', lastUpdated: '27 Apr 2026' }}
          icon={<Server className="w-4 h-4" />}
        />
      </div>

      {/* Data Quality Metrics */}
      <Card className="p-6 mb-6">
        <h3 className="font-semibold mb-4">Data Quality Metrics</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {dataQualityMetrics.map((item, index) => (
            <div key={index} className="p-4 border rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">{item.metric}</span>
                {item.status === 'success' ? (
                  <CheckCircle className="w-5 h-5 text-[var(--color-success)]" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-[var(--color-warning)]" />
                )}
              </div>
              <p className="text-2xl font-semibold mb-1">{item.value}%</p>
              <p className="text-xs text-muted-foreground">
                Threshold: {item.threshold}%
              </p>
            </div>
          ))}
        </div>
      </Card>

      {/* Source Sync Status */}
      <Card className="p-6 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <RefreshCw className="w-5 h-5" />
          <h3 className="font-semibold">Source System Sync Status</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left p-3">Source System</th>
                <th className="text-left p-3">Last Sync</th>
                <th className="text-right p-3">Record Count</th>
                <th className="text-right p-3">Error Count</th>
                <th className="text-right p-3">Uptime %</th>
                <th className="text-left p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {sourceSyncStatus.map((source, index) => (
                <tr key={index} className="border-b hover:bg-accent">
                  <td className="p-3 font-medium">
                    <div className="flex items-center gap-2">
                      <Database className="w-4 h-4 text-muted-foreground" />
                      {source.source}
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {source.lastSync}
                    </div>
                  </td>
                  <td className="text-right p-3">{formatNumber(source.recordCount)}</td>
                  <td className="text-right p-3">
                    <span className={source.errorCount > 1000 ? 'text-[var(--color-warning)]' : ''}>
                      {formatNumber(source.errorCount)}
                    </span>
                  </td>
                  <td className="text-right p-3">{source.uptime}%</td>
                  <td className="p-3">
                    <Badge
                      className={
                        source.status === 'success'
                          ? 'bg-[var(--color-success)] text-white'
                          : 'bg-[var(--color-warning)] text-white'
                      }
                    >
                      {source.status === 'success' ? 'SYNCED' : 'DELAYED'}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Data Issues */}
      <Card className="p-6 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <AlertCircle className="w-5 h-5 text-[var(--color-warning)]" />
          <h3 className="font-semibold">Data Quality Issues</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left p-3">Issue Type</th>
                <th className="text-right p-3">Affected Records</th>
                <th className="text-left p-3">Severity</th>
                <th className="text-left p-3">Recommended Action</th>
              </tr>
            </thead>
            <tbody>
              {dataIssues.map((issue, index) => (
                <tr key={index} className="border-b hover:bg-accent">
                  <td className="p-3 font-medium">{issue.issue}</td>
                  <td className="text-right p-3">{formatNumber(issue.count)}</td>
                  <td className="p-3">
                    <Badge
                      className={
                        issue.severity === 'high'
                          ? 'bg-[var(--color-danger)] text-white'
                          : issue.severity === 'medium'
                          ? 'bg-[var(--color-warning)] text-white'
                          : 'bg-[var(--color-info)] text-white'
                      }
                    >
                      {issue.severity.toUpperCase()}
                    </Badge>
                  </td>
                  <td className="p-3 text-sm text-muted-foreground">{issue.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Field-level Completeness */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4">Field-level Completeness</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left p-3">Field Name</th>
                <th className="text-right p-3">Completeness %</th>
                <th className="text-left p-3">Mandatory</th>
                <th className="text-left p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {fieldCompletenessData.map((field, index) => (
                <tr key={index} className="border-b hover:bg-accent">
                  <td className="p-3 font-medium">{field.field}</td>
                  <td className="text-right p-3">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-24 bg-muted rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            field.completeness >= 95
                              ? 'bg-[var(--color-success)]'
                              : field.completeness >= 85
                              ? 'bg-[var(--color-info)]'
                              : 'bg-[var(--color-warning)]'
                          }`}
                          style={{ width: `${field.completeness}%` }}
                        ></div>
                      </div>
                      <span>{field.completeness}%</span>
                    </div>
                  </td>
                  <td className="p-3">
                    <Badge variant={field.mandatory ? 'default' : 'outline'}>
                      {field.mandatory ? 'Yes' : 'No'}
                    </Badge>
                  </td>
                  <td className="p-3">
                    {field.mandatory && field.completeness < 95 ? (
                      <span className="text-[var(--color-warning)] text-sm">Needs Improvement</span>
                    ) : (
                      <span className="text-[var(--color-success)] text-sm">Good</span>
                    )}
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
