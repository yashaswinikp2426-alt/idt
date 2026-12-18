import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Cpu,
  Database,
  FileText,
  FlaskConical,
  LayoutDashboard,
  Lightbulb,
  Menu,
  Settings,
  ShieldCheck,
  X,
  Zap,
} from 'lucide-react';
import { useLumina } from '../context/LuminaContext';
import { PROJECT_ASSETS, PROJECT_INFO } from '../data/projectData';
import DayNightIllustration from './DayNightIllustration';

const FEATURE_MODULES = [
  {
    num: '01',
    title: 'Overview',
    route: '/overview',
    icon: LayoutDashboard,
    accent: 'from-cyan-500/20 to-blue-500/10 border-cyan-500/30 text-cyan-300',
    desc: 'Live simulated telemetry, active/inactive pole counts, energy savings estimate, and historical performance charts.',
  },
  {
    num: '02',
    title: 'Hardware Simulation',
    route: '/hardware',
    icon: Cpu,
    accent: 'from-blue-500/20 to-indigo-500/10 border-blue-500/30 text-blue-300',
    desc: 'Interactive Arduino Uno → LDR (A0) → Relay (D2) → LED twin with 400/750 ADC hysteresis and 3-second stability delay.',
  },
  {
    num: '03',
    title: 'Design Thinking',
    route: '/design-thinking',
    icon: Lightbulb,
    accent: 'from-violet-500/20 to-indigo-500/10 border-violet-500/30 text-violet-300',
    desc: 'Complete 5-stage 1BIDTL158 documentation: 10 stakeholder interviews, Problem Tree, 11 ideas, prototype revisions, and validation.',
  },
  {
    num: '04',
    title: 'Testing & Validation',
    route: '/testing-lab',
    icon: FlaskConical,
    accent: 'from-emerald-500/20 to-cyan-500/10 border-emerald-500/30 text-emerald-300',
    desc: '15+ structured test cycles separating historical lab logbook records from live software simulator runs and pass/fail charts.',
  },
  {
    num: '05',
    title: 'Data & Logs',
    route: '/data-logs',
    icon: Database,
    accent: 'from-cyan-500/20 to-emerald-500/10 border-cyan-500/30 text-cyan-300',
    desc: 'Persistent IndexedDB/localStorage ledger for sensor telemetry, relay switching, fault tickets, and CSV exports.',
  },
  {
    num: '06',
    title: 'Reports & Analytics',
    route: '/reports',
    icon: FileText,
    accent: 'from-amber-500/20 to-blue-500/10 border-amber-500/30 text-amber-300',
    desc: 'Formal academic faculty evaluation dossier with print-ready layouts, CSV exports, and automated multi-page PDF generation.',
  },
];

