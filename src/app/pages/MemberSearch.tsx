/**
 * Member Search page — searchable, paginated list of SHG members.
 * Route: /members?state_code=UP&district_id=D001
 */
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { FilterBar } from '../components/dashboard/FilterBar';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { SkeletonTable } from '../components/dashboard/SkeletonCard';
import { formatIndianCurrency, formatNumber } from '../lib/utils';
import { useMembers } from '../../lib/api/hooks';
import { useFilters } from '../../lib/context/FilterContext';
import { useUrlFilters } from '../../lib/hooks/useUrlFilters';
import { Search, ChevronLeft, ChevronRight, User } from 'lucide-react';

const PAGE_SIZE = 20;

export function MemberSearch() {
  useUrlFilters();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { filters } = useFilters();

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const stateCode = filters.state ?? searchParams.get('state_code') ?? 'UP';
  const districtId = searchParams.get('district_id') ?? 'D001';

  const { data, isLoading, isError } = useMembers({
    fy: '2025-2026',
    quarter: 'Q4',
    state_code: stateCode,
    district_id: districtId,
    page,
    page_size: PAGE_SIZE,
    search: search || undefined,
  });

  const members = data?.data ?? [];
  const pagination = data?.pagination;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
  };

  return (
    <div>
      <FilterBar />

      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold">Member Search</h2>
          <p className="text-sm text-muted-foreground">
            {stateCode} · District {districtId}
            {pagination && ` · ${formatNumber(pagination.total_records)} members`}
          </p>
        </div>
      </div>

      {/* Search bar */}
      <form onSubmit={handleSearch} className="flex gap-2 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or member code..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="pl-10"
          />
        </div>
        <Button type="submit">Search</Button>
      </form>

      {isLoading && <SkeletonTable />}

      {isError && (
        <Card className="p-8 text-center text-muted-foreground">
          Failed to load members. Please check your state and district filters.
        </Card>
      )}

      {!isLoading && !isError && (
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr className="border-b">
                  <th className="text-left p-3">Member</th>
                  <th className="text-left p-3">SHG</th>
                  <th className="text-left p-3">Location</th>
                  <th className="text-right p-3">Annual Income</th>
                  <th className="text-left p-3">Status</th>
                  <th className="text-left p-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {members.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-muted-foreground">
                      No members found{search ? ` for "${search}"` : ''}.
                    </td>
                  </tr>
                ) : members.map((m: any) => (
                  <tr key={m.member_code} className="border-b hover:bg-accent transition-colors">
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#10b981] to-[#3b82f6] flex items-center justify-center">
                          <User className="w-4 h-4 text-white" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{m.member_name}</p>
                          <p className="text-xs text-muted-foreground">{m.member_code}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-sm">
                      <p className="font-medium">{m.shg_name}</p>
                      <p className="text-xs text-muted-foreground">{m.shg_code}</p>
                    </td>
                    <td className="p-3 text-sm text-muted-foreground">
                      {m.block_name}, {m.district_name}
                    </td>
                    <td className="text-right p-3 font-medium tabular-nums">
                      {formatIndianCurrency(m.annual_income)}
                    </td>
                    <td className="p-3">
                      <div className="flex gap-1 flex-wrap">
                        {m.is_lakhpati_verified && (
                          <Badge className="bg-[var(--color-success)] text-white text-xs">Verified</Badge>
                        )}
                        {m.is_pld && (
                          <Badge className="bg-[var(--color-info)] text-white text-xs">PLD</Badge>
                        )}
                        {!m.is_lakhpati_verified && !m.is_pld && (
                          <Badge variant="outline" className="text-xs">Active</Badge>
                        )}
                      </div>
                    </td>
                    <td className="p-3">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate(`/members/${m.member_code}?state_code=${stateCode}&district_id=${districtId}`)}
                      >
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination && pagination.total_pages > 1 && (
            <div className="flex items-center justify-between p-4 border-t">
              <p className="text-sm text-muted-foreground">
                Page {pagination.page} of {pagination.total_pages} · {formatNumber(pagination.total_records)} total
              </p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="sm" disabled={page >= pagination.total_pages} onClick={() => setPage(p => p + 1)}>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
