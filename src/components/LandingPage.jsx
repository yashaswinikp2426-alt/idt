import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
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
import PageBackdrop from './PageBackdrop';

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
      className={`relative min-h-screen flex flex-col ${
        isDark ? 'bg-[#070E1D] text-slate-100' : 'bg-[#EDF2F8] text-slate-900'
      }`}
    >
      <PageBackdrop isDark={isDark} variant="landing" />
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

      {/* 1. UNFRAMED CLAY-CARTOON EDITORIAL HERO */}
      <section className="relative z-10 overflow-hidden">
        {/* Desktop Right-Side Unframed Clay-Cartoon Streetlight Scene (Shifted Leftward for Balance, Zero Overlap Behind Headline) */}
        <div
          aria-hidden="true"
          className="hidden lg:block pointer-events-none select-none absolute inset-y-0 right-0 w-[62%] overflow-hidden"
          style={{
            WebkitMaskImage:
              'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.48) 16%, rgba(0,0,0,1) 34%, rgba(0,0,0,1) 100%)',
            maskImage:
              'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.48) 16%, rgba(0,0,0,1) 34%, rgba(0,0,0,1) 100%)',
          }}
        >
          <svg
            viewBox="-55 -38 1010 656"
            preserveAspectRatio="xMidYMax slice"
            className="h-full w-full"
          >
            <defs>
              <linearGradient id="heroClayHillBack" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={isDark ? '#162b50' : '#d2e3f6'} />
                <stop offset="100%" stopColor={isDark ? '#0b1730' : '#bed4ee'} />
              </linearGradient>
              <linearGradient id="heroClayHillFront" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={isDark ? '#112242' : '#dfe9f6'} />
                <stop offset="100%" stopColor={isDark ? '#081226' : '#cad9ed'} />
              </linearGradient>
              <linearGradient id="heroClayRoad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={isDark ? '#1a2a49' : '#c6d3e4'} />
                <stop offset="100%" stopColor={isDark ? '#0a1224' : '#b2c2d8'} />
              </linearGradient>
              <linearGradient id="heroClayCone" x1="0.5" y1="0" x2="0.5" y2="1">
                <stop offset="0%" stopColor="#fde047" stopOpacity={isDark ? '0.62' : '0.46'} />
                <stop offset="55%" stopColor="#f59e0b" stopOpacity={isDark ? '0.22' : '0.16'} />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
              </linearGradient>
              <radialGradient id="heroClayHalo" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0%" stopColor="#fef08a" stopOpacity={isDark ? '0.96' : '0.88'} />
                <stop offset="55%" stopColor="#f59e0b" stopOpacity={isDark ? '0.38' : '0.28'} />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="heroClaySun" cx="0.35" cy="0.35" r="0.65">
                <stop offset="0%" stopColor="#fef9c3" />
                <stop offset="55%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#f59e0b" />
              </radialGradient>
              <filter id="heroClayShadow" x="-15%" y="-15%" width="130%" height="130%">
                <feDropShadow
                  dx="0"
                  dy="10"
                  stdDeviation="12"
                  floodColor={isDark ? '#020617' : '#64748b'}
                  floodOpacity={isDark ? '0.55' : '0.22'}
                />
              </filter>
            </defs>

            {/* Celestial Orb + Rotating Clay Light Rays / Dark Mode Stars */}
            {isDark ? (
              <>
                <g fill="#fef08a">
                  <circle className="bg-star-twinkle" cx="170" cy="65" r="3" />
                  <circle className="bg-star-twinkle bg-delay-1" cx="350" cy="48" r="2.5" />
                  <circle className="bg-star-twinkle bg-delay-2" cx="565" cy="72" r="3.2" />
                  <circle className="bg-star-twinkle bg-delay-3" cx="695" cy="44" r="2.4" />
                  <circle className="bg-star-twinkle bg-delay-1" cx="855" cy="185" r="2.8" />
                </g>
                <g transform="translate(800 94)" filter="url(#heroClayShadow)">
                  <circle className="bg-celestial-aura" cx="0" cy="0" r="70" fill="#fde68a" opacity="0.24" />
                  <g className="bg-sun-rays" opacity="0.22">
                    {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                      <polygon
                        key={deg}
                        points="-5,-48 5,-48 11,-88 -11,-88"
                        fill="#fde68a"
                        transform={`rotate(${deg})`}
                      />
                    ))}
                  </g>
                  <circle cx="0" cy="0" r="38" fill="#fde68a" />
                  <circle cx="14" cy="-9" r="31" fill="#0f2040" />
                </g>
              </>
            ) : (
              <g transform="translate(800 94)">
                <circle className="bg-celestial-aura" cx="0" cy="0" r="78" fill="#fde68a" opacity="0.45" />
                <g className="bg-sun-rays" opacity="0.52">
                  {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                    <rect
                      key={deg}
                      x="-4"
                      y="-76"
                      width="8"
                      height="24"
                      rx="4"
                      fill="#fbbf24"
                      transform={`rotate(${deg})`}
                    />
                  ))}
                </g>
                <circle cx="0" cy="0" r="40" fill="url(#heroClaySun)" filter="url(#heroClayShadow)" />
              </g>
            )}

            {/* Continuously Gliding Puffy Clay Clouds */}
            <g
              fill={isDark ? '#1c325b' : '#ffffff'}
              opacity={isDark ? '0.56' : '0.96'}
              filter="url(#heroClayShadow)"
            >
              <g transform="translate(210 68)">
                <g className="bg-cloud-drift bg-cloud-offset-1">
                  <rect x="0" y="18" width="136" height="42" rx="21" />
                  <circle cx="40" cy="18" r="25" />
                  <circle cx="85" cy="13" r="29" />
                </g>
              </g>
              <g transform="translate(380 128)">
                <g className="bg-cloud-drift-slow bg-cloud-offset-2">
                  <rect x="0" y="14" width="112" height="34" rx="17" />
                  <circle cx="34" cy="16" r="20" />
                  <circle cx="72" cy="11" r="24" />
                </g>
              </g>
              <g transform="translate(130 165)">
                <g className="bg-cloud-drift-slow bg-cloud-offset-3">
                  <rect x="0" y="12" width="96" height="30" rx="15" />
                  <circle cx="30" cy="14" r="18" />
                  <circle cx="62" cy="10" r="21" />
                </g>
              </g>
            </g>

            {/* Cozy Sculpted Clay Horizon Hills */}
            <path
              d="M-70 430 C 170 340, 420 375, 640 400 C 770 415, 860 365, 990 385 L990 660 L-70 660 Z"
              fill="url(#heroClayHillBack)"
              filter="url(#heroClayShadow)"
            />
            <path
              d="M-70 480 C 240 420, 600 445, 990 420 L990 660 L-70 660 Z"
              fill="url(#heroClayHillFront)"
            />

            {/* Soft Rounded Clay Street & Dashed Lane */}
            <path
              d="M40 580 C 270 510, 580 470, 990 465 L990 660 L40 660 Z"
              fill="url(#heroClayRoad)"
            />
            <path
              d="M165 574 Q 540 510 960 505"
              fill="none"
              stroke={isDark ? '#475569' : '#ffffff'}
              strokeWidth="6"
              strokeDasharray="24 20"
              strokeLinecap="round"
              opacity="0.78"
            />

            {/* Distant Clay Streetlamp #1 (Shifted Left + Volumetric Light Rays) */}
            <g filter="url(#heroClayShadow)">
              <polygon
                className="bg-lamp-cone"
                points="238,308 268,308 312,515 194,515"
                fill="url(#heroClayCone)"
              />
              <polygon
                className="bg-lamp-ray"
                points="247,308 259,308 278,515 228,515"
                fill="url(#heroClayCone)"
              />
              <ellipse
                className="bg-lamp-pool"
                cx="253"
                cy="515"
                rx="48"
                ry="9"
                fill="#fbbf24"
                opacity={isDark ? '0.24' : '0.28'}
              />
              <circle className="bg-lamp-halo" cx="253" cy="306" r="32" fill="url(#heroClayHalo)" />
              <path
                d="M210 518 L210 336 C210 302 227 294 253 304"
                fill="none"
                stroke={isDark ? '#64748b' : '#475569'}
                strokeWidth="7"
                strokeLinecap="round"
              />
              <rect x="236" y="298" width="34" height="10" rx="5" fill={isDark ? '#cbd5e1' : '#334155'} />
              <ellipse cx="253" cy="309" rx="11" ry="3.5" fill="#fbbf24" />
            </g>

            {/* Mid-Corridor Clay Streetlamp #2 (Shifted Left + Volumetric Light Rays) */}
            <g filter="url(#heroClayShadow)">
              <polygon
                className="bg-lamp-cone bg-delay-1"
                points="428,248 472,248 534,502 366,502"
                fill="url(#heroClayCone)"
              />
              <polygon
                className="bg-lamp-ray bg-delay-1"
                points="440,248 456,248 486,502 406,502"
                fill="url(#heroClayCone)"
              />
              <polygon
                className="bg-lamp-ray bg-delay-3"
                points="452,248 466,248 515,502 444,502"
                fill="url(#heroClayCone)"
              />
              <ellipse
                className="bg-lamp-pool bg-delay-1"
                cx="450"
                cy="502"
                rx="78"
                ry="14"
                fill="#fbbf24"
                opacity={isDark ? '0.28' : '0.3'}
              />
              <circle className="bg-lamp-halo bg-delay-1" cx="450" cy="245" r="48" fill="url(#heroClayHalo)" />
              <circle className="bg-mote-rise" cx="436" cy="385" r="3.5" fill="#fef08a" />
              <circle className="bg-mote-rise bg-delay-2" cx="466" cy="425" r="2.8" fill="#fde047" />
              <path
                d="M392 504 L392 284 C392 242 414 228 450 242"
                fill="none"
                stroke={isDark ? '#94a3b8' : '#334155'}
                strokeWidth="9.5"
                strokeLinecap="round"
              />
              <rect x="381" y="492" width="22" height="16" rx="6" fill={isDark ? '#475569' : '#64748b'} />
              <rect x="426" y="234" width="48" height="14" rx="7" fill={isDark ? '#e2e8f0' : '#1e293b'} />
              <ellipse cx="450" cy="249" rx="16" ry="4.5" fill="#fbbf24" />
            </g>

            {/* Foreground Sculpted Clay Streetlamp #3 (Shifted Leftward + Multi-Streak Volumetric Light Rays) */}
            <g filter="url(#heroClayShadow)">
              <polygon
                className="bg-lamp-cone bg-delay-2"
                points="616,172 678,172 774,510 524,510"
                fill="url(#heroClayCone)"
              />
              <polygon
                className="bg-lamp-ray"
                points="626,172 646,172 630,510 558,510"
                fill="url(#heroClayCone)"
              />
              <polygon
                className="bg-lamp-ray bg-delay-2"
                points="642,172 664,172 708,510 618,510"
                fill="url(#heroClayCone)"
              />
              <polygon
                className="bg-lamp-ray bg-delay-3"
                points="656,172 672,172 752,510 688,510"
                fill="url(#heroClayCone)"
              />
              <ellipse
                className="bg-lamp-pool bg-delay-2"
                cx="647"
                cy="512"
                rx="130"
                ry="21"
                fill="#fbbf24"
                opacity={isDark ? '0.34' : '0.36'}
              />
              <circle className="bg-lamp-halo bg-delay-2" cx="647" cy="168" r="70" fill="url(#heroClayHalo)" />
              <circle className="bg-mote-rise bg-delay-1" cx="618" cy="360" r="4" fill="#fef08a" />
              <circle className="bg-mote-rise bg-delay-3" cx="674" cy="405" r="3.2" fill="#fde047" />
              <circle className="bg-mote-rise" cx="645" cy="445" r="3" fill="#fef9c3" />
              <path
                d="M734 518 L734 226 C734 164 700 144 648 162"
                fill="none"
                stroke={isDark ? '#cbd5e1' : '#1e293b'}
                strokeWidth="12.5"
                strokeLinecap="round"
              />
              <rect x="717" y="498" width="34" height="24" rx="8" fill={isDark ? '#64748b' : '#475569'} />
              <rect x="614" y="154" width="66" height="18" rx="9" fill={isDark ? '#f8fafc' : '#0f172a'} />
              <ellipse cx="647" cy="173" rx="22" ry="6" fill="#fbbf24" />
            </g>
          </svg>
        </div>

        {/* Mobile Top Clay-Cartoon Streetlight Scene (Unframed, Animated Clouds & Light Rays) */}
        <div
          aria-hidden="true"
          className="lg:hidden pointer-events-none select-none relative h-52 sm:h-64 w-full overflow-hidden"
          style={{
            WebkitMaskImage:
              'linear-gradient(to bottom, rgba(0,0,0,1) 58%, transparent 100%)',
            maskImage:
              'linear-gradient(to bottom, rgba(0,0,0,1) 58%, transparent 100%)',
          }}
        >
          <svg
            viewBox="-35 -20 710 340"
            preserveAspectRatio="xMidYMid slice"
            className="h-full w-full"
          >
            <defs>
              <linearGradient id="mobClayCone" x1="0.5" y1="0" x2="0.5" y2="1">
                <stop offset="0%" stopColor="#fde047" stopOpacity={isDark ? '0.58' : '0.45'} />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
              </linearGradient>
              <radialGradient id="mobClayHalo" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0%" stopColor="#fef08a" stopOpacity="0.94" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
              </radialGradient>
            </defs>

            {isDark ? (
              <>
                <g fill="#fef08a">
                  <circle className="bg-star-twinkle" cx="220" cy="40" r="2.5" />
                  <circle className="bg-star-twinkle bg-delay-2" cx="445" cy="36" r="2" />
                </g>
                <g transform="translate(535 58)">
                  <circle className="bg-celestial-aura" cx="0" cy="0" r="40" fill="#fde68a" opacity="0.24" />
                  <circle cx="0" cy="0" r="24" fill="#fde68a" />
                  <circle cx="9" cy="-6" r="20" fill="#0d1b36" />
                </g>
              </>
            ) : (
              <g transform="translate(535 58)">
                <circle className="bg-celestial-aura" cx="0" cy="0" r="44" fill="#fde68a" opacity="0.45" />
                <g className="bg-sun-rays" opacity="0.52">
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                    <rect
                      key={deg}
                      x="-2.5"
                      y="-46"
                      width="5"
                      height="14"
                      rx="2.5"
                      fill="#fbbf24"
                      transform={`rotate(${deg})`}
                    />
                  ))}
                </g>
                <circle cx="0" cy="0" r="26" fill="#fbbf24" opacity="0.95" />
              </g>
            )}

            <g fill={isDark ? '#1c325b' : '#ffffff'} opacity={isDark ? '0.48' : '0.92'}>
              <g transform="translate(150 48)">
                <g className="bg-cloud-drift bg-cloud-offset-1">
                  <rect x="0" y="0" width="90" height="28" rx="14" />
                  <circle cx="28" cy="0" r="17" />
                  <circle cx="58" cy="-4" r="20" />
                </g>
              </g>
              <g transform="translate(300 72)">
                <g className="bg-cloud-drift-slow bg-cloud-offset-2">
                  <rect x="0" y="0" width="76" height="24" rx="12" />
                  <circle cx="24" cy="0" r="14" />
                  <circle cx="48" cy="-3" r="16" />
                </g>
              </g>
            </g>

            <path
              d="M-50 230 C 180 185, 440 195, 700 215 L700 350 L-50 350 Z"
              fill={isDark ? '#132445' : '#d2e2f4'}
            />
            <path
              d="M-50 258 C 200 235, 450 235, 700 255 L700 350 L-50 350 Z"
              fill={isDark ? '#0b1428' : '#c0d1e6'}
            />

            {/* Two Clean Mobile Clay Streetlamps (Shifted Slightly Left + Light Rays) */}
            <g>
              <polygon className="bg-lamp-cone" points="130,102 162,102 198,258 94,258" fill="url(#mobClayCone)" />
              <polygon className="bg-lamp-ray" points="140,102 152,102 170,258 122,258" fill="url(#mobClayCone)" />
              <circle className="bg-lamp-halo" cx="146" cy="100" r="30" fill="url(#mobClayHalo)" />
              <path
                d="M108 258 L108 126 C108 96 122 88 146 98"
                fill="none"
                stroke={isDark ? '#64748b' : '#475569'}
                strokeWidth="7"
                strokeLinecap="round"
              />
              <rect x="128" y="92" width="36" height="10" rx="5" fill={isDark ? '#e2e8f0' : '#1e293b'} />
              <ellipse cx="146" cy="103" rx="12" ry="3.5" fill="#fbbf24" />
            </g>
            <g>
              <polygon className="bg-lamp-cone bg-delay-2" points="356,76 400,76 454,262 302,262" fill="url(#mobClayCone)" />
              <polygon className="bg-lamp-ray bg-delay-1" points="366,76 382,76 394,262 338,262" fill="url(#mobClayCone)" />
              <polygon className="bg-lamp-ray bg-delay-3" points="380,76 394,76 432,262 382,262" fill="url(#mobClayCone)" />
              <circle className="bg-lamp-halo bg-delay-2" cx="378" cy="74" r="40" fill="url(#mobClayHalo)" />
              <circle className="bg-mote-rise" cx="370" cy="192" r="2.8" fill="#fef08a" />
              <circle className="bg-mote-rise bg-delay-1" cx="390" cy="214" r="2.2" fill="#fde047" />
              <path
                d="M430 262 L430 112 C430 72 410 60 378 72"
                fill="none"
                stroke={isDark ? '#cbd5e1' : '#1e293b'}
                strokeWidth="9"
                strokeLinecap="round"
              />
              <rect x="356" y="64" width="44" height="13" rx="6.5" fill={isDark ? '#f8fafc' : '#0f172a'} />
              <ellipse cx="378" cy="77" rx="15" ry="4.5" fill="#fbbf24" />
            </g>
          </svg>
        </div>

        {/* Hero Copy & CTA Foreground */}
        <div className="relative z-10 mx-auto w-full max-w-[1280px] px-4 sm:px-8 -mt-8 lg:mt-0 lg:py-16">
          <div className="max-w-xl space-y-5 sm:space-y-6">
            <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Automatic Street Light System &middot; VTU 1BIDTL158 &middot; Bengaluru Field Prototype
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-slate-900 dark:text-white">
              End daytime streetlamp waste with optical sensing.
            </h1>

            <p className="text-base sm:text-lg text-slate-700 dark:text-slate-200 leading-relaxed max-w-lg">
              An automatic streetlight controller engineered around Arduino Uno, LDR ambient light detection, and a 3-second stability guard—preventing morning power wastage while keeping residential lanes reliably illuminated after dusk.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="clay-btn-primary min-h-[46px] inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-semibold whitespace-nowrap shrink-0"
              >
                <span>Sign In to Platform</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <a
                href="#how-it-works"
                className="clay-btn-soft min-h-[46px] inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap shrink-0"
              >
                <span>See How It Works</span>
              </a>
            </div>

            <div className="pt-4 grid grid-cols-3 gap-4 border-t border-slate-300/75 dark:border-slate-700/80 max-w-md">
              <div>
                <div className="font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                  &lt;400
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300">Dusk ADC Activation</div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  &gt;750
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300">Daylight Cutoff</div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                  3.0 s
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300">Anti-Flicker Hold</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PUBLIC SAAS LANDING CANVAS */}
      <main className="relative z-10 flex-1 mx-auto w-full max-w-[1280px] px-4 sm:px-8 pt-6 pb-12 sm:py-12 space-y-12 sm:space-y-16">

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
      <footer
        className={`relative z-10 border-t ${
          isDark
            ? 'border-slate-800 bg-[#0B1426]'
            : 'border-slate-200 bg-[#F7F9FC]'
        }`}
      >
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