const HEADER_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Overview', to: '/overview' },
  { label: 'Hardware', to: '/hardware' },
  { label: 'Design Thinking', to: '/design-thinking' },
  { label: 'Testing Lab', to: '/testing-lab' },
  { label: 'Data & Logs', to: '/data-logs' },
  { label: 'Reports', to: '/reports' },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { protoAdc, protoRelayOn, openFaultCount, testCycles, settings } = useLumina();
  const [heroDayMode, setHeroDayMode] = useState('night');
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroImgError, setHeroImgError] = useState(false);

  const isLight = settings.theme === 'daylight-slate';

  return (
    <div
      className={`min-h-screen relative overflow-x-hidden bg-grid-obsidian ${
        isLight ? 'bg-slate-50 text-slate-900' : 'bg-[#040711] text-slate-100'
      }`}
    >
      {/* Ambient Radial Accents */}
      <div className="pointer-events-none fixed -top-56 -left-48 h-[560px] w-[560px] rounded-full bg-cyan-500/10 blur-[150px]" />
      <div className="pointer-events-none fixed -bottom-56 -right-48 h-[560px] w-[560px] rounded-full bg-indigo-500/10 blur-[150px]" />

      {/* Header */}
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-xl ${
          isLight
            ? 'border-slate-200 bg-white/85'
            : 'border-slate-800/80 bg-[#040711]/85'
        }`}
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <Link to="/" className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.45)]">
              <Zap className="h-5 w-5 text-white" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight">
              LUMINA GRID OS
            </span>
          </Link>

          <nav className="hidden xl:flex items-center gap-5 text-sm font-medium">
            {HEADER_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="text-slate-300 hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setStatusModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/35 bg-cyan-500/10 hover:bg-cyan-500/20 px-3.5 py-2 text-xs font-medium text-cyan-200 whitespace-nowrap shrink-0 transition-colors"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>System Status</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="xl:hidden p-2 rounded-xl border border-slate-700/70 text-slate-300 hover:text-white"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="xl:hidden border-t border-slate-800/80 bg-[#060b18] px-4 py-3 grid grid-cols-2 gap-2">
            {HEADER_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm text-slate-200 hover:bg-slate-800/70"
              >
                {item.label}
              </Link>
            ))}
          </div>
        )}
      </header>

      <main className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 py-10 sm:py-14 space-y-16">
        {/* HERO SECTION */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-cyan-300">
                <span>VTU 1BIDTL158</span>
                <span aria-hidden="true">·</span>
                <span>Automatic Street Light System</span>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-400">Software Simulation</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl xl:text-6xl font-bold tracking-tight leading-[1.08]">
                Smarter Streets.{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400">
                  Greener Tomorrow.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                An intelligent automatic street lighting system designed to reduce energy wastage through sensor-based automation.
              </p>

              <p className="text-xs sm:text-sm text-slate-400">
                S.E.A. College of Engineering &amp; Technology, Bengaluru · Visvesvaraya Technological University (VTU) · Tagline: <strong className="text-slate-200">Smart. Sustainable. Automated.</strong>
              </p>
            </div>

            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/design-thinking')}
                  className="group inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-semibold px-6 py-3.5 text-sm sm:text-base whitespace-nowrap shrink-0 transition-all shadow-[0_0_28px_rgba(6,182,212,0.35)]"
                >
                  <span>Explore Project</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/overview')}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 hover:border-cyan-400/50 hover:text-cyan-200 text-slate-100 font-semibold px-6 py-3.5 text-sm sm:text-base whitespace-nowrap shrink-0 transition-colors"
                >
                  <LayoutDashboard className="h-4 w-4 text-cyan-400" />
                  <span>View Dashboard</span>
                </button>
              </div>

              {/* Compact Key Architecture Summary Strip */}
              <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-800/80">
                <div>
                  <div className="text-xs text-slate-400">Prototype Core</div>
                  <div className="mt-0.5 font-mono text-sm font-semibold text-white">
                    Arduino + LDR + Relay
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Hysteresis Band</div>
                  <div className="mt-0.5 font-mono text-sm font-semibold text-cyan-300 tabular-nums">
                    &lt;400 ON · &gt;750 OFF
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Stability Guard</div>
                  <div className="mt-0.5 font-mono text-sm font-semibold text-emerald-400 tabular-nums">
                    3.0s Delay
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Hero Visuals: Night Smart Streetlight Backdrop + Interactive Day/Night Preview */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            <div className="relative rounded-2xl overflow-hidden border border-cyan-500/25 bg-slate-950 h-60 sm:h-64">
              {!heroImgError ? (
                <img
                  src={PROJECT_ASSETS.heroStreetlight}
                  alt="Night-time smart-city boulevard illuminated by automated LED streetlights"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full bg-gradient-to-br from-slate-900 via-blue-950 to-slate-950 flex items-center justify-center">
                  <Zap className="h-12 w-12 text-cyan-400" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#040711] via-[#040711]/35 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                <div>
                  <div className="text-xs font-mono text-cyan-300">
                    Smart City Illumination Vision
                  </div>
                  <div className="text-sm font-semibold text-white">
                    Adaptive Dusk-to-Dawn Sensor Automation
                  </div>
                </div>
                <span className="font-mono text-xs text-emerald-300">
                  {PROJECT_INFO.tagline}
                </span>
              </div>
            </div>

            <DayNightIllustration
              mode={heroDayMode}
              onChangeMode={setHeroDayMode}
              interactive
            />
          </div>
        </section>

        {/* SIX INTERACTIVE FEATURE MODULE CARDS */}
        <section id="modules" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <div className="text-xs font-mono text-cyan-300">Platform Modules</div>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold">
                Engineering Workspace &amp; VTU Project Modules
              </h2>
            </div>
            <p className="text-sm text-slate-400 max-w-md">
              Select any module below to explore live hardware simulation, Design Thinking artifacts, validation cycles, or academic reporting.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURE_MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <button
                  key={mod.num}
                  type="button"
                  onClick={() => navigate(mod.route)}
                  className="group text-left glass-card rounded-2xl p-6 hover:border-cyan-400/50 transition-all duration-200 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm font-bold text-cyan-300">
                        {mod.num}
                      </span>
                      <div
                        className={`h-10 w-10 rounded-xl bg-gradient-to-br border flex items-center justify-center ${mod.accent}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>
                    <h3 className="mt-5 font-display text-xl font-bold group-hover:text-cyan-200 transition-colors">
                      {mod.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-400 leading-relaxed">{mod.desc}</p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs font-medium text-cyan-300">
                    <span>Open Module</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* QUICK-ACCESS OPERATIONAL SECTIONS */}
        <section className="space-y-5">
          <div>
            <div className="text-xs font-mono text-blue-300">Quick Access</div>
            <h2 className="mt-1 font-display text-2xl font-bold">
              Conceptual Visualization, Fault Monitoring &amp; Configuration
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <Link
              to="/smart-city"
              className="glass-card rounded-2xl p-6 hover:border-cyan-400/50 transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-cyan-300">Multi-Pole Concept</span>
                  <Activity className="h-5 w-5 text-cyan-400" />
                </div>
                <h3 className="mt-3 font-display text-lg font-bold">
                  Smart City Visualization
                </h3>
                <p className="mt-2 text-sm text-slate-400">
                  Interactive 6-pole corridor lighting visualizer with day/night switching, individual pole inspection, and energy estimates.
                </p>
              </div>
              <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300">
                <span>Launch Visualizer</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </Link>

            <Link
              to="/faults"
              className="glass-card rounded-2xl p-6 hover:border-rose-400/50 transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-rose-300 tabular-nums">
                    {openFaultCount} Open Alerts
                  </span>
                  <AlertTriangle className="h-5 w-5 text-rose-400" />
                </div>
                <h3 className="mt-3 font-display text-lg font-bold">Fault Monitoring</h3>
                <p className="mt-2 text-sm text-slate-400">
                  Log simulated streetlight faults, dispatch maintenance crews, and verify pole recovery across the corridor.
                </p>
              </div>
              <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-rose-300">
                <span>Open Dispatch Console</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </Link>

            <Link
              to="/settings"
              className="glass-card rounded-2xl p-6 hover:border-violet-400/50 transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-violet-300">Thresholds &amp; Theme</span>
                  <Settings className="h-5 w-5 text-violet-400" />
                </div>
                <h3 className="mt-3 font-display text-lg font-bold">Settings</h3>
                <p className="mt-2 text-sm text-slate-400">
                  Configure application theme, simulation speed, ADC hysteresis thresholds, stability delay, and persisted storage.
                </p>
              </div>
              <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-violet-300">
                <span>Configure Platform</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-6 px-4 sm:px-6 mt-10">
        <div className="mx-auto max-w-[1440px] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <span>
            LUMINA GRID OS · Automatic Street Light System · VTU Innovation &amp; Design Thinking Lab (1BIDTL158)
          </span>
          <span>S.E.A. College of Engineering &amp; Technology, Bengaluru · Software Simulation Demo</span>
        </div>
      </footer>

      {/* System Status Modal */}
      {statusModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="glass-panel rounded-2xl max-w-lg w-full p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">
                System &amp; Simulation Status
              </h2>
              <button
                type="button"
                onClick={() => setStatusModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-4 text-xs text-cyan-100 leading-relaxed">
              <strong>Software-Only Demonstration:</strong> All sensor readings, relay switches, and multi-pole corridor telemetry are generated by a local software simulator and persisted in browser storage. No physical Arduino USB connection is attached.
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-slate-400">Prototype LDR (A0)</div>
                <div className="mt-1 font-mono text-base font-bold text-cyan-300 tabular-nums">
                  {protoAdc} / 1023 ADC
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-slate-400">Relay State (D2)</div>
                <div
                  className={`mt-1 font-mono text-base font-bold ${
                    protoRelayOn ? 'text-emerald-400' : 'text-sky-400'
                  }`}
                >
                  {protoRelayOn ? 'ON (LED Lit)' : 'OFF (Cutoff)'}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-slate-400">Recorded Test Cycles</div>
                <div className="mt-1 font-mono text-base font-bold text-white tabular-nums">
                  {testCycles.length} Cycles
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="text-slate-400">Stability Delay Config</div>
                <div className="mt-1 font-mono text-base font-bold text-white tabular-nums">
                  {settings.stabilityDelaySec.toFixed(1)}s ({settings.simSpeed}x)
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setStatusModalOpen(false)}
                className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:text-white"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setStatusModalOpen(false);
                  navigate('/hardware');
                }}
                className="rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold px-4 py-2 text-xs"
              >
                Open Hardware Simulator
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
