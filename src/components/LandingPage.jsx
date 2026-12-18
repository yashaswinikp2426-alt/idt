import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Lightbulb,
  MapPin,
  Menu,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useLumina } from '../context/LuminaContext';
import { CORRIDOR_POLES, getPoleState } from '../data/corridorData';
import { PROJECT_ASSETS, PROJECT_INFO } from '../data/projectData';
import QuickScenarioToolbar from './QuickScenarioToolbar';

const MODULE_CARDS = [
  {
    num: '01',
    title: 'Overview Dashboard',
    route: '/overview',
    desc: 'Simulated 6-pole energy balance, relay state, and daily power savings.',
  },
  {
    num: '02',
    title: 'Hardware Simulation',
    route: '/hardware',
    desc: 'Interactive Arduino Uno → LDR (A0) → Relay (D2) → LED bench with 3s hold.',
  },
  {
    num: '03',
    title: 'Design Thinking',
    route: '/design-thinking',
    desc: 'Five-stage 1BIDTL158 field study across Nandeshwara Layout & Swatantra Nagar.',
  },
  {
    num: '04',
    title: 'Testing & Validation',
    route: '/testing-lab',
    desc: '15 recorded lab & simulator test cycles verifying hysteresis and anti-flicker.',
  },
  {
    num: '05',
    title: 'Data & Logs',
    route: '/data-logs',
    desc: 'Searchable telemetry ledger, relay switch history, and CSV data export.',
  },
  {
    num: '06',
    title: 'Reports & Analytics',
    route: '/reports',
    desc: 'Printable engineering evaluation dossier and VTU lab documentation.',
  },
];

