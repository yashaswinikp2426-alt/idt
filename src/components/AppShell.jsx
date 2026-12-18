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
  LayoutGrid,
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
import BrandLogo from './BrandLogo';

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

const MOBILE_BOTTOM_TABS = [
  { to: '/overview', label: 'Overview', icon: BarChart3 },
  { to: '/hardware', label: 'Hardware', icon: Cpu },
  { to: '/data-logs', label: 'Logs', icon: Database },
  { to: '/faults', label: 'Alerts', icon: AlertTriangle, badge: true },
];

const ROUTE_TITLES = {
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

  const isDark = settings.theme === 'obsidian-navy';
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
      theme: isDark ? 'clay-light' : 'obsidian-navy',
      themeVersion: 3,
    }));
  };

  const sidebarSurface = isDark
    ? 'bg-[#0B1426] text-slate-100 border-r border-slate-800'
    : 'bg-[#F4F7FC] text-slate-800 border-r border-slate-200';

  const sidebarMarkup = (
    <div className={`flex flex-col min-h-full justify-between select-none ${sidebarSurface}`}>
      <div>
        <div
          className={`flex items-center justify-between gap-2 px-4 sm:px-5 py-4 border-b ${
            isDark ? 'border-slate-800' : 'border-slate-200'
          }`}
        >
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3 min-w-0"
          >
            <BrandLogo size="md" variant="icon" />
            <div className="min-w-0">
              <div className="font-display text-base font-extrabold tracking-tight leading-tight text-slate-900 dark:text-white truncate">
                LUMINA <span className="text-[#1D4ED8] dark:text-sky-400">GRID OS</span>
              </div>
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Smart. Sustainable.
              </div>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="px-3.5 py-3.5 space-y-1.5">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `min-h-[44px] flex items-center justify-between gap-2.5 rounded-2xl px-3.5 py-2.5 text-[13px] font-semibold whitespace-nowrap transition-all ${
                    isActive
                      ? 'clay-btn-primary text-white'
                      : isDark
                      ? 'text-slate-300 hover:text-white hover:bg-[#152340]'
                      : 'text-slate-700 hover:text-slate-900 hover:bg-white hover:shadow-[4px_6px_14px_rgba(148,163,184,0.16)]'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge && openFaultCount > 0 && (
                  <span className="font-mono text-[11px] font-bold tabular-nums text-rose-600 dark:text-rose-300">
                    {openFaultCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div
        className={`p-4 border-t space-y-2.5 ${
          isDark ? 'border-slate-800 bg-[#0B1426]' : 'border-slate-200 bg-[#F4F7FC]'
        }`}
      >
        {session?.operatorId && (
          <div className="clay-well px-3 py-2.5 rounded-2xl text-xs flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] opacity-75">Active Session</div>
              <div className="font-mono font-semibold truncate">{session.operatorId}</div>
            </div>
            <Link
              to="/login"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D4ED8] dark:text-sky-300 hover:underline whitespace-nowrap shrink-0 py-1"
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
          className="clay-btn-soft min-h-[44px] w-full flex items-center justify-center gap-2 rounded-2xl px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-300 transition-all"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Logout</span>
        </button>

        <div className="pt-0.5 text-center text-[11px] font-medium text-slate-500 dark:text-slate-400">
          Automatic Street Light System
        </div>
      </div>
    </div>
  );

  return (
    <div
      className={`min-h-screen flex ${
        isDark ? 'bg-[#070E1D] text-slate-100' : 'bg-[#EDF2F8] text-slate-900'
      }`}
    >
      {/* Desktop Fixed Solid Sidebar */}
      <aside
        className={`no-print hidden lg:block w-60 shrink-0 sticky top-0 h-screen overflow-y-auto z-30 ${sidebarSurface}`}
      >
        {sidebarMarkup}
      </aside>

      {/* Mobile Full-Height Solid Opaque Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside
            className={`relative z-10 w-72 max-w-[85vw] h-full overflow-y-auto shadow-2xl ${sidebarSurface}`}
          >
            {sidebarMarkup}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* 100% Solid Opaque Top Navigation Bar */}
        <header
          className={`no-print sticky top-0 z-20 border-b ${
            isDark
              ? 'bg-[#0B1426] border-slate-800 text-white'
              : 'bg-[#F7F9FC] border-slate-200 text-slate-900'
          }`}
        >
          <div className="mx-auto max-w-[1440px] px-3.5 sm:px-7 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden clay-btn-soft min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl shrink-0"
              >
                <Menu className="h-5 w-5" />
              </button>
              <Link
                to="/overview"
                className="inline-flex items-center whitespace-nowrap shrink-0 min-w-0"
              >
                <BrandLogo size="sm" textClassName="text-sm sm:text-lg" />
              </Link>
            </div>

            {/* Center Page Title & Clock */}
            <div className="hidden md:flex items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
              <span className="font-semibold text-slate-700 dark:text-slate-200">{currentTitle}</span>
              <span aria-hidden="true">&middot;</span>
              <span className="font-mono tabular-nums inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {clock}
              </span>
            </div>

            {/* Right Controls: Solid Theme Switch, Profile, Logout */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleLightDark}
                aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                className="clay-btn-soft min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-2xl px-2.5 sm:px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0"
              >
                {isDark ? (
                  <>
                    <Sun className="h-4 w-4 text-amber-400" />
                    <span className="hidden sm:inline">Light Mode</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-4 w-4 text-slate-700" />
                    <span className="hidden sm:inline">Dark Mode</span>
                  </>
                )}
              </button>

              <Link
                to="/settings"
                aria-label="Settings and Profile"
                className="clay-btn-soft min-h-[40px] min-w-[40px] rounded-2xl flex items-center justify-center shrink-0"
              >
                <User className="h-4 w-4 text-[#1D4ED8] dark:text-sky-300" />
              </Link>

              <button
                type="button"
                onClick={() => onLogout?.()}
                aria-label="Logout"
                className="clay-btn-soft min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-2xl px-2.5 sm:px-3.5 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300 whitespace-nowrap shrink-0"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 mx-auto w-full max-w-[1440px] px-3.5 sm:px-7 pt-4 sm:pt-6 pb-20 lg:pb-8">
          {/* Back Button & Breadcrumb Bar on Workspace Sub-Pages */}
          <div className="no-print mb-4 sm:mb-5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              {!isWorkspaceRoot && (
                <button
                  type="button"
                  onClick={handleBack}
                  className="clay-btn-soft min-h-[40px] inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  <ArrowLeft className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-sky-400" />
                  <span>Back</span>
                </button>
              )}

              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 min-w-0">
                <Link to="/" className="hover:text-[#1D4ED8] dark:hover:text-sky-300 font-medium shrink-0">
                  Home
                </Link>
                <span className="shrink-0">/</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                  {currentTitle}
                </span>
              </div>
            </div>

            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] dark:text-sky-300 hover:underline whitespace-nowrap"
            >
              <Home className="h-3.5 w-3.5" />
              <span>Landing Page</span>
            </Link>
          </div>

          {children}
        </main>

        {/* Mobile Bottom Thumb-Zone Tab Bar (Solid Opaque) */}
        <nav
          aria-label="Mobile quick navigation"
          className={`no-print lg:hidden fixed bottom-0 left-0 right-0 z-30 h-14 border-t grid grid-cols-5 items-center ${
            isDark
              ? 'bg-[#0B1426] border-slate-800 text-slate-300'
              : 'bg-[#F7F9FC] border-slate-200 text-slate-600'
          }`}
        >
          {MOBILE_BOTTOM_TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                className={({ isActive }) =>
                  `relative flex flex-col items-center justify-center h-full gap-0.5 text-[10px] font-semibold transition-colors ${
                    isActive
                      ? 'text-[#1D4ED8] dark:text-sky-400'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`
                }
              >
                <Icon className="h-[18px] w-[18px]" />
                <span>{tab.label}</span>
                {tab.badge && openFaultCount > 0 && (
                  <span className="absolute top-1.5 right-3.5 h-4 min-w-[16px] px-1 rounded-full bg-rose-600 text-[9px] font-mono font-bold text-white flex items-center justify-center">
                    {openFaultCount}
                  </span>
                )}
              </NavLink>
            );
          })}

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="flex flex-col items-center justify-center h-full gap-0.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          >
            <LayoutGrid className="h-[18px] w-[18px]" />
            <span>Menu</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
