import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  CloudRain,
  Cpu,
  EyeOff,
  IndianRupee,
  Layers,
  MapPin,
  Radio,
  ShieldCheck,
  Sun,
  Wrench,
  Zap,
} from 'lucide-react';

const FIELD_FINDINGS = [
  {
    icon: Sun,
    title: '9:00 AM Daytime Burn Waste',
    desc: 'Manual feeder timers frequently leave highway luminaires ON well past sunrise, wasting 100% power in bright daylight.',
    accent: 'text-amber-300 border-amber-500/30 bg-amber-500/10',
  },
  {
    icon: Clock,
    title: 'Delayed Dusk Switching',
    desc: 'Human switching schedules lag behind seasonal sunset shifts, leaving busy commuter junctions dark during peak evening traffic.',
    accent: 'text-sky-300 border-sky-500/30 bg-sky-500/10',
  },
  {
    icon: CloudRain,
    title: 'Monsoon Overcast Dark Spots',
    desc: 'Fixed clock timers fail during heavy Bengaluru cloudbursts when ambient light drops below 40 Lux mid-afternoon.',
    accent: 'text-indigo-300 border-indigo-500/30 bg-indigo-500/10',
  },
  {
    icon: AlertTriangle,
    title: 'Undetected Fused Lamps',
    desc: 'Broken or tripped poles go unnoticed for weeks without citizen complaints; live telemetry flags node faults immediately.',
    accent: 'text-rose-300 border-rose-500/30 bg-rose-500/10',
  },
];

const SAFEGUARD_CARDS = [
  {
    icon: Cpu,
    badge: 'ARDUINO UNO REV3',
    title: 'Dual-Sensor Edge Node',
    desc: 'Pin A0 samples calibrated LDR Lux, Pin D2 captures HC-SR501 PIR rising edges in 0.2s, and Pin D3 drives 0% / 30% / 100% PWM dimming.',
    color: 'border-amber-500/30',
  },
  {
    icon: EyeOff,
    badge: 'OPTICAL BAFFLE',
    title: 'Opaque LDR Anti-Glare Hood',
    desc: 'Angled matte-black optical hood shields the LDR from passing vehicle headlights and luminaire self-illumination feedback.',
    color: 'border-sky-500/30',
  },
  {
    icon: ShieldCheck,
    badge: 'SOFTWARE DEBOUNCE',
    title: 'Anti-Flicker Hold Timer',
    desc: 'Non-blocking millis() latch holds 100% full beam for 5.0s after every motion trigger, eliminating relay chatter in slow traffic.',
    color: 'border-emerald-500/30',
  },
];

const BOM_ROWS = [
  { item: 'HC-SR501 Dual-Element PIR Sensor', pin: 'Digital D2', cost: '₹85' },
  { item: 'GL5528 LDR + Opaque Anti-Glare Hood', pin: 'Analog A0', cost: '₹35' },
  { item: 'MOSFET / Triac PWM Dimming Stage', pin: 'PWM D3', cost: '₹110' },
  { item: 'Microcontroller Node Share & Custom PCB', pin: 'ATmega328P', cost: '₹145' },
  { item: 'IP65 Weatherproof Enclosure & Wiring', pin: 'Pole Mount', cost: '₹60' },
];

