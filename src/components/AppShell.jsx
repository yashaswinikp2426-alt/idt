import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  BrainCircuit,
  Clock,
  Cpu,
  Database,
  FileText,
  FlaskConical,
  Home,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  Moon,
  Settings,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useLumina } from '../context/LuminaContext';
import QuickScenarioToolbar from './QuickScenarioToolbar';

const SIDEBAR_ITEMS = [
  { to: '/overview', label: 'Overview', icon: BarChart3 },
  { to: '/hardware', label: 'Hardware', icon: Cpu },
  { to: '/design-thinking', label: 'Design Thinking', icon: BrainCircuit },
  { to: '/testing-lab', label: 'Testing Lab', icon: FlaskConical },
  { to: '/data-logs', label: 'Data & Logs', icon: Database },
  { to: '/reports', label: 'Reports', icon: FileText },
  { to: '/smart-city', label: 'Smart City', icon: MapPin },
  { to: '/faults', label: 'Fault Alerts', icon: AlertTriangle, badge: true },
  { to: '/settings', label: 'Settings', icon: Settings },
  { to: '/', label: 'Landing Page', icon: Home },
];

const ROUTE_TITLES = {
  '/': 'Home',
  '/overview': 'Overview Dashboard',
  '/hardware': 'Hardware Simulation',
  '/design-thinking': 'Design Thinking',
  '/testing-lab': 'Testing Lab',
  '/data-logs': 'Data & Logs',
  '/reports': 'Reports & Analytics',
  '/smart-city': 'Smart City Visualization',
  '/faults': 'Fault Alerts & Dispatch',
  '/roi': 'ROI Calculator',
  '/settings': 'Settings',
};

function StreetlampLogo({ lightSurface = true }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className="h-9 w-9 shrink-0"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fde047" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#f59e0b" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="43" cy="18" r="14" fill="url(#lampGlow)" />
      <path
        d="M24 56 L24 22 C24 14 31 12 40 15"
        fill="none"
        stroke={lightSurface ? '#1e3a8a' : '#e2e8f0'}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <ellipse cx="42" cy="16" rx="7" ry="3.2" fill="#f59e0b" />
    </svg>
  );
}