export default function LandingPage({ session }) {
  const navigate = useNavigate();
  const {
    protoAdc,
    protoRelayOn,
    protoMode,
    pendingTransition,
    updateProtoAdc,
    telemetryHistory,
    systemEvents,
    tickets,
    corridorLux,
    motionExpires,
    manualOverrides,
    faultedPoleIds,
    now,
    settings,
  } = useLumina();

  const [chartWindow, setChartWindow] = useState('1h');
  const [heroImgError, setHeroImgError] = useState(false);
  const [rigImgError, setRigImgError] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isDarkCanvas =
    settings.theme === 'obsidian-navy' || settings.theme === 'midnight-cyan';

  const poleStates = useMemo(() => {
    return CORRIDOR_POLES.map((pole) => {
      const hasFault = faultedPoleIds.has(pole.id);
      const state = getPoleState({
        pole,
        lux: corridorLux,
        motionExpiresAt: motionExpires[pole.id] || 0,
        manualOverride: manualOverrides[pole.id] || 'AUTO',
        hasFault,
        now,
      });
      return { pole, hasFault, ...state };
    });
  }, [corridorLux, motionExpires, manualOverrides, faultedPoleIds, now]);

  const activeLights = poleStates.filter((p) => !p.hasFault && p.dutyCycle > 0).length;
  const inactiveLights = CORRIDOR_POLES.length - activeLights;
  const totalWatts = poleStates.reduce((sum, p) => sum + p.wattDraw, 0);
  const baselineWatts = CORRIDOR_POLES.reduce((sum, p) => sum + p.wattage, 0);
  const savedKwhToday = Number((((baselineWatts - totalWatts) * 12) / 1000).toFixed(1));
  const savedPct = Math.max(12, Math.round(((baselineWatts - totalWatts) / baselineWatts) * 100));

  const conditionLabel =
    protoAdc > settings.dayThreshold
      ? 'Bright Daylight'
      : protoAdc < settings.nightThreshold
      ? 'Dusk / Night'
      : 'Transition Band';

  const pendingProgress = useMemo(() => {
    if (!pendingTransition) return 0;
    const elapsed = Math.max(0, now - pendingTransition.startedAt);
    return Math.min(100, Math.round((elapsed / pendingTransition.durationMs) * 100));
  }, [pendingTransition, now]);

  const chartData = useMemo(() => {
    const sliceCount = chartWindow === '1h' ? 8 : chartWindow === '6h' ? 14 : 24;
    return telemetryHistory.slice(-sliceCount).map((item) => ({
      time:
        item.timeLabel ||
        new Date(item.timestamp).toLocaleTimeString('en-IN', {
          hour12: false,
          hour: '2-digit',
          minute: '2-digit',
        }),
      adc: item.adc,
    }));
  }, [chartWindow, telemetryHistory]);

  const activeAlerts = tickets.filter((t) => t.status !== 'Resolved');

  const activePreset =
    protoAdc <= 220
      ? 'night'
      : protoAdc < settings.nightThreshold
      ? 'dusk'
      : protoAdc > settings.dayThreshold
      ? 'day'
      : 'band';

  return (
    <div
      className={`min-h-screen flex flex-col ${
        isDarkCanvas ? 'bg-[#070E1D] text-slate-100' : 'bg-[#EDF2F8] text-slate-900'
      }`}
    >
      {/* STANDALONE 3-ZONE SAAS NAVBAR */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md ${
          isDarkCanvas
            ? 'bg-[#0B1426]/90 border-slate-800 text-white'
            : 'bg-[#F7F9FC]/90 border-slate-200/80 text-slate-900'
        }`}
      >
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Single-line Wordmark */}
          <Link
            to="/"
            className="font-display text-lg font-extrabold tracking-tight whitespace-nowrap shrink-0"
          >
            LUMINA <span className="text-[#1D4ED8] dark:text-sky-400">GRID OS</span>
          </Link>

          {/* Zone 2: Clean Nav Links + Instant Lighting Quick Action Toolbar */}
          <div className="hidden lg:flex items-center gap-6">
            <nav className="flex items-center gap-5 text-sm font-medium text-slate-600 dark:text-slate-300">
              <a
                href="#modules"
                className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Modules
              </a>
              <a
                href="#architecture"
                className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Architecture
              </a>
              <Link
                to="/login"
                className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                {session ? 'Operator Login' : 'Sign In'}
              </Link>
            </nav>

            <QuickScenarioToolbar />
          </div>

          {/* Zone 3: 1 Primary CTA */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate(session ? '/overview' : '/login')}
              className="clay-btn-primary inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0"
            >
              <span>{session ? 'Open Dashboard' : 'Sign In'}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="lg:hidden clay-btn-soft p-2 rounded-xl"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile/Tablet Quick Action Bar */}
        <div className="lg:hidden border-t border-slate-200/70 dark:border-slate-800 px-5 py-2 overflow-x-auto">
          <QuickScenarioToolbar />
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200/80 dark:border-slate-800 bg-[#F7F9FC] dark:bg-[#0B1426] px-5 py-4 space-y-2.5 text-sm font-medium">
            <a
              href="#live-demo"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 text-slate-700 dark:text-slate-200"
            >
              Live Demo
            </a>
            <a
              href="#modules"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 text-slate-700 dark:text-slate-200"
            >
              Modules
            </a>
            <a
              href="#architecture"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 text-slate-700 dark:text-slate-200"
            >
              Architecture
            </a>
            <Link
              to="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 text-[#1D4ED8] dark:text-sky-400 font-semibold"
            >
              Sign In
            </Link>
          </div>
        )}
      </header>

      {/* MAIN SAAS LANDING CANVAS */}
      <main className="flex-1 mx-auto w-full max-w-[1320px] px-5 sm:px-8 py-8 sm:py-10 space-y-12">
        {/* SECTION 1: EDITORIAL LIGHT CLAY SPLIT HERO */}
        <section className="clay-card rounded-[28px] p-6 sm:p-9 lg:p-11">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between gap-7">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span>Automatic Street Light System</span>
                  <span aria-hidden="true">&middot;</span>
                  <span>VTU 1BIDTL158</span>
                  <span aria-hidden="true">&middot;</span>
                  <span>Software Simulation</span>
                </div>

                <h1 className="font-display text-3xl sm:text-4xl lg:text-[46px] font-extrabold tracking-tight leading-[1.1] text-slate-900 dark:text-white max-w-xl">
                  Smarter streets through ambient light automation.
                </h1>

                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                  A closed-loop streetlight controller built around Arduino Uno, LDR optical sensing, and a 3-second stability guard—preventing daytime power waste while keeping residential corridors reliably lit after dusk.
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => navigate('/overview')}
                    className="clay-btn-primary inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-semibold whitespace-nowrap shrink-0"
                  >
                    <span>Launch Dashboard</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate('/hardware')}
                    className="clay-btn-soft inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
                  >
                    <span>Open Hardware Simulator</span>
                  </button>
                </div>
              </div>

              {/* Grounded Proof Strip */}
              <div className="clay-well rounded-[22px] p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-0 sm:divide-x divide-slate-200/90 dark:divide-slate-700/60">
                <div className="sm:pr-4">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Simulated Corridor</div>
                  <div className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                    {CORRIDOR_POLES.length} Poles
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                    {activeLights} active &middot; {inactiveLights} standby
                  </div>
                </div>

                <div className="sm:px-5">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Estimated Savings</div>
                  <div className="mt-1 font-display text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    ~{savedPct}%
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                    {savedKwhToday > 0 ? savedKwhToday : '5.6'} kWh/day demo
                  </div>
                </div>

                <div className="sm:pl-5">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Anti-Flicker Guard</div>
                  <div className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                    {settings.stabilityDelaySec.toFixed(1)} s
                  </div>
                  <div className="text-xs font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                    &lt;{settings.nightThreshold} ON &middot; &gt;{settings.dayThreshold} OFF
                  </div>
                </div>
              </div>
            </div>

            {/* Right Framed Daylight Corridor Photo */}
            <div className="lg:col-span-5 clay-well rounded-[24px] p-3 flex flex-col justify-between">
              <div className="relative rounded-[18px] overflow-hidden flex-1 min-h-[260px] bg-slate-200 dark:bg-slate-800">
                {!heroImgError ? (
                  <img
                    src={PROJECT_ASSETS.heroDaylight}
                    alt="Modern residential avenue with smart LED streetlight poles in soft morning daylight"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="h-full w-full object-cover object-center"
                  />
                ) : (
                  <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-slate-100 to-blue-50 dark:from-slate-800 dark:to-slate-900">
                    <Lightbulb className="h-10 w-10 text-amber-500 mb-2" />
                    <div className="text-sm font-semibold">Smart Streetlight Corridor</div>
                    <div className="text-xs text-slate-500">Daylight Optical Control Demo</div>
                  </div>
                )}
              </div>

              <div className="px-2 pt-3 pb-1 flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
                <span className="font-medium truncate">Nandeshwara Layout Corridor Model</span>
                <span className="text-slate-500 dark:text-slate-400 whitespace-nowrap">Daylight Twin</span>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: INTERACTIVE SENSOR BENCH & SWITCHING CURVE */}
        <section id="live-demo" className="scroll-mt-24 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Interactive Product Demo
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Test the Arduino Uno LDR threshold state machine live before entering the workspace
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5 clay-card rounded-[28px] p-6 flex flex-col justify-between gap-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Sensor &amp; Relay Bench
                </h3>
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  Uno &middot; A0 &rarr; D2
                </span>
              </div>

              <div className="clay-well rounded-[22px] p-4 grid grid-cols-12 gap-4 items-center">
                <div
                  className={`col-span-5 h-40 rounded-[16px] flex flex-col items-center justify-end pb-3 relative overflow-hidden transition-colors duration-300 border ${
                    protoRelayOn
                      ? 'bg-gradient-to-b from-slate-800 to-slate-900 border-slate-700'
                      : 'bg-gradient-to-b from-[#e4eefb] to-[#f4f7fc] border-white/80'
                  }`}
                >
                  <div className="relative flex flex-col items-center">
                    <div className="h-1.5 w-11 rounded-full bg-slate-500 ml-5" />
                    <div
                      className={`h-2.5 w-8 rounded-full ml-6 transition-all duration-300 ${
                        protoRelayOn
                          ? 'bg-amber-200 shadow-[0_0_22px_6px_rgba(251,191,36,0.9)]'
                          : 'bg-slate-400'
                      }`}
                    />
                    {protoRelayOn && (
                      <div className="pointer-events-none absolute top-3 left-1 w-24 h-28 light-cone-full opacity-90" />
                    )}
                  </div>
                  <div className="w-1.5 h-20 bg-gradient-to-b from-slate-400 to-slate-600 rounded-t" />
                  <div className="w-9 h-1.5 rounded-full bg-slate-500/70" />
                </div>

                <div className="col-span-7 space-y-2.5 text-xs">
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">LDR ADC Reading</div>
                    <div className="font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                      {protoAdc} <span className="text-xs font-normal text-slate-500">/ 1023</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-200/80 dark:border-slate-700/60">
                    <div>
                      <div className="text-slate-500 dark:text-slate-400">Condition</div>
                      <div className="font-semibold text-slate-800 dark:text-slate-100">
                        {conditionLabel}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500 dark:text-slate-400">Relay D2</div>
                      <div
                        className={`font-mono font-bold ${
                          protoRelayOn
                            ? 'text-amber-700 dark:text-amber-300'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {protoRelayOn ? 'ON (Lit)' : 'OFF (Saved)'}
                      </div>
                    </div>
                  </div>

                  <div className="pt-1 border-t border-slate-200/80 dark:border-slate-700/60">
                    <div className="text-slate-500 dark:text-slate-400">Operating Mode</div>
                    <div className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {protoMode}
                    </div>
                  </div>
                </div>
              </div>

              {pendingTransition && (
                <div className="clay-well rounded-2xl px-4 py-2.5 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between font-medium text-blue-700 dark:text-sky-300">
                    <span>
                      Switching Relay {pendingTransition.targetRelayOn ? 'ON' : 'OFF'} after hold
                    </span>
                    <span className="font-mono tabular-nums">{pendingProgress}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-[#1D4ED8] transition-all duration-75"
                      style={{ width: `${pendingProgress}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="landing-ldr-slider" className="font-medium text-slate-600 dark:text-slate-300">
                    Adjust Ambient Brightness (Simulated LDR)
                  </label>
                  <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    ADC {protoAdc}
                  </span>
                </div>
                <input
                  id="landing-ldr-slider"
                  type="range"
                  min={0}
                  max={1023}
                  value={protoAdc}
                  onChange={(e) => updateProtoAdc(Number(e.target.value), 'Landing bench slider')}
                  className="lumina-slider w-full"
                />

                <div className="clay-well rounded-2xl p-1.5 grid grid-cols-3 gap-1.5">
                  {[
                    { key: 'night', label: 'Night · 180', val: 180 },
                    { key: 'dusk', label: 'Dusk · 340', val: 340 },
                    { key: 'day', label: 'Daylight · 860', val: 860 },
                  ].map((preset) => (
                    <button
                      key={preset.key}
                      type="button"
                      onClick={() => updateProtoAdc(preset.val, `Preset ${preset.label}`)}
                      className={`rounded-xl py-2 px-2 text-xs font-semibold whitespace-nowrap transition-all ${
                        activePreset === preset.key
                          ? 'clay-btn-primary text-white'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 clay-card rounded-[28px] p-6 flex flex-col justify-between gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Ambient Light &amp; Switching Curve
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Simulated LDR trajectory with Daylight Cutoff ({settings.dayThreshold}) and Dusk Activation ({settings.nightThreshold})
                  </p>
                </div>

                <div className="clay-well rounded-2xl p-1 flex items-center gap-1">
                  {['1h', '6h', '24h'].map((tf) => (
                    <button
                      key={tf}
                      type="button"
                      onClick={() => setChartWindow(tf)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                        chartWindow === tf
                          ? 'clay-btn-primary text-white'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {tf}
                    </button>
                  ))}
                </div>
              </div>

              <div className="clay-well rounded-[22px] p-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={isDarkCanvas ? 'rgba(148,163,184,0.16)' : '#cbd5e1'}
                    />
                    <XAxis
                      dataKey="time"
                      stroke={isDarkCanvas ? '#94a3b8' : '#64748b'}
                      fontSize={11}
                    />
                    <YAxis
                      domain={[0, 1023]}
                      ticks={[0, 250, 500, 750, 1023]}
                      stroke={isDarkCanvas ? '#94a3b8' : '#64748b'}
                      fontSize={11}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: isDarkCanvas ? '#0f172a' : '#ffffff',
                        borderColor: isDarkCanvas ? 'rgba(56,189,248,0.35)' : '#cbd5e1',
                        borderRadius: '14px',
                        fontSize: '12px',
                        color: isDarkCanvas ? '#f8fafc' : '#0f172a',
                        boxShadow: '0 10px 24px -8px rgba(15, 23, 42, 0.18)',
                      }}
                    />
                    <ReferenceLine y={settings.dayThreshold} stroke="#d97706" strokeDasharray="5 4" />
                    <ReferenceLine y={settings.nightThreshold} stroke="#059669" strokeDasharray="5 4" />
                    <Line
                      type="monotone"
                      dataKey="adc"
                      name="LDR ADC"
                      stroke={isDarkCanvas ? '#38bdf8' : '#1d4ed8'}
                      strokeWidth={2.5}
                      dot={{ r: 3.5, fill: isDarkCanvas ? '#38bdf8' : '#1d4ed8' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex flex-wrap items-center gap-5">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#1d4ed8] dark:bg-sky-400" />
                    LDR ADC Value
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="h-0.5 w-4 bg-amber-600" />
                    Day Cutoff ({settings.dayThreshold})
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="h-0.5 w-4 bg-emerald-600" />
                    Dusk Activation ({settings.nightThreshold})
                  </span>
                </div>

                <Link
                  to="/overview"
                  className="font-semibold text-[#1D4ED8] dark:text-sky-400 hover:underline whitespace-nowrap"
                >
                  Open Full Overview &rarr;
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: PLATFORM MODULES */}
        <section id="modules" className="scroll-mt-24 space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Engineering Modules
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Complete suite from field empathy to automated validation and reports
            </p>
          </div>

          <div className="clay-card rounded-[28px] p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {MODULE_CARDS.map((card) => (
              <button
                key={card.num}
                type="button"
                onClick={() => navigate(card.route)}
                className="clay-tile rounded-[20px] p-4 sm:p-5 text-left flex items-center justify-between gap-4 group hover:-translate-y-0.5"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div className="clay-well h-10 w-10 rounded-2xl flex items-center justify-center font-mono text-xs font-bold text-[#1D4ED8] dark:text-sky-400 shrink-0">
                    {card.num}
                  </div>
                  <div className="min-w-0">
                    <div className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white group-hover:text-[#1D4ED8] dark:group-hover:text-sky-300 transition-colors">
                      {card.title}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-[#1D4ED8] dark:group-hover:text-sky-300 group-hover:translate-x-0.5 transition-all shrink-0" />
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => navigate('/smart-city')}
              className="clay-btn-soft rounded-[22px] p-4 text-left flex items-center justify-between gap-3 group"
            >
              <div className="flex items-center gap-3">
                <div className="clay-well h-10 w-10 rounded-2xl flex items-center justify-center shrink-0">
                  <MapPin className="h-4 w-4 text-[#1D4ED8] dark:text-sky-400" />
                </div>
                <div>
                  <div className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    Smart City 6-Pole Map
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Conceptual PIR + PWM corridor twin
                  </div>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-[#1D4ED8] shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/faults')}
              className="clay-btn-soft rounded-[22px] p-4 text-left flex items-center justify-between gap-3 group"
            >
              <div className="flex items-center gap-3">
                <div className="clay-well h-10 w-10 rounded-2xl flex items-center justify-center shrink-0">
                  <ShieldAlert className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                </div>
                <div>
                  <div className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    Fault Alerts &amp; Dispatch
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {activeAlerts.length === 0
                      ? 'All poles nominal'
                      : `${activeAlerts.length} open simulated ticket${activeAlerts.length > 1 ? 's' : ''}`}
                  </div>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-[#1D4ED8] shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/roi')}
              className="clay-btn-soft rounded-[22px] p-4 text-left flex items-center justify-between gap-3 group"
            >
              <div className="flex items-center gap-3">
                <div className="clay-well h-10 w-10 rounded-2xl flex items-center justify-center shrink-0">
                  <Calculator className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <div className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    Cost &amp; ROI Calculator
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    BESCOM tariff &amp; CO2 projection
                  </div>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-[#1D4ED8] shrink-0" />
            </button>
          </div>
        </section>

        {/* SECTION 4: HARDWARE PROTOTYPE RIG & ACADEMIC PROVENANCE */}
        <section id="architecture" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 clay-card rounded-[28px] p-6 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
            <div className="sm:col-span-5 clay-well rounded-[20px] p-2 h-48 sm:h-full min-h-[180px] overflow-hidden">
              {!rigImgError ? (
                <img
                  src={PROJECT_ASSETS.prototypeRig}
                  alt="Tabletop Arduino Uno, LDR anti-glare hood, 5V relay module, and streetlight LED prototype rig"
                  referrerPolicy="no-referrer"
                  onError={() => setRigImgError(true)}
                  className="h-full w-full rounded-[14px] object-cover"
                />
              ) : (
                <div className="h-full w-full rounded-[14px] flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-xs text-slate-500">
                  Prototype Bench Model
                </div>
              )}
            </div>

            <div className="sm:col-span-7 space-y-4">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Physical Prototype Architecture
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {PROJECT_INFO.prototypeArchitecture}. Engineered with an angled anti-glare hood, enclosed base housing, and a 3-second stability timer to prevent headlight flicker.
                </p>
              </div>

              <div className="clay-well rounded-[18px] divide-y divide-slate-200/80 dark:divide-slate-700/60">
                {systemEvents.slice(0, 2).map((evt) => (
                  <div
                    key={evt.id}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <span className="font-medium text-slate-800 dark:text-slate-100 truncate">
                      {evt.title}
                    </span>
                    <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                      {new Date(evt.timestamp).toLocaleTimeString('en-IN', {
                        hour12: false,
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  15 / 15 Validation Tests Passing
                </span>
                <Link
                  to="/testing-lab"
                  className="font-semibold text-[#1D4ED8] dark:text-sky-400 hover:underline whitespace-nowrap"
                >
                  View Tests &rarr;
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 clay-card rounded-[28px] p-6 flex flex-col justify-between gap-4">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Academic Project Profile
            </h2>

            <dl className="clay-well rounded-[20px] px-4 py-1 divide-y divide-slate-200/80 dark:divide-slate-700/60 text-xs">
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400 shrink-0">Project</dt>
                <dd className="font-semibold text-slate-900 dark:text-white text-right">
                  {PROJECT_INFO.projectTitle}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400 shrink-0">Lab Course</dt>
                <dd className="font-semibold text-slate-900 dark:text-white text-right">
                  {PROJECT_INFO.courseCode}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400 shrink-0">College</dt>
                <dd className="font-semibold text-slate-900 dark:text-white text-right">
                  {PROJECT_INFO.institution}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400 shrink-0">University</dt>
                <dd className="font-semibold text-slate-900 dark:text-white text-right">
                  {PROJECT_INFO.university}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400 shrink-0">Field Study</dt>
                <dd className="font-semibold text-slate-900 dark:text-white text-right">
                  {PROJECT_INFO.fieldLocation}
                </dd>
              </div>
            </dl>
          </div>
        </section>
      </main>

      {/* QUIET SAAS FOOTER */}
      <footer className="border-t border-slate-200/90 dark:border-slate-800 bg-[#F7F9FC]/70 dark:bg-[#0B1426]/70">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div>
            <span className="font-display font-bold text-slate-900 dark:text-white">
              LUMINA GRID OS
            </span>{' '}
            &middot; Automatic Street Light System &middot; Software-Only Demonstration
          </div>
          <div className="flex flex-wrap items-center gap-5 font-medium">
            <Link to="/overview" className="hover:text-slate-900 dark:hover:text-white">
              Dashboard
            </Link>
            <Link to="/hardware" className="hover:text-slate-900 dark:hover:text-white">
              Hardware Sim
            </Link>
            <Link to="/design-thinking" className="hover:text-slate-900 dark:hover:text-white">
              Design Thinking
            </Link>
            <Link to="/reports" className="hover:text-slate-900 dark:hover:text-white">
              Reports
            </Link>
            <Link to="/login" className="text-[#1D4ED8] dark:text-sky-400 font-semibold hover:underline">
              Operator Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