export default function LandingPage({ onLaunchCommandCenter }) {
  const [activePole, setActivePole] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActivePole((prev) => (prev + 1) % 5);
    }, 900);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-[#060913] bg-grid-obsidian text-slate-100 relative overflow-hidden">
      {/* Ambient Background Glows */}
      <div className="pointer-events-none fixed -top-48 -left-48 h-[560px] w-[560px] rounded-full bg-amber-500/10 blur-[150px]" />
      <div className="pointer-events-none fixed -bottom-48 -right-40 h-[560px] w-[560px] rounded-full bg-emerald-500/10 blur-[150px]" />

      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#060913]/85 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-[0_0_20px_rgba(245,158,11,0.45)]">
              <Zap className="h-5 w-5 text-slate-950 fill-slate-950" />
            </div>
            <div>
              <span className="font-display text-lg font-bold tracking-tight text-white">
                LUMINA <span className="text-amber-400">GRID OS</span>
              </span>
              <p className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
                Automatic Street Light Command Center
              </p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm text-slate-300">
            <a href="#field-audit" className="hover:text-amber-300 transition-colors">
              Field Audit
            </a>
            <a href="#architecture" className="hover:text-amber-300 transition-colors">
              Architecture
            </a>
            <a href="#hardware-bom" className="hover:text-amber-300 transition-colors">
              Hardware BOM
            </a>
          </nav>

          <button
            type="button"
            onClick={onLaunchCommandCenter}
            className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-semibold px-4 py-2.5 text-xs sm:text-sm transition-all shadow-[0_0_24px_rgba(245,158,11,0.4)]"
          >
            <span>Launch Command Center</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-14 space-y-16">
        {/* HERO SECTION */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-[11px] sm:text-xs font-mono tracking-wider text-emerald-300">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              VTU 1BIDTL158 • K.R. PURAM &amp; VIRGONAGAR SMART CORRIDOR
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.12]">
              Adaptive Highway Lighting.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-emerald-400">
                Zero Daytime Waste.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
              Engineered at <strong className="text-white">S.E.A. College of Engineering &amp; Technology, Bengaluru</strong>, LUMINA GRID OS pairs an Arduino Uno Dual LDR + HC-SR501 PIR sensor retrofit with real-time BESCOM corridor telemetry—cutting energy consumption by ~65% while keeping roads safe.
            </p>

            {/* 3 Impact Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="glass-card-emerald rounded-2xl p-4">
                <div className="text-[10px] font-mono uppercase text-emerald-300 flex items-center gap-1.5">
                  <Activity className="h-3.5 w-3.5" />
                  Power Saved
                </div>
                <div className="mt-1 font-display text-xl font-bold text-white">~65% Power Saved</div>
              </div>
              <div className="glass-card-amber rounded-2xl p-4">
                <div className="text-[10px] font-mono uppercase text-amber-300 flex items-center gap-1.5">
                  <Cpu className="h-3.5 w-3.5" />
                  Motion Boost
                </div>
                <div className="mt-1 font-display text-xl font-bold text-white">0.2s PIR Trigger</div>
              </div>
              <div className="glass-card rounded-2xl p-4 border-sky-500/25">
                <div className="text-[10px] font-mono uppercase text-sky-300 flex items-center gap-1.5">
                  <IndianRupee className="h-3.5 w-3.5" />
                  Unit Capex
                </div>
                <div className="mt-1 font-display text-xl font-bold text-white">₹435/Pole Retrofit</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onLaunchCommandCenter}
                className="group inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-bold px-6 py-3.5 text-sm sm:text-base transition-all shadow-[0_0_32px_rgba(245,158,11,0.45)]"
              >
                <Radio className="h-4 w-4 animate-pulse" />
                <span>Launch Command Center</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
              <a
                href="#field-audit"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-700/80 bg-slate-900/70 hover:border-slate-600 px-5 py-3.5 text-sm font-medium text-slate-200 transition-colors"
              >
                Explore Field Audit
              </a>
            </div>
          </div>

          {/* Interactive Live Animated Dark Highway Preview */}
          <div className="lg:col-span-6 glass-card rounded-3xl p-5 sm:p-6 relative overflow-hidden">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-3">
              <span className="flex items-center gap-1.5 text-amber-300">
                <Radio className="h-3.5 w-3.5 animate-pulse" />
                LIVE CORRIDOR SIMULATION PREVIEW
              </span>
              <span className="text-emerald-400">30% ECO-DIM &rarr; 100% PIR</span>
            </div>

            <div className="relative h-64 sm:h-72 w-full rounded-2xl overflow-hidden bg-gradient-to-b from-[#040814] via-[#081022] to-[#0b1326] border border-slate-800/80">
              <div className="relative z-10 h-full grid grid-cols-5 items-end pb-12 px-3 sm:px-6">
                {[0, 1, 2, 3, 4].map((idx) => {
                  const isBoosted = idx === activePole || idx === (activePole + 4) % 5;
                  return (
                    <div key={idx} className="relative flex flex-col items-center h-full justify-end">
                      <div
                        className={`mb-2 px-2 py-0.5 rounded text-[10px] font-mono border transition-all duration-300 ${
                          isBoosted
                            ? 'bg-amber-500/20 border-amber-400/60 text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.45)]'
                            : 'bg-slate-900/85 border-slate-700/70 text-slate-400'
                        }`}
                      >
                        {isBoosted ? '100% ON' : '30% ECO'}
                      </div>

                      <div className="relative flex flex-col items-center">
                        <div
                          className={`h-2.5 w-7 rounded-full transition-all duration-300 ${
                            isBoosted
                              ? 'bg-amber-200 shadow-[0_0_24px_7px_rgba(251,191,36,0.9)]'
                              : 'bg-amber-500/75 shadow-[0_0_10px_2px_rgba(245,158,11,0.45)]'
                          }`}
                        />
                        <div
                          className={`pointer-events-none absolute top-2.5 w-24 sm:w-28 h-32 ${
                            isBoosted ? 'light-cone-full opacity-95' : 'light-cone-dim opacity-75'
                          }`}
                        />
                        <div className="w-1.5 h-28 sm:h-32 bg-gradient-to-b from-slate-400 to-slate-700 rounded-t" />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Asphalt Road + Moving Vehicle */}
              <div className="absolute inset-x-0 bottom-0 h-14 bg-[#0a0f1a] border-t border-slate-700/80 flex items-center">
                <div className="w-full h-[3px] animate-highway-dash opacity-75" />
                <div
                  className="absolute bottom-4 transition-all duration-700 ease-in-out flex items-center"
                  style={{ left: `${activePole * 19 + 8}%` }}
                >
                  <div className="h-4 w-10 rounded-md bg-gradient-to-r from-slate-700 via-slate-300 to-amber-200 shadow-[0_0_18px_rgba(251,191,36,0.75)] border border-white/40" />
                  <div className="h-3 w-10 -ml-1 bg-gradient-to-r from-amber-300/65 to-transparent blur-[2px]" />
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
              <span>144 kWh/day &rarr; 50.4 kWh/day (100 Poles)</span>
              <span className="text-emerald-400">₹2.73 Lakhs/yr Saved</span>
            </div>
          </div>
        </section>

        {/* FIELD AUDIT & PROBLEM TREE */}
        <section id="field-audit" className="space-y-6 scroll-mt-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div>
              <span className="text-xs font-mono uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" />
                Empathy &amp; Field Exploration (Week 4–8)
              </span>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
                Nandeshwara Layout, Swatantra Nagar &amp; K.R. Puram Audit
              </h2>
            </div>
            <span className="text-xs font-mono text-slate-400">
              10 Stakeholders Interviewed • BESCOM AEE &amp; Lineman Inputs
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FIELD_FINDINGS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="glass-card rounded-2xl p-5 flex flex-col justify-between">
                  <div>
                    <div
                      className={`h-10 w-10 rounded-xl border flex items-center justify-center ${item.accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-white">{item.title}</h3>
                    <p className="mt-2 text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ARCHITECTURE & HARDWARE SAFEGUARDS */}
        <section id="architecture" className="space-y-6 scroll-mt-24">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5" />
              Prototyping &amp; Revisions (Week 9–14)
            </span>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
              Hardware Safeguards &amp; Edge Architecture
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {SAFEGUARD_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.title} className={`glass-card rounded-3xl p-6 border ${card.color}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-amber-300 bg-amber-500/10 border border-amber-500/25 px-2.5 py-1 rounded-full">
                      {card.badge}
                    </span>
                    <Icon className="h-5 w-5 text-slate-300" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-white">{card.title}</h3>
                  <p className="mt-2 text-sm text-slate-400 leading-relaxed">{card.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* HARDWARE BOM */}
        <section id="hardware-bom" className="glass-card rounded-3xl p-6 sm:p-8 scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <span className="text-xs font-mono uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <Wrench className="h-3.5 w-3.5" />
                Retrofit Economics
              </span>
              <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-white">
                ₹435 / Pole Hardware Bill of Materials
              </h2>
            </div>
            <span className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-2 font-mono text-sm font-bold text-emerald-300">
              ~58-Day Payback (100-Pole Pilot)
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
            {BOM_ROWS.map((row) => (
              <div
                key={row.item}
                className="rounded-2xl border border-slate-800 bg-slate-950/75 p-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                    <span>{row.pin}</span>
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  </div>
                  <div className="mt-2 text-xs sm:text-sm font-medium text-white">{row.item}</div>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-800/80 font-mono text-base font-bold text-amber-300">
                  {row.cost}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* BOTTOM CTA BANNER */}
        <section className="glass-card-amber rounded-3xl p-8 sm:p-10 text-center relative overflow-hidden">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Ready to Inspect the Live Corridor?
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
            Proceed to Operator Authentication (with 1-Click Jury Demo Login) to test the 6-pole highway twin, Arduino telemetry console, ROI calculator, and fault dispatch workflow.
          </p>
          <button
            type="button"
            onClick={onLaunchCommandCenter}
            className="mt-6 group inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 hover:to-emerald-300 text-slate-950 font-bold px-7 py-3.5 text-sm sm:text-base transition-all shadow-[0_0_28px_rgba(16,185,129,0.45)]"
          >
            <span>Enter Live Grid Operations</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        </section>
      </main>
    </div>
  );
}
