import { useEffect, useState, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DashboardLayout } from './components/dashboard/DashboardLayout';
import { FilterProvider } from '../lib/context/FilterContext';
import { AuthProvider } from '../lib/auth/authContext';
import { ProtectedRoute } from './components/dashboard/ProtectedRoute';
import { ErrorBoundary } from './components/dashboard/ErrorBoundary';
import { OfflineBanner } from './components/dashboard/OfflineBanner';
import { Login } from './pages/Login';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60_000,
      refetchOnWindowFocus: false,
    },
  },
});

// Code splitting: Lazy load all page components
const ExecutiveOverview = lazy(() => import('./pages/ExecutiveOverview').then(m => ({ default: m.ExecutiveOverview })));
const LakhpatiProgress = lazy(() => import('./pages/LakhpatiProgress').then(m => ({ default: m.LakhpatiProgress })));
const IncomeInsights = lazy(() => import('./pages/IncomeInsights').then(m => ({ default: m.IncomeInsights })));
const EnterpriseInsights = lazy(() => import('./pages/EnterpriseInsights').then(m => ({ default: m.EnterpriseInsights })));
const CreditFinance = lazy(() => import('./pages/CreditFinance').then(m => ({ default: m.CreditFinance })));
const MarketLinkage = lazy(() => import('./pages/MarketLinkage').then(m => ({ default: m.MarketLinkage })));
const Demographics = lazy(() => import('./pages/Demographics').then(m => ({ default: m.Demographics })));
const TimeTrends = lazy(() => import('./pages/TimeTrends').then(m => ({ default: m.TimeTrends })));
const GeographicPerformance = lazy(() => import('./pages/GeographicPerformance').then(m => ({ default: m.GeographicPerformance })));
const Interventions = lazy(() => import('./pages/Interventions').then(m => ({ default: m.Interventions })));
const DataQuality = lazy(() => import('./pages/DataQuality').then(m => ({ default: m.DataQuality })));
const MemberDetail = lazy(() => import('./pages/MemberDetail').then(m => ({ default: m.MemberDetail })));
const MemberSearch = lazy(() => import('./pages/MemberSearch').then(m => ({ default: m.MemberSearch })));
const MFASetup = lazy(() => import('./pages/MFASetup').then(m => ({ default: m.MFASetup })));

// Loading fallback component
function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--color-primary)] mx-auto mb-4"></div>
        <p className="text-muted-foreground">Loading page...</p>
      </div>
    </div>
  );
}

async function enableMocking() {
  if (process.env.NODE_ENV !== 'development') {
    return;
  }

  if (!window.isSecureContext) {
    console.warn('[MSW] Service Worker requires a secure context (HTTPS or localhost). Running without mock API.');
    return;
  }

  try {
    const { startWorker } = await import('../mocks/browser');
    await startWorker();
    console.log('[MSW] Mock API enabled');
  } catch (error) {
    console.warn('[MSW] Failed to start service worker:', error);
  }
}

export default function App() {
  const [mswReady, setMswReady] = useState(false);

  useEffect(() => {
    enableMocking()
      .then(() => setMswReady(true))
      .catch(() => setMswReady(true));
  }, []);

  if (!mswReady) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--color-primary)] mx-auto mb-4"></div>
          <p className="text-muted-foreground">Initializing application...</p>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <FilterProvider>
            <BrowserRouter>
              <OfflineBanner />
              <Routes>
                {/* Public routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/mfa/setup" element={<MFASetup />} />
                {/* Protected routes */}
                <Route path="/*" element={
                  <ProtectedRoute>
                    <DashboardLayout>
                      <Suspense fallback={<PageLoader />}>
                        <Routes>
                          <Route path="/" element={<ExecutiveOverview />} />
                          <Route path="/progress" element={<LakhpatiProgress />} />
                          <Route path="/income" element={<IncomeInsights />} />
                          <Route path="/enterprise" element={<EnterpriseInsights />} />
                          <Route path="/credit" element={<CreditFinance />} />
                          <Route path="/market" element={<MarketLinkage />} />
                          <Route path="/demographics" element={<Demographics />} />
                          <Route path="/trends" element={<TimeTrends />} />
                          <Route path="/geography" element={<GeographicPerformance />} />
                          <Route path="/interventions" element={<Interventions />} />
                          <Route path="/data-quality" element={<DataQuality />} />
                          <Route path="/members" element={<MemberSearch />} />
                          <Route path="/members/:member_code" element={<MemberDetail />} />
                        </Routes>
                      </Suspense>
                    </DashboardLayout>
                  </ProtectedRoute>
                } />
              </Routes>
            </BrowserRouter>
          </FilterProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}