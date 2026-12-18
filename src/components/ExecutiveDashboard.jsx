import React from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
  Cpu,
  EyeOff,
  IndianRupee,
  Radio,
  ShieldAlert,
  Sun,
  Zap,
} from 'lucide-react';

const COMPARISON_DATA = [
  {
    id: 'manual',
    label: 'Manual Switching',
    sublabel: 'Legacy BESCOM Timer / Operator',
    kwh: 144,
    percentOfMax: 100,
    savings: 'Baseline (0% Saved)',
    color: 'from-rose-500/80 to-rose-600/60',
    borderColor: 'border-rose-500/40',
    textColor: 'text-rose-300',
    detail: 'Suffers from 9:00 AM daytime burn waste & full 100% power draw all night.',
  },
  {
    id: 'ldr',
    label: 'LDR-Only Automation',
    sublabel: 'Dusk-to-Dawn Photosensor',
    kwh: 108,
    percentOfMax: 75,
    savings: '25% Saved',
    color: 'from-amber-500/80 to-amber-600/60',
    borderColor: 'border-amber-500/40',
    textColor: 'text-amber-300',
    detail: 'Cuts daytime waste, but runs at 100% brightness across empty 2:00 AM lanes.',
  },
  {
    id: 'dual',
    label: 'Dual LDR + PIR (LUMINA)',
    sublabel: 'Adaptive 30% Eco-Dim + 100% Motion Boost',
    kwh: 50.4,
    percentOfMax: 35,
    savings: '~65% Saved',
    color: 'from-emerald-400 to-emerald-600',
    borderColor: 'border-emerald-400/60',
    textColor: 'text-emerald-300',
    detail: 'Auto-arms below 40 Lux, holds 30% Eco-Dim standby, boosts to 100% in 0.2s on traffic.',
  },
];

