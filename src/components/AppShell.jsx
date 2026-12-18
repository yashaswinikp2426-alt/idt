import React, { useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  Brain,
  Clock,
  Cpu,
  Database,
  FlaskConical,
  Home,
  MapPin,
  Menu,
  User,
  X,
} from 'lucide-react';

const SIDEBAR_ITEMS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'hardware', label: 'Hardware', icon: Cpu },
  { id: 'design', label: 'Design Thinking', icon: Brain },
  { id: 'testing', label: 'Testing Lab', icon: FlaskConical },
  { id: 'logs', label: 'Data & Logs', icon: Database },
  { id: 'smartcity', label: 'Smart City ROI', icon: MapPin },
];

export default function AppShell({
  activeTab,
  onSelectTab,
  operator,
  onOpenLogin,
  openFaultCount,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString('en-IN', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setClock(
        new Date().toLocaleTimeString('en-IN', {
          hour12: false,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleNav = (id) => {
    onSelectTab(id);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-900 flex">
      {/* Mobile Sidebar Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* LEFT NAVY SIDEBAR */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 shrink-0 bg-gradient-to-b from-[#081935] via-[#07152c] to-[#051022] text-white flex flex-col justify-between transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="px-6 pt-6 pb-5 flex items-center justify-between border-b border-white/10">
            <div className="flex flex-col items-center w-full text-center">
              <div className="h-11 w-11 rounded-2xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center mb-2.5 shadow-[0_0_24px_rgba(245,158,11,0.25)]">
                <Activity className="h-6 w-6 text-amber-400" />
              </div>
              <div className="font-display text-lg font-extrabold tracking-wide text-white leading-tight">
                LUMINA
                <br />
                GRID OS
              </div>
              <p className="mt-1 text-[11px] italic text-slate-300">
                Smart. Sustainable. Automated.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="lg:hidden absolute right-3 top-3 text-slate-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation Items */}
          <nav className="px-3 py-4 space-y-1">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`w-full flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'logs' && openFaultCount > 0 && (
                    <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-mono font-bold text-white">
                      {openFaultCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Footer */}
        <div className="px-5 py-4 border-t border-white/10 text-[11px] font-mono text-slate-400">
          VTU Project | 1BIDTL158
        </div>
      </aside>

      {/* RIGHT MAIN AREA */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* TOP WHITE HEADER */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200/90 px-4 sm:px-6 py-3 flex items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="h-9 w-9 rounded-full bg-gradient-to-br from-amber-500 to-rose-600 flex items-center justify-center text-white font-display font-bold text-xs shadow-sm shrink-0">
              SEA
            </div>
            <div className="leading-tight">
              <div className="text-sm sm:text-base font-bold text-slate-900">
                S.E.A. College of Engineering &amp; Technology
              </div>
              <div className="text-[11px] sm:text-xs text-slate-500">
                Bengaluru &bull; VTU Innovation &amp; Design Thinking Lab
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-4">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Demo Mode
            </span>

            <div className="hidden md:flex items-center gap-1.5 text-xs font-mono text-slate-600 border-l border-slate-200 pl-3">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              <span>{clock}</span>
            </div>

            <button
              type="button"
              onClick={onOpenLogin}
              title={`Signed in as ${operator?.operatorId || 'VTU-JURY-158'} (Click to switch role)`}
              className="h-9 w-9 rounded-full bg-blue-50 border border-blue-200 hover:bg-blue-100 flex items-center justify-center text-blue-700 transition-colors"
            >
              <User className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* CONTENT CANVAS */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
