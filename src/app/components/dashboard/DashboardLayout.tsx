import { ReactNode, useState } from 'react';
import { NavLink } from 'react-router';
import {
  LayoutDashboard,
  TrendingUp,
  IndianRupee,
  Briefcase,
  CreditCard,
  ShoppingBag,
  Users,
  Calendar,
  Map,
  Lightbulb,
  Database,
  Menu,
  Bell,
} from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { DataQualityBanner } from './DataQualityBanner';
import { ExportButton } from './ExportButton';
import { useFilters } from '../../../lib/context/FilterContext';

interface DashboardLayoutProps {
  children: ReactNode;
}

const navigationItems = [
  { icon: LayoutDashboard, label: 'Executive Overview', path: '/' },
  { icon: TrendingUp, label: 'Lakhpati Progress', path: '/progress' },
  { icon: IndianRupee, label: 'Income Insights', path: '/income' },
  { icon: Briefcase, label: 'Enterprise Insights', path: '/enterprise' },
  { icon: CreditCard, label: 'Credit & Finance', path: '/credit' },
  { icon: ShoppingBag, label: 'Market Linkage', path: '/market' },
  { icon: Users, label: 'Demographics', path: '/demographics' },
  { icon: Calendar, label: 'Time Trends', path: '/trends' },
  { icon: Map, label: 'Geographic View', path: '/geography' },
  { icon: Lightbulb, label: 'Interventions', path: '/interventions' },
  { icon: Database, label: 'Data Quality', path: '/data-quality' },
  { icon: Users, label: 'Member Search', path: '/members' },
];

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { dataCompleteness } = useFilters();

  return (
    <div className="flex h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Skip to main content link for keyboard navigation */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[60] focus:px-4 focus:py-2 focus:bg-white focus:text-black focus:rounded focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
          role="button"
          aria-label="Close navigation menu"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              setIsSidebarOpen(false);
            }
          }}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } fixed lg:relative z-50 w-64 h-full bg-gradient-to-b from-gray-900 to-gray-800 border-r border-gray-700/50 transition-transform duration-300 shadow-2xl`}
        role="navigation"
        aria-label="Main navigation"
      >
        <div className="p-4 border-b border-gray-700/50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-[#10b981] to-[#3b82f6] rounded-lg shadow-lg" />
            <div>
              <h2 className="font-semibold text-white">Lakhpati Didi</h2>
              <p className="text-xs text-gray-400">NRLM Dashboard</p>
            </div>
          </div>
        </div>

        <nav className="p-2">
          {navigationItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg mb-1 transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-[#10b981] to-[#059669] text-white shadow-lg'
                    : 'hover:bg-gray-800 text-gray-300 hover:text-white'
                }`
              }
            >
              <item.icon className="w-4 h-4" />
              <span className="text-sm">{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-4 md:px-6 py-4 shadow-sm" role="banner">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 md:gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                aria-label="Toggle navigation menu"
                aria-expanded={isSidebarOpen}
              >
                <Menu className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-base md:text-xl font-semibold">Lakhpati Didi Dashboard</h1>
                <p className="text-xs md:text-sm text-muted-foreground hidden sm:block">
                  Ministry of Rural Development
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 md:gap-3">
              <Badge variant="outline" className="text-xs hidden md:inline-flex" aria-label="Last updated on 27 April 2026 at 10:30 AM">
                Last Updated: 27 Apr 2026, 10:30 AM
              </Badge>
              <Button variant="ghost" size="sm" className="hidden sm:flex" aria-label="Notifications">
                <Bell className="w-4 h-4" />
              </Button>
              <ExportButton pageTitle="Lakhpati Didi Dashboard" />
            </div>
          </div>
        </header>

        {/* Data Quality Warning Banner — shown when completeness < 90% */}
        <DataQualityBanner completeness={dataCompleteness} />

        {/* Main Content Area */}
        <main id="main-content" className="flex-1 overflow-auto p-3 md:p-6 bg-gradient-to-br from-gray-50 via-white to-blue-50/30 relative" role="main">
          {/* Subtle background pattern */}
          <div className="absolute inset-0 opacity-[0.015] pointer-events-none"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }}
          />
          <div className="relative z-10">{children}</div>
        </main>
      </div>
    </div>
  );
}
