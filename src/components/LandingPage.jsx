import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Lightbulb,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { useLumina } from '../context/LuminaContext';
import { PROJECT_ASSETS, PROJECT_INFO } from '../data/projectData';
import BrandLogo from './BrandLogo';

const WORKFLOW_STAGES = [
  {
    step: '01',
    title: 'Sense Ambient Illumination',
    detail:
      'An LDR photoresistor on Arduino Pin A0 continuously samples ambient daylight across a 0–1023 ADC range, shielded inside an angled anti-glare hood.',
    spec: '<400 ADC Dusk Trigger · >750 ADC Daylight Cutoff',
  },
  {
    step: '02',
    title: 'Filter Transient Light Glare',
    detail:
      'A dual-threshold hysteresis band (400–750 ADC) paired with a 3.0-second stability timer ignores passing vehicle headlights and brief cloud shadows.',
    spec: '3,000 ms Anti-Flicker Hold · Zero Relay Chatter',
  },
  {
    step: '03',
    title: 'Switch & Cut Daytime Waste',
    detail:
      'Once ambient darkness or daylight holds steady for 3 seconds, Pin D2 energizes or isolates the 5V relay module—eliminating unnecessary morning burn hours.',
    spec: '5V Opto-Isolated Relay · Closed-Loop Reliability',
  },
];

