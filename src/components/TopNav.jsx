import React from 'react';
import {
  AlertTriangle,
  BookOpen,
  Calculator,
  LayoutDashboard,
  LogOut,
  Radio,
  Shield,
  Zap,
} from 'lucide-react';

const NAV_TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'operations', label: 'Live Operations', icon: Radio },
  { id: 'lab', label: 'How It Works & Lab', icon: BookOpen },
  { id: 'roi', label: 'ROI Calculator', icon: Calculator },
  { id: 'faults', label: 'Fault Dispatch', icon: AlertTriangle },
];

export default function TopNav({
  activeTab,
  onSelectTab,
  operator,
  onLogout,
  onlineCount,
  openFaultCount,
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#060913]/85 backdrop-blur-xl">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3 py-3">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-[0_0_18px_rgba(245,158,11,0.4)]">
              <Zap className="h-5 w-5 text-slate-950 fill-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-base sm:text-lg font-bold tracking-tight text-white">
                  LUMINA <span className="text-amber-400">GRID OS</span>
                </span>
                <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-mono text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {onlineCount}/6 ONLINE
                </span>
              </div>
              <p className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
                K.R. Puram – Virgonagar Corridor • VTU 1BIDTL158
              </p>
            </div>
          </div>

          {/* Center Tabs */}
          <nav className="order-3 lg:order-2 w-full lg:w-auto flex items-center gap-1 overflow-x-auto rounded-xl border border-slate-800/90 bg-slate-950/80 p-1">
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectTab(tab.id)}
                  className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs sm:text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-amber-500/20 to-amber-500/10 text-amber-300 border border-amber-500/40 shadow-[0_0_15px_rgba(245,158,11,0.18)]'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/70 border border-transparent'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${isActive ? 'text-amber-400' : 'text-slate-400'}`} />
                  <span>{tab.label}</span>
                  {tab.id === 'faults' && openFaultCount > 0 && (
                    <span className="ml-0.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-mono font-bold text-white">
                      {openFaultCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Operator Badge + Logout */}
          <div className="order-2 lg:order-3 flex items-center gap-2.5">
            <div className="hidden sm:flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900/75 px-3 py-1.5">
              <Shield className="h-4 w-4 text-emerald-400" />
              <div className="leading-tight">
                <div className="text-xs font-mono font-semibold text-white">
                  {operator.operatorId}
                </div>
                <div className="text-[10px] font-mono text-slate-400">{operator.role}</div>
              </div>
            </div>

            <button
              type="button"
              onClick={onLogout}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/80 hover:border-rose-500/50 hover:bg-rose-500/10 hover:text-rose-300 px-3 py-2 text-xs font-medium text-slate-300 transition-all"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