export default function AppShell({ children, session, onLogout }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString('en-IN', { hour12: false })
  );
  const { openFaultCount, settings, setSettings } = useLumina();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const t = setInterval(() => {
      setClock(new Date().toLocaleTimeString('en-IN', { hour12: false }));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const isDarkCanvas =
    settings.theme === 'obsidian-navy' || settings.theme === 'midnight-cyan';
  const isLightSidebar = settings.theme === 'clay-light';
  const isWorkspaceRoot = location.pathname === '/overview';
  const currentTitle = ROUTE_TITLES[location.pathname] || 'Dashboard';

  const handleBack = () => {
    const historyIdx = window.history.state?.idx ?? 0;
    if (historyIdx > 0) {
      navigate(-1);
    } else {
      navigate('/overview');
    }
  };

  const toggleLightDark = () => {
    setSettings((prev) => ({
      ...prev,
      theme: isDarkCanvas ? 'clay-light' : 'obsidian-navy',
      themeVersion: 2,
    }));
  };

  const sidebarMarkup = (
    <div
      className={`flex flex-col h-full justify-between select-none ${
        isLightSidebar
          ? 'bg-[#F4F7FC] text-slate-800 border-r border-slate-200/90'
          : 'bg-gradient-to-b from-[#0A193A] via-[#081532] to-[#050E24] text-white'
      }`}
    >
      <div>
        {/* Brand Block */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className={`flex items-center gap-3 px-5 py-5 border-b ${
            isLightSidebar ? 'border-slate-200/80' : 'border-white/10'
          }`}
        >
          <div
            className={`h-11 w-11 rounded-2xl flex items-center justify-center shrink-0 ${
              isLightSidebar ? 'clay-tile' : 'bg-white/10 border border-white/15'
            }`}
          >
            <StreetlampLogo lightSurface={isLightSidebar} />
          </div>
          <div className="min-w-0">
            <div
              className={`font-display text-base font-extrabold tracking-tight leading-tight ${
                isLightSidebar ? 'text-slate-900' : 'text-white'
              }`}
            >
              LUMINA
              <span className={isLightSidebar ? ' text-[#1D4ED8]' : ' text-sky-300'}>
                {' '}
                GRID OS
              </span>
            </div>
            <div
              className={`text-[11px] font-medium ${
                isLightSidebar ? 'text-slate-500' : 'text-slate-300'
              }`}
            >
              Smart. Sustainable.
            </div>
          </div>
        </Link>

        {/* Nav List */}
        <nav className="px-3.5 py-4 space-y-1.5">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between gap-2.5 rounded-2xl px-3.5 py-2.5 text-[13px] font-semibold whitespace-nowrap transition-all ${
                    isActive
                      ? 'clay-btn-primary text-white'
                      : isLightSidebar
                      ? 'text-slate-600 hover:text-slate-900 hover:bg-white/90 hover:shadow-[4px_6px_14px_rgba(148,163,184,0.16)]'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge && openFaultCount > 0 && (
                  <span
                    className={`font-mono text-[11px] font-bold tabular-nums ${
                      isLightSidebar ? 'text-rose-600' : 'text-rose-300'
                    }`}
                  >
                    {openFaultCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom Operator & Logout */}
      <div
        className={`p-4 border-t space-y-2.5 ${
          isLightSidebar ? 'border-slate-200/80' : 'border-white/10'
        }`}
      >
        {session?.operatorId && (
          <div
            className={`px-3 py-2.5 rounded-2xl text-xs flex items-center justify-between gap-2 ${
              isLightSidebar
                ? 'clay-well text-slate-600'
                : 'bg-white/5 border border-white/10 text-slate-300'
            }`}
          >
            <div className="min-w-0">
              <div className="text-[10px] opacity-75">Active Session</div>
              <div className="font-mono font-semibold truncate">{session.operatorId}</div>
            </div>
            <Link
              to="/login"
              onClick={() => setMobileOpen(false)}
              className={`inline-flex items-center gap-1 text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                isLightSidebar ? 'text-[#1D4ED8] hover:underline' : 'text-sky-300 hover:underline'
              }`}
            >
              <LogIn className="h-3 w-3" />
              <span>Login</span>
            </Link>
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            onLogout?.();
          }}
          className={`w-full flex items-center justify-center gap-2 rounded-2xl px-3.5 py-2.5 text-xs font-semibold transition-all ${
            isLightSidebar
              ? 'clay-btn-soft text-rose-700 hover:text-rose-800'
              : 'border border-rose-400/35 bg-rose-500/15 hover:bg-rose-500/25 text-rose-200'
          }`}
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Logout</span>
        </button>

        <div
          className={`pt-1 text-center text-[11px] font-medium ${
            isLightSidebar ? 'text-slate-500' : 'text-slate-400'
          }`}
        >
          Automatic Street Light System
        </div>
      </div>
    </div>
  );

  return (
    <div
      className={`min-h-screen flex ${
        isDarkCanvas ? 'bg-[#070E1D] text-slate-100' : 'bg-[#EDF2F8] text-slate-900'
      }`}
    >
      {/* Desktop Fixed Sidebar */}
      <aside className="no-print hidden lg:block w-60 shrink-0 sticky top-0 h-screen overflow-y-auto z-30">
        {sidebarMarkup}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 h-full overflow-y-auto shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close sidebar"
              className={`absolute top-4 right-3 p-1.5 rounded-xl ${
                isLightSidebar ? 'text-slate-500 hover:text-slate-900' : 'text-slate-300 hover:text-white'
              }`}
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarMarkup}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean 3-Zone Top Header Bar */}
        <header
          className={`no-print sticky top-0 z-20 border-b backdrop-blur-md ${
            isDarkCanvas
              ? 'bg-[#0B1426]/90 border-slate-800 text-white'
              : 'bg-[#F7F9FC]/90 border-slate-200/80 text-slate-900'
          }`}
        >
          <div className="mx-auto max-w-[1440px] px-4 sm:px-7 h-16 flex items-center justify-between gap-6">
            {/* Zone 1: Menu + Single-line Wordmark */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
                className="lg:hidden clay-btn-soft p-2 rounded-xl"
              >
                <Menu className="h-5 w-5" />
              </button>
              <Link
                to="/"
                className="font-display text-base sm:text-lg font-extrabold tracking-tight whitespace-nowrap shrink-0"
              >
                LUMINA <span className="text-[#1D4ED8] dark:text-sky-400">GRID OS</span>
              </Link>
            </div>

            {/* Zone 2: Quick Action Toolbar for Instant Lighting Scenario Testing */}
            <div className="hidden md:flex items-center justify-center">
              <QuickScenarioToolbar />
            </div>

            {/* Zone 3: Theme Switch, Account, Logout */}
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="hidden 2xl:flex items-center gap-1.5 font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums pr-1">
                <Clock className="h-3.5 w-3.5" />
                <span>{clock}</span>
              </div>

              <button
                type="button"
                onClick={toggleLightDark}
                aria-label={isDarkCanvas ? 'Switch to Light Clay Mode' : 'Switch to Dark Mode'}
                className="clay-btn-soft inline-flex items-center gap-1.5 rounded-2xl px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0"
              >
                {isDarkCanvas ? (
                  <>
                    <Sun className="h-3.5 w-3.5 text-amber-400" />
                    <span className="hidden sm:inline">Light Mode</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5 text-slate-600" />
                    <span className="hidden sm:inline">Dark</span>
                  </>
                )}
              </button>

              <Link
                to="/settings"
                aria-label="Settings and Profile"
                className="clay-btn-soft h-9 w-9 rounded-2xl flex items-center justify-center shrink-0"
              >
                <User className="h-4 w-4 text-[#1D4ED8] dark:text-sky-300" />
              </Link>

              <button
                type="button"
                onClick={() => onLogout?.()}
                className="clay-btn-soft inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300 whitespace-nowrap shrink-0"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Logout</span>
              </button>
            </div>
          </div>

          {/* Mobile Quick Scenario Strip */}
          <div className="md:hidden border-t border-slate-200/70 dark:border-slate-800 px-4 py-2 overflow-x-auto">
            <QuickScenarioToolbar />
          </div>
        </header>

        <main className="flex-1 mx-auto w-full max-w-[1440px] px-4 sm:px-7 py-5 sm:py-6">
          {/* Back Button & Breadcrumb Bar on Workspace Sub-Pages */}
          <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              {!isWorkspaceRoot && (
                <button
                  type="button"
                  onClick={handleBack}
                  className="clay-btn-soft inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  <ArrowLeft className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-sky-400" />
                  <span>Back</span>
                </button>
              )}

              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Link to="/" className="hover:text-[#1D4ED8] dark:hover:text-sky-300 font-medium">
                  Landing
                </Link>
                <span>/</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {currentTitle}
                </span>
              </div>
            </div>

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] dark:text-sky-300 hover:underline whitespace-nowrap"
            >
              <Home className="h-3.5 w-3.5" />
              <span>Landing Page</span>
            </Link>
          </div>

          {children}
        </main>
      </div>
    </div>
  );
}