export default function ExecutiveDashboard({
  onlineCount,
  openFaultCount,
  onLaunchOperations,
  onOpenFaults,
}) {
  const isHealthy = onlineCount === 6;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-[11px] font-mono uppercase tracking-wider text-amber-300">
            <Activity className="h-3.5 w-3.5" />
            Executive Grid Telemetry • K.R. Puram &amp; Virgonagar
          </div>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Corridor Performance &amp; Retrofit Overview
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            VTU Innovation &amp; Design Thinking Lab (1BIDTL158) • S.E.A. College of Engineering &amp; Technology, Bengaluru
          </p>
        </div>

        <button
          type="button"
          onClick={onLaunchOperations}
          className="group inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-bold px-6 py-3.5 text-sm sm:text-base transition-all shadow-[0_0_32px_rgba(245,158,11,0.45)] hover:shadow-[0_0_44px_rgba(245,158,11,0.7)]"
        >
          <Radio className="h-4 w-4 animate-pulse" />
          <span>Launch Live Corridor Operations</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </button>
      </div>

      {/* Top Row: 4 Glowing Animated KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* KPI 1: Energy Saved */}
        <div className="glass-card-emerald rounded-2xl p-5 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-emerald-300">
              Energy Saved
            </span>
            <div className="h-9 w-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
              <Zap className="h-4 w-4 text-emerald-400" />
            </div>
          </div>
          <div className="mt-3 font-display text-2xl sm:text-3xl font-bold text-white">
            ~65% Reduction
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs font-mono text-emerald-300/90">
            <span>144 kWh</span>
            <ArrowRight className="h-3 w-3" />
            <span className="font-semibold text-white">50.4 kWh/day</span>
            <span className="text-slate-400">/ 100 poles</span>
          </div>
        </div>

        {/* KPI 2: Annual Corridor Savings */}
        <div className="glass-card-amber rounded-2xl p-5 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-amber-300">
              Annual Corridor Savings
            </span>
            <div className="h-9 w-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
              <IndianRupee className="h-4 w-4 text-amber-400" />
            </div>
          </div>
          <div className="mt-3 font-display text-2xl sm:text-3xl font-bold text-white">
            ₹2.73 Lakhs <span className="text-lg font-medium text-amber-300">/ yr</span>
          </div>
          <div className="mt-2 text-xs font-mono text-slate-300">
            Based on <span className="text-amber-300 font-semibold">₹435/pole</span> retrofit (~58-day payback)
          </div>
        </div>

        {/* KPI 3: PIR Response Latency */}
        <div className="glass-card rounded-2xl p-5 relative overflow-hidden border-sky-500/25">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-sky-300">
              PIR Response Latency
            </span>
            <div className="h-9 w-9 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center">
              <Clock className="h-4 w-4 text-sky-400" />
            </div>
          </div>
          <div className="mt-3 font-display text-2xl sm:text-3xl font-bold text-white">
            0.2 sec
          </div>
          <div className="mt-2 text-xs font-mono text-slate-300">
            Zero dusk switching delay • <span className="text-sky-300">HC-SR501</span> edge interrupt
          </div>
        </div>

        {/* KPI 4: Active Corridor Health */}
        <div
          onClick={onOpenFaults}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') onOpenFaults();
          }}
          className={`rounded-2xl p-5 relative overflow-hidden cursor-pointer transition-all hover:scale-[1.01] ${
            isHealthy
              ? 'glass-card-emerald'
              : 'glass-card border-rose-500/45 shadow-[0_0_28px_-10px_rgba(244,63,94,0.45)]'
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-mono uppercase tracking-wider ${
                isHealthy ? 'text-emerald-300' : 'text-rose-300'
              }`}
            >
              Active Corridor Health
            </span>
            <div
              className={`h-9 w-9 rounded-xl flex items-center justify-center border ${
                isHealthy
                  ? 'bg-emerald-500/15 border-emerald-500/30'
                  : 'bg-rose-500/15 border-rose-500/40'
              }`}
            >
              {isHealthy ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-rose-400 animate-pulse" />
              )}
            </div>
          </div>
          <div className="mt-3 font-display text-2xl sm:text-3xl font-bold text-white">
            {onlineCount} / 6 Poles Online
          </div>
          <div className="mt-2 flex items-center justify-between text-xs font-mono">
            <span className={isHealthy ? 'text-emerald-300' : 'text-rose-300'}>
              {isHealthy
                ? 'All nodes nominal (KRP-01..06)'
                : `${openFaultCount} active fault ticket${openFaultCount > 1 ? 's' : ''}`}
            </span>
            <span className="text-slate-400 underline">Dispatch</span>
          </div>
        </div>
      </div>

      {/* Middle Section: Bar Chart + Field Audit & Hardware Safeguards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Comparison Bar Chart */}
        <div className="lg:col-span-7 glass-card rounded-3xl p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                  <BarChart3 className="h-3.5 w-3.5" />
                  100-Pole Daily Energy Benchmark
                </span>
                <h2 className="mt-1 font-display text-xl font-bold text-white">
                  Switching Architecture Comparison (kWh / day)
                </h2>
              </div>
              <span className="rounded-lg border border-slate-700/80 bg-slate-900/80 px-2.5 py-1 text-xs font-mono text-slate-300">
                120W LED × 12 hrs
              </span>
            </div>

            <div className="mt-6 space-y-5">
              {COMPARISON_DATA.map((item) => (
                <div
                  key={item.id}
                  className={`rounded-2xl border bg-slate-950/60 p-4 ${item.borderColor}`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2.5">
                    <div>
                      <div className="text-sm sm:text-base font-semibold text-white">
                        {item.label}
                      </div>
                      <div className="text-xs text-slate-400">{item.sublabel}</div>
                    </div>
                    <div className="text-right">
                      <span className="font-mono text-lg sm:text-xl font-bold text-white">
                        {item.kwh} kWh
                      </span>
                      <span className={`ml-2 text-xs font-mono ${item.textColor}`}>
                        ({item.savings})
                      </span>
                    </div>
                  </div>

                  {/* Animated Bar Track */}
                  <div className="h-4 w-full rounded-full bg-slate-900 border border-slate-800 overflow-hidden p-0.5">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${item.color} transition-all duration-700`}
                      style={{ width: `${item.percentOfMax}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-400">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
            <span>NET DAILY SAVINGS: 93.6 kWh / 100 POLES</span>
            <span className="text-emerald-400">CO₂ OFFSET: ~28.0 TONNES / YR</span>
          </div>
        </div>

        {/* Field Audit & Hardware Safeguards Card */}
        <div className="lg:col-span-5 glass-card rounded-3xl p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <ShieldAlert className="h-3.5 w-3.5" />
              Engineering Validation
            </span>
            <h2 className="mt-1 font-display text-xl font-bold text-white">
              Field Audit &amp; Hardware Safeguards
            </h2>
            <p className="mt-1.5 text-sm text-slate-400">
              Built directly from on-site observations along the K.R. Puram Hanging Bridge to Virgonagar stretch.
            </p>

            <div className="mt-5 space-y-3.5">
              <div className="rounded-2xl border border-amber-500/25 bg-amber-500/5 p-4 flex gap-3.5">
                <div className="h-10 w-10 shrink-0 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
                  <Sun className="h-5 w-5 text-amber-400" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    K.R. Puram &amp; Virgonagar Field Audit
                  </h3>
                  <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                    Identified persistent <span className="text-amber-300 font-mono">9:00 AM daytime burn waste</span> caused by manual feeder delays. Automated A0 Lux cutoff (&gt;40 Lux) eliminates 100% of post-sunrise consumption.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-4 flex gap-3.5">
                <div className="h-10 w-10 shrink-0 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                  <Clock className="h-5 w-5 text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    5-Second Anti-Flicker Hold Timer
                  </h3>
                  <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                    Non-blocking <span className="font-mono text-emerald-300">millis()</span> latch holds D3 PWM at 100% for 5.0 seconds after each PIR rising edge, preventing strobe cycling in slow-moving traffic.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-sky-500/25 bg-sky-500/5 p-4 flex gap-3.5">
                <div className="h-10 w-10 shrink-0 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center">
                  <EyeOff className="h-5 w-5 text-sky-400" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    Opaque LDR Anti-Glare Hood
                  </h3>
                  <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                    Matte-black optical baffle shields the LDR from passing truck high-beams and luminaire self-feedback, preventing false daylight shutdown at night.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-slate-800 bg-slate-950/75 p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Cpu className="h-5 w-5 text-amber-400" />
              <div>
                <div className="text-xs font-mono text-white">ARDUINO UNO REV3 NODE</div>
                <div className="text-[11px] font-mono text-slate-400">
                  Pins: A0 (LDR) • D2 (HC-SR501) • D3 (PWM)
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onLaunchOperations}
              className="shrink-0 rounded-xl border border-amber-500/40 bg-amber-500/15 hover:bg-amber-500/25 px-3.5 py-2 text-xs font-mono font-semibold text-amber-300 transition-colors"
            >
              Inspect Live -&gt;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
