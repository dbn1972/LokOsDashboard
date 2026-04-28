/**
 * Member Detail page — shows full profile, income, livelihood, and verification
 * for a single SHG member.
 *
 * Route: /members/:member_code?state_code=UP&district_id=D001
 */
import { useParams, useSearchParams, useNavigate } from 'react-router';
import { FilterBar } from '../components/dashboard/FilterBar';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { SkeletonCard } from '../components/dashboard/SkeletonCard';
import { formatIndianCurrency, formatNumber, formatPercentage } from '../lib/utils';
import { useMemberDetail } from '../../lib/api/hooks';
import { ArrowLeft, User, MapPin, Users, TrendingUp, CheckCircle, XCircle } from 'lucide-react';

export function MemberDetail() {
  const { member_code } = useParams<{ member_code: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const state_code = searchParams.get('state_code') ?? 'UP';
  const district_id = searchParams.get('district_id') ?? 'D001';

  const { data, isLoading, isError } = useMemberDetail(
    member_code ?? '',
    state_code,
    district_id,
  );

  const member = data?.data as any;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <FilterBar />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SkeletonCard /><SkeletonCard /><SkeletonCard /><SkeletonCard />
        </div>
      </div>
    );
  }

  if (isError || !member) {
    return (
      <div>
        <FilterBar />
        <Card className="p-8 text-center">
          <XCircle className="w-12 h-12 text-[var(--color-danger)] mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Member Not Found</h2>
          <p className="text-muted-foreground mb-4">
            Member <strong>{member_code}</strong> could not be found for the selected state and district.
          </p>
          <Button onClick={() => navigate(-1)}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Go Back
          </Button>
        </Card>
      </div>
    );
  }

  const profile = member.profile ?? {};
  const geo = member.geography ?? {};
  const shg = member.shg ?? {};
  const income = member.quarterly_income ?? {};
  const livelihood = member.livelihood_source_income ?? {};
  const verification = member.verification ?? {};

  return (
    <div>
      <FilterBar />

      {/* Back button */}
      <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="mb-4">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back
      </Button>

      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#10b981] to-[#3b82f6] flex items-center justify-center">
          <User className="w-8 h-8 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">{profile.member_name}</h1>
          <p className="text-muted-foreground">{profile.member_code} · {shg.shg_name}</p>
          <div className="flex gap-2 mt-1">
            {verification.is_lakhpati_verified && (
              <Badge className="bg-[var(--color-success)] text-white">Verified Lakhpati</Badge>
            )}
            {verification.is_pld && (
              <Badge className="bg-[var(--color-info)] text-white">PLD</Badge>
            )}
            {verification.is_income_lakhpati && !verification.is_lakhpati_verified && (
              <Badge className="bg-[var(--color-warning)] text-white">Income Lakhpati</Badge>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Profile */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <User className="w-5 h-5" />
            <h3 className="font-semibold">Profile</h3>
          </div>
          <dl className="space-y-2 text-sm">
            {[
              ['Age', profile.age],
              ['Gender', profile.gender],
              ['Social Category', profile.social_category],
              ['Education', profile.education],
              ['PVTG', profile.pvtg ? 'Yes' : 'No'],
              ['PWD', profile.pwd ? 'Yes' : 'No'],
              ['Status', profile.active_status],
            ].map(([label, value]) => (
              <div key={label as string} className="flex justify-between">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-medium">{value ?? '—'}</dd>
              </div>
            ))}
          </dl>
        </Card>

        {/* Geography */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="w-5 h-5" />
            <h3 className="font-semibold">Geography</h3>
          </div>
          <dl className="space-y-2 text-sm">
            {[
              ['State', geo.state_name],
              ['District', geo.district_name],
              ['Block', geo.block_name],
              ['Panchayat', geo.panchayat_name],
              ['Village', geo.village_name],
            ].map(([label, value]) => (
              <div key={label as string} className="flex justify-between">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-medium">{value ?? '—'}</dd>
              </div>
            ))}
          </dl>
        </Card>

        {/* Income */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5" />
            <h3 className="font-semibold">Income</h3>
          </div>
          <dl className="space-y-2 text-sm">
            {[
              ['Annual Income', formatIndianCurrency(income.annual_income ?? 0)],
              ['Q1 Income', formatIndianCurrency(income.q1_income ?? 0)],
              ['Q2 Income', formatIndianCurrency(income.q2_income ?? 0)],
              ['Q3 Income', formatIndianCurrency(income.q3_income ?? 0)],
              ['Q4 Income', formatIndianCurrency(income.q4_income ?? 0)],
              ['Quarters Entered', income.quarters_entered ?? 0],
            ].map(([label, value]) => (
              <div key={label as string} className="flex justify-between">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </Card>

        {/* SHG & Verification */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-5 h-5" />
            <h3 className="font-semibold">SHG & Verification</h3>
          </div>
          <dl className="space-y-2 text-sm">
            {[
              ['SHG Code', shg.shg_code],
              ['SHG Name', shg.shg_name],
              ['Verified Lakhpati', verification.is_lakhpati_verified ? '✅ Yes' : '❌ No'],
              ['PLD Status', verification.is_pld ? '✅ Yes' : '❌ No'],
              ['PLD Approved', verification.pld_approve_date ?? '—'],
              ['Verified By', verification.verified_by ?? '—'],
            ].map(([label, value]) => (
              <div key={label as string} className="flex justify-between">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-medium">{value ?? '—'}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>

      {/* Livelihood source income */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4">Livelihood Source Income</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {Object.entries(livelihood).map(([key, value]) => (
            <div key={key} className="p-3 border rounded-lg text-center">
              <p className="text-xs text-muted-foreground capitalize mb-1">{key.replace(/_/g, ' ')}</p>
              <p className="font-semibold text-sm">{formatIndianCurrency(Number(value) || 0)}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
