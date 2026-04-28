# Known Issues and Limitations

Last updated: 2026-04-28

## Critical (must fix before production)

| # | Issue | Component | Workaround |
|---|---|---|---|
| KI-001 | Authentication uses hardcoded demo users in `backend/api/v1/auth.py` | Backend | Replace with real user store (LDAP/Azure AD) before production |
| KI-002 | JWT uses HMAC-SHA256 with a shared secret — not RS256 | Backend | Set `JWT_SECRET_KEY` to a strong random value; upgrade to RS256 for production |
| KI-003 | No real Azure Blob data — backend returns 404 for all real requests | Backend | Use `DATA_MODE=dummy` for development; run batch job against real Synapse for production |
| KI-004 | Rate limiter is in-memory per worker — not shared across multiple workers | Backend | Use Redis-backed rate limiting for multi-worker deployments |

## High (should fix before external demo)

| # | Issue | Component | Workaround |
|---|---|---|---|
| KI-005 | Member detail files only exist for M001–M030 in dummy mode | Backend | All 30 files now exist; real data comes from batch job |
| KI-006 | `adaptNationalKpis()` uses static fallback for credit/market data | Frontend | Wire credit and market linkage endpoints when available |
| KI-007 | TimeTrends page uses UP as hardcoded state for quarterly income | Frontend | Wire to FilterContext state selection |
| KI-008 | PDF and image export show "coming soon" toast | Frontend | Implement using browser `window.print()` or a PDF library |
| KI-009 | DataQuality banner `dataCompleteness` is hardcoded to 92 | Frontend | Wire to real data quality API endpoint |

## Medium (should fix before beta)

| # | Issue | Component | Workaround |
|---|---|---|---|
| KI-010 | No E2E tests for member search, CSV export, or filter URL sync | Tests | Manual testing required |
| KI-011 | No accessibility (axe) automated tests | Tests | Manual screen reader testing required |
| KI-012 | No performance tests for large data volumes | Tests | Monitor response times manually |
| KI-013 | `DISTRICT_LAKHPATI_QUARTERLY_INCOME_REPORT` endpoint not implemented | Backend | Use state-level quarterly income as proxy |
| KI-014 | Panchayat and village drill-down have no frontend screens | Frontend | Backend endpoints exist; frontend routes not yet added |

## Low (nice to have)

| # | Issue | Component | Notes |
|---|---|---|---|
| KI-015 | No multi-language support (Hindi/regional languages) | Frontend | English only currently |
| KI-016 | No dark mode | Frontend | Tailwind dark mode classes not applied |
| KI-017 | No offline data caching beyond React Query staleTime | Frontend | Service worker caching not implemented |
| KI-018 | Batch job `reporting_completion_percent` uses pandas deprecated `apply` | Batch Job | Deprecation warning; fix before pandas 3.0 |

## Fixed in this release

- ✅ Member detail files M001–M030 all created
- ✅ `.env` removed from git tracking
- ✅ Rate limiter applied to all routes (not just lakhpati router)
- ✅ FilterBar now uses API states from `/filters` endpoint
- ✅ Member detail frontend route `/members/:member_code` added
- ✅ Role-based state scope enforcement on members endpoint
- ✅ API access audit logging added