const WORKSPACE_CAPABILITIES = [
  {
    num: '01',
    title: 'Overview & Energy Balance',
    desc: 'Simulated 6-pole corridor metrics, active lamp counts, and daily kWh savings estimates.',
  },
  {
    num: '02',
    title: 'Arduino Hardware Bench',
    desc: 'Interactive Uno → LDR (A0) → Relay (D2) → LED simulator with manual ADC and flicker testing.',
  },
  {
    num: '03',
    title: '5-Stage Design Thinking',
    desc: 'Field interviews across Nandeshwara Layout and Swatantra Nagar, problem tree, and prototype revisions.',
  },
  {
    num: '04',
    title: 'Validation Testing Lab',
    desc: '15 recorded lab and software test cycles verifying thresholds, hysteresis, and 3-second timing.',
  },
  {
    num: '05',
    title: 'Telemetry & Audit Logs',
    desc: 'Persistent switching history, event records, and one-click CSV data export.',
  },
  {
    num: '06',
    title: 'Evaluation Reports & ROI',
    desc: 'Printable academic assessment dossier, fault dispatch queue, and BESCOM tariff calculator.',
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { settings, setSettings } = useLumina();
  const [heroImgError, setHeroImgError] = useState(false);
  const [rigImgError, setRigImgError] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isDark = settings.theme === 'obsidian-navy';

  const toggleTheme = () => {
    setSettings((prev) => ({
      ...prev,
      theme: isDark ? 'clay-light' : 'obsidian-navy',
      themeVersion: 3,
    }));
  };

  return (
    <div
      className={`min-h-screen flex flex-col ${
        isDark ? 'bg-[#070E1D] text-slate-100' : 'bg-[#EDF2F8] text-slate-900'
      }`}
    >
      {/* CLEAN 3-ZONE SOLID SAAS LANDING NAVBAR */}
      <header
        className={`sticky top-0 z-30 border-b ${
          isDark
            ? 'bg-[#0B1426] border-slate-800 text-white'
            : 'bg-[#F7F9FC] border-slate-200 text-slate-900'
        }`}
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-8 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand Emblem + Single-line Wordmark */}
          <Link
            to="/"
            className="inline-flex items-center whitespace-nowrap shrink-0"
          >
            <BrandLogo size="sm" textClassName="text-base sm:text-lg" />
          </Link>

          {/* Zone 2: Editorial Section Navigation */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a
              href="#how-it-works"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#prototype"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Prototype Rig
            </a>
            <a
              href="#capabilities"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Capabilities
            </a>
            <a
              href="#field-study"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Field Study
            </a>
          </nav>

          {/* Zone 3: Light/Dark Switch + Primary Sign In CTA */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="clay-btn-soft min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-2xl px-2.5 sm:px-3 py-2 text-xs font-semibold whitespace-nowrap shrink-0"
            >
              {isDark ? (
                <>
                  <Sun className="h-4 w-4 text-amber-400" />
                  <span className="hidden sm:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-slate-700" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate('/login')}
              className="clay-btn-primary min-h-[40px] inline-flex items-center gap-1.5 sm:gap-2 rounded-2xl px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0"
            >
              <span>Sign In</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="md:hidden clay-btn-soft min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Solid Opaque Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            className={`md:hidden border-t px-5 py-4 space-y-1 text-sm font-medium ${
              isDark
                ? 'border-slate-800 bg-[#0B1426] text-slate-200'
                : 'border-slate-200 bg-[#F7F9FC] text-slate-800'
            }`}
          >
            <a
              href="#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center min-h-[44px]"
            >
              How It Works
            </a>
            <a
              href="#prototype"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center min-h-[44px]"
            >
              Prototype Rig
            </a>
            <a
              href="#capabilities"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center min-h-[44px]"
            >
              Capabilities
            </a>
            <a
              href="#field-study"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center min-h-[44px]"
            >
              Field Study
            </a>
          </div>
        )}
      </header>

      {/* PUBLIC SAAS LANDING CANVAS */}
      <main className="flex-1 mx-auto w-full max-w-[1280px] px-4 sm:px-8 py-7 sm:py-14 space-y-12 sm:space-y-16">
        {/* 1. EDITORIAL CLAY HERO (DISTINCT FROM WORKSPACE DASHBOARD) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-5 sm:space-y-6">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Automatic Street Light System &middot; VTU 1BIDTL158 &middot; Bengaluru Field Prototype
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.1] text-slate-900 dark:text-white">
              End daytime streetlamp waste with optical sensing.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              An automatic streetlight controller engineered around Arduino Uno, LDR ambient light detection, and a 3-second stability guard—preventing morning power wastage while keeping residential lanes reliably illuminated after dusk.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="clay-btn-primary inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold whitespace-nowrap shrink-0"
              >
                <span>Sign In to Platform</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <a
                href="#how-it-works"
                className="clay-btn-soft inline-flex items-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
              >
                <span>See How It Works</span>
              </a>
            </div>

            <div className="pt-4 grid grid-cols-3 gap-4 border-t border-slate-300/70 dark:border-slate-800">
              <div>
                <div className="font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                  &lt;400
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Dusk ADC Activation</div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  &gt;750
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Daylight Cutoff</div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                  3.0 s
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Anti-Flicker Hold</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 clay-card rounded-[30px] p-3.5">
            <div className="clay-well rounded-[22px] p-2 overflow-hidden">
              <div className="relative rounded-[18px] overflow-hidden aspect-[16/10] bg-slate-200 dark:bg-slate-800">
                {!heroImgError ? (
                  <img
                    src={PROJECT_ASSETS.heroDaylight}
                    alt="Modern residential avenue in Bengaluru lined with smart street light poles in soft morning daylight"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="h-full w-full object-cover object-center"
                  />
                ) : (
                  <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center">
                    <Lightbulb className="h-10 w-10 text-amber-500 mb-2" />
                    <div className="text-sm font-semibold">Residential Smart Streetlight Corridor</div>
                  </div>
                )}
              </div>
              <div className="px-3 pt-3 pb-1.5 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>Nandeshwara Layout &amp; Swatantra Nagar Study</span>
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  Daylight Retrofit Model
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 2. HOW IT WORKS: 3-STAGE CLOSED LOOP STORY */}
        <section id="how-it-works" className="scroll-mt-24 space-y-6">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Three stages from ambient light to reliable switching
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
              Mechanical timers drift after power outages and stay lit during monsoon afternoons. Optical hysteresis solves both at the pole level.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {WORKFLOW_STAGES.map((stage) => (
              <div
                key={stage.step}
                className="clay-card rounded-[26px] p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="clay-well h-10 w-10 rounded-2xl flex items-center justify-center font-mono text-xs font-bold text-[#1D4ED8] dark:text-sky-400">
                    {stage.step}
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    {stage.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {stage.detail}
                  </p>
                </div>
                <div className="clay-well rounded-xl px-3.5 py-2 font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                  {stage.spec}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. PHYSICAL PROTOTYPE SHOWCASE */}
        <section
          id="prototype"
          className="scroll-mt-24 clay-card rounded-[30px] p-6 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          <div className="lg:col-span-5 clay-well rounded-[22px] p-2.5">
            <div className="rounded-[16px] overflow-hidden aspect-[4/3] bg-slate-200 dark:bg-slate-800">
              {!rigImgError ? (
                <img
                  src={PROJECT_ASSETS.prototypeRig}
                  alt="Tabletop Arduino Uno, LDR anti-glare hood, 5V relay module, and cardboard pole LED rig"
                  referrerPolicy="no-referrer"
                  onError={() => setRigImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full flex items-center justify-center text-xs text-slate-500">
                  Arduino Uno Tabletop Rig
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div className="text-xs font-medium text-[#1D4ED8] dark:text-sky-400">
              Physical Hardware Architecture
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              {PROJECT_INFO.prototypeArchitecture}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Every detail of the tabletop prototype was refined through iterative lab validation—shielding the photoresistor from overhead self-glare, enclosing wiring safely inside a compact base box, and verifying 15 out of 15 boundary test cycles.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
              <div className="clay-well rounded-2xl p-4 space-y-1">
                <Cpu className="h-4 w-4 text-[#1D4ED8] dark:text-sky-400" />
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  Angled LDR Hood
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Blocks lamp feedback &amp; lateral glare
                </div>
              </div>
              <div className="clay-well rounded-2xl p-4 space-y-1">
                <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  Enclosed Base Box
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Protects Uno &amp; 5V relay wiring
                </div>
              </div>
              <div className="clay-well rounded-2xl p-4 space-y-1">
                <CheckCircle2 className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  15 / 15 Tests Pass
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Verified hysteresis &amp; 3s guard
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. SOFTWARE PLATFORM CAPABILITIES */}
        <section id="capabilities" className="scroll-mt-24 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl space-y-1.5">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                Inside the Engineering Workspace
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Sign in to explore the full software simulation twin, design thinking documentation, and validation logs.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="clay-btn-soft inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold text-[#1D4ED8] dark:text-sky-300 whitespace-nowrap"
            >
              <span>Go to Sign In</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {WORKSPACE_CAPABILITIES.map((cap) => (
              <div
                key={cap.num}
                className="clay-card rounded-[24px] p-5 space-y-2.5"
              >
                <div className="font-mono text-xs font-bold text-[#1D4ED8] dark:text-sky-400">
                  {cap.num}
                </div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {cap.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {cap.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 5. FIELD RESEARCH & CALL TO SIGN IN */}
        <section
          id="field-study"
          className="scroll-mt-24 clay-card rounded-[30px] p-6 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <Users className="h-4 w-4 text-[#1D4ED8] dark:text-sky-400" />
              <span>Field Discovery &middot; {PROJECT_INFO.fieldLocation}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Grounded in 10 stakeholder interviews across Bengaluru neighborhoods
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Developed for {PROJECT_INFO.courseCode} at {PROJECT_INFO.institution} under{' '}
              {PROJECT_INFO.university}. Interviewed BESCOM linemen, shopkeepers, morning walkers, and commuters to solve both daytime power wastage and dusk flicker.
            </p>
          </div>

          <div className="lg:col-span-5 clay-well rounded-[24px] p-6 space-y-4">
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              Ready to test the simulation?
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Proceed to Operator Sign In to choose an engineering role or use the one-click Direct Dashboard access.
            </p>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="clay-btn-primary w-full flex items-center justify-center gap-2 rounded-2xl py-3 px-5 text-sm font-semibold"
            >
              <span>Continue to Sign In</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      </main>

      {/* QUIET FOOTER */}
      <footer className="border-t border-slate-200/90 dark:border-slate-800 bg-[#F7F9FC]/70 dark:bg-[#0B1426]/70">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-2.5">
            <BrandLogo size="sm" textClassName="text-xs" />
            <span>&middot; {PROJECT_INFO.projectTitle} &middot; Software-Only Demonstration</span>
          </div>
          <div className="flex flex-wrap items-center gap-5 font-medium">
            <a href="#how-it-works" className="hover:text-slate-900 dark:hover:text-white">
              How It Works
            </a>
            <a href="#prototype" className="hover:text-slate-900 dark:hover:text-white">
              Prototype Rig
            </a>
            <a href="#field-study" className="hover:text-slate-900 dark:hover:text-white">
              Field Study
            </a>
            <Link to="/login" className="text-[#1D4ED8] dark:text-sky-400 font-semibold hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
