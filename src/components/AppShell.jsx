import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Calculator,
  Cpu,
  Database,
  FileText,
  FlaskConical,
  Home,
  LayoutDashboard,
  Lightbulb,
  Menu,
  Settings,
  X,
  Zap,
} from 'lucide-react';
import { useLumina } from '../context/LuminaContext';

const PRIMARY_NAV = [
  { to: '/overview', label: 'Overview', icon: LayoutDashboard },
  { to: '/hardware', label: 'Hardware Sim', icon: Cpu },
  { to: '/design-thinking', label: 'Design Thinking', icon: Lightbulb },
  { to: '/testing-lab', label: 'Testing Lab', icon: FlaskConical },
  { to: '/data-logs', label: 'Data & Logs', icon: Database },
  { to: '/reports', label: 'Reports', icon: FileText },
];

const SECONDARY_NAV = [
  { to: '/smart-city', label: 'Smart City Visual', icon: Activity },
  { to: '/faults', label: 'Fault Monitoring', icon: AlertTriangle },
  { to: '/roi', label: 'ROI Calculator', icon: Calculator },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const PAGE_TITLES = {
  '/overview': 'Engineering Overview',
  '/hardware': 'Hardware Simulation',
  '/design-thinking': 'Design Thinking (1BIDTL158)',
  '/testing-lab': 'Testing & Validation Lab',
  '/data-logs': 'Data & Telemetry Logs',
  '/reports': 'Reports & Faculty Evaluation',
  '/smart-city': 'Smart City Visualization',
  '/faults': 'Fault Monitoring & Dispatch',
  '/roi': 'BESCOM ROI & Payback Model',
  '/settings': 'System Settings',
};

export default function AppShell({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { protoAdc, protoRelayOn, openFaultCount, settings } = useLumina();

  const currentTitle = PAGE_TITLES[location.pathname] || 'Command Workspace';
  const isLight = settings.theme === 'daylight-slate';

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between py-5 px-3.5">
      <div className="space-y-6">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl hover:bg-cyan-500/10 transition-colors"
        >
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 flex items-center justify-center shadow-[0_0_18px_rgba(6,182,212,0.45)] shrink-0">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <div className="min-w-0">
            <div className="font-display text-sm font-bold tracking-tight whitespace-nowrap">
              LUMINA GRID OS
            </div>
            <div className="text-[11px] text-slate-400 truncate">Smart. Sustainable. Automated.</div>
          </div>
        </Link>

        <nav className="space-y-1">
          <div className="px-3 pb-1 text-[11px] font-medium text-slate-400">Core Modules</div>
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/10 text-cyan-300 border border-cyan-500/35'
                      : isLight
                      ? 'text-slate-700 hover:bg-slate-200/70 border border-transparent'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <nav className="space-y-1 pt-2 border-t border-slate-800/60">
          <div className="px-3 pb-1 text-[11px] font-medium text-slate-400">Operations &amp; Config</div>
          {SECONDARY_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/10 text-cyan-300 border border-cyan-500/35'
                      : isLight
                      ? 'text-slate-700 hover:bg-slate-200/70 border border-transparent'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.to === '/faults' && openFaultCount > 0 && (
                  <span className="font-mono text-xs font-semibold text-rose-400 tabular-nums">
                    {openFaultCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 pt-4 border-t border-slate-800/60">
        <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-3 text-xs">
          <div className="font-mono text-[11px] text-cyan-300 font-semibold">
            DEMO / SIMULATION MODE
          </div>
          <div className="mt-1 text-slate-400 leading-relaxed">
            Software-only prototype twin. No physical Arduino connected.
          </div>
          <div className="mt-2 pt-2 border-t border-slate-800/70 flex items-center justify-between font-mono text-[11px] tabular-nums">
            <span className="text-slate-400">A0: {protoAdc} ADC</span>
            <span className={protoRelayOn ? 'text-emerald-400' : 'text-sky-400'}>
              D2: {protoRelayOn ? 'ON' : 'OFF'}
            </span>
          </div>
        </div>

        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-700/70 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white hover:border-cyan-500/40 transition-colors"
        >
          <Home className="h-3.5 w-3.5" />
          <span>Landing Showcase</span>
        </Link>
      </div>
    </div>
  );

  return (
    <div
      className={`min-h-screen bg-grid-obsidian flex ${
        isLight ? 'bg-slate-50 text-slate-900' : 'bg-[#040711] text-slate-100'
      }`}
    >
      {/* Desktop Sidebar */}
      <aside
        className={`no-print hidden lg:block w-64 shrink-0 border-r sticky top-0 h-screen overflow-y-auto ${
          isLight
            ? 'border-slate-200 bg-white/90'
            : 'border-slate-800/80 bg-[#060b18]/90 backdrop-blur-xl'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside
            className={`relative z-10 w-72 max-w-[85vw] h-full overflow-y-auto border-r ${
              isLight
                ? 'border-slate-200 bg-white'
                : 'border-slate-800 bg-[#060b18]'
            }`}
          >
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="absolute top-4 right-4 p-2 rounded-lg text-slate-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar (Strict 3-zone contract) */}
        <header
          className={`no-print sticky top-0 z-30 border-b backdrop-blur-xl ${
            isLight
              ? 'border-slate-200 bg-white/85'
              : 'border-slate-800/80 bg-[#040711]/85'
          }`}
        >
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
                className="lg:hidden p-2 rounded-lg border border-slate-700/60 text-slate-300 hover:text-white"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="flex items-center gap-2 text-sm truncate">
                <span className="text-slate-400 hidden sm:inline">LUMINA GRID OS</span>
                <span className="text-slate-600 hidden sm:inline">/</span>
                <span className="font-display font-semibold truncate">{currentTitle}</span>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-2 text-xs font-mono text-slate-400 whitespace-nowrap shrink-0">
              <span>SIMULATION ONLY</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">A0: {protoAdc} ADC</span>
              <span aria-hidden="true">·</span>
              <span className={protoRelayOn ? 'text-emerald-400' : 'text-cyan-400'}>
                Relay D2: {protoRelayOn ? 'ON' : 'OFF'}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Link
                to="/reports"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold px-3.5 py-2 text-xs whitespace-nowrap shrink-0 transition-colors"
              >
                <BarChart3 className="h-3.5 w-3.5" />
                <span>Faculty Report</span>
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1 mx-auto w-full max-w-[1440px] px-4 sm:px-6 py-6 sm:py-8">
          {children}
        </main>

        <footer className="no-print border-t border-slate-800/70 py-4 px-4 sm:px-6">
          <div className="mx-auto max-w-[1440px] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
            <span>
              LUMINA GRID OS · Automatic Street Light System · VTU Innovation &amp; Design Thinking Lab (1BIDTL158)
            </span>
            <span>S.E.A. College of Engineering &amp; Technology, Bengaluru</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
