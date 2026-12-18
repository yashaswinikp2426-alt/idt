import React, { useEffect, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Cpu,
  Eye,
  EyeOff,
  Lock,
  Radio,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Zap,
} from 'lucide-react';
import { ROLES } from '../data/corridorData';

export default function LoginScreen({ onLogin, onBackToLanding }) {
  const [selectedRole, setSelectedRole] = useState(ROLES[0]);
  const [operatorId, setOperatorId] = useState(ROLES[0].defaultId);
  const [password, setPassword] = useState('lumina@krp158');
  const [showPassword, setShowPassword] = useState(false);
  const [activePreviewPole, setActivePreviewPole] = useState(0);
  const [error, setError] = useState('');

  // Animate sequential PIR trigger wave across the login highway preview
  useEffect(() => {
    const timer = setInterval(() => {
      setActivePreviewPole((prev) => (prev + 1) % 5);
    }, 950);
    return () => clearInterval(timer);
  }, []);

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setOperatorId(role.defaultId);
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedId = operatorId.trim();
    if (!trimmedId) {
      setError('Enter an Operator ID or use Instant Jury Demo Login.');
      return;
    }
    if (!password.trim()) {
      setError('Enter your command passphrase.');
      return;
    }
    onLogin({
      operatorId: trimmedId,
      role: selectedRole.label,
      badge: selectedRole.badge,
      isDemo: false,
    });
  };

  const handleInstantDemo = () => {
    const juryRole = ROLES[2];
    onLogin({
      operatorId: 'VTU-JURY-158',
      role: juryRole.label,
      badge: juryRole.badge,
      isDemo: true,
    });
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#060913] bg-grid-obsidian flex items-center justify-center p-4 sm:p-6 lg:p-10">
      {/* Ambient Radial Glows */}
      <div className="pointer-events-none absolute -top-40 -left-40 h-[520px] w-[520px] rounded-full bg-amber-500/10 blur-[140px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-32 h-[520px] w-[520px] rounded-full bg-emerald-500/10 blur-[140px]" />

      <div className="relative z-10 w-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* LEFT PANEL: Live Animated Dark Highway Preview */}
        <div className="lg:col-span-7 glass-card rounded-3xl p-6 sm:p-8 lg:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />

          {/* Header & Status Pill */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              {onBackToLanding && (
                <button
                  type="button"
                  onClick={onBackToLanding}
                  className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-400 hover:text-amber-300 transition-colors"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Landing
                </button>
              )}
              <div className="inline-flex items-center gap-2.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-[11px] sm:text-xs font-mono tracking-wider text-emerald-300">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              VTU 1BIDTL158 • K.R. PURAM &amp; VIRGONAGAR SMART CORRIDOR
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-[0_0_28px_rgba(245,158,11,0.45)]">
                <Zap className="h-6 w-6 text-slate-950 fill-slate-950" />
              </div>
              <div>
                <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white">
                  LUMINA <span className="text-amber-400">GRID OS</span>
                </h1>
                <p className="text-xs sm:text-sm font-mono uppercase tracking-[0.2em] text-slate-400">
                  Automatic Street Light Command Center
                </p>
              </div>
            </div>

            <p className="mt-5 max-w-2xl text-sm sm:text-base text-slate-300 leading-relaxed">
              Dual-stage <span className="text-amber-300 font-medium">LDR + HC-SR501 PIR</span> adaptive highway lighting architecture engineered for BESCOM arterial corridors. Eliminates daytime burn waste and dims idle midnight spans to 30% Eco-Standby with instant{' '}
              <span className="font-mono text-emerald-300">0.2s</span> motion boost.
            </p>
          </div>

          {/* Live Animated Highway Preview Stage */}
          <div className="my-7 rounded-2xl border border-slate-800/90 bg-[#04070f] p-4 sm:p-5 relative overflow-hidden">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-3">
              <span className="flex items-center gap-1.5 text-amber-300">
                <Radio className="h-3.5 w-3.5 animate-pulse" />
                LIVE CORRIDOR TELEMETRY PREVIEW
              </span>
              <span className="text-emerald-400">NH-75 • NIGHT MODE (12 LUX)</span>
            </div>

            {/* Sky + Poles + Road */}
            <div className="relative h-44 sm:h-48 w-full rounded-xl overflow-hidden bg-gradient-to-b from-[#060b19] via-[#091124] to-[#0b1326] border border-slate-800/70">
              {/* Subtle city horizon stars */}
              <div className="absolute inset-x-0 top-3 flex justify-around opacity-35">
                <span className="h-1 w-1 rounded-full bg-slate-300" />
                <span className="h-1 w-1 rounded-full bg-amber-200" />
                <span className="h-1 w-1 rounded-full bg-slate-300" />
                <span className="h-1 w-1 rounded-full bg-emerald-200" />
              </div>

              {/* 5 Street Poles */}
              <div className="relative z-10 h-full grid grid-cols-5 items-end pb-9 px-3 sm:px-6">
                {[0, 1, 2, 3, 4].map((idx) => {
                  const isBoosted = idx === activePreviewPole || idx === (activePreviewPole + 4) % 5;
                  return (
                    <div key={idx} className="relative flex flex-col items-center h-full justify-end">
                      {/* Node Badge */}
                      <div
                        className={`mb-1 px-1.5 py-0.5 rounded text-[9px] font-mono border transition-all duration-300 ${
                          isBoosted
                            ? 'bg-amber-500/20 border-amber-400/60 text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.45)]'
                            : 'bg-slate-900/80 border-slate-700/60 text-slate-400'
                        }`}
                      >
                        {isBoosted ? '100%' : '30%'}
                      </div>

                      {/* Pole Mast & Lamp Head */}
                      <div className="relative flex flex-col items-center">
                        <div
                          className={`h-2 w-6 rounded-full transition-all duration-300 ${
                            isBoosted
                              ? 'bg-amber-200 shadow-[0_0_22px_6px_rgba(251,191,36,0.9)]'
                              : 'bg-amber-500/75 shadow-[0_0_10px_2px_rgba(245,158,11,0.45)]'
                          }`}
                        />
                        {/* Volumetric Light Cone */}
                        <div
                          className={`pointer-events-none absolute top-2 w-20 sm:w-24 h-24 ${
                            isBoosted ? 'light-cone-full opacity-95' : 'light-cone-dim opacity-70'
                          }`}
                        />
                        <div className="w-1 h-20 sm:h-24 bg-gradient-to-b from-slate-500 to-slate-700 rounded-t" />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Dark Asphalt Road & Animated Moving Vehicle */}
              <div className="absolute inset-x-0 bottom-0 h-11 bg-[#0b101b] border-t border-slate-700/70 flex items-center">
                <div className="w-full h-[3px] animate-highway-dash opacity-70" />
                {/* Moving glowing vehicle aligned with activePreviewPole */}
                <div
                  className="absolute bottom-3 transition-all duration-700 ease-in-out flex items-center"
                  style={{ left: `${activePreviewPole * 19 + 8}%` }}
                >
                  <div className="relative flex items-center">
                    <div className="h-3.5 w-9 rounded-md bg-gradient-to-r from-slate-700 via-slate-300 to-amber-200 shadow-[0_0_16px_rgba(251,191,36,0.65)] border border-white/30" />
                    <div className="h-2.5 w-8 -ml-1 bg-gradient-to-r from-amber-300/60 to-transparent blur-[2px]" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 3 Bold Impact Badges + Institutional Footer */}
          <div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 px-4 py-3.5">
                <div className="flex items-center gap-2 text-xs font-mono text-emerald-400">
                  <Activity className="h-3.5 w-3.5" />
                  ENERGY REDUCTION
                </div>
                <div className="mt-1 font-display text-xl font-bold text-white">~65% Power Saved</div>
              </div>

              <div className="rounded-2xl border border-amber-500/25 bg-amber-500/5 px-4 py-3.5">
                <div className="flex items-center gap-2 text-xs font-mono text-amber-400">
                  <Cpu className="h-3.5 w-3.5" />
                  RESPONSE LATENCY
                </div>
                <div className="mt-1 font-display text-xl font-bold text-white">0.2s PIR Trigger</div>
              </div>

              <div className="rounded-2xl border border-sky-500/25 bg-sky-500/5 px-4 py-3.5">
                <div className="flex items-center gap-2 text-xs font-mono text-sky-400">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  NODE ECONOMICS
                </div>
                <div className="mt-1 font-display text-xl font-bold text-white">₹435/Pole Retrofit</div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 border-t border-slate-800/80 pt-4">
              <span>S.E.A. College of Engineering &amp; Technology, Bengaluru</span>
              <span className="font-mono text-slate-500">LAB SHOWCASE • VTU 1BIDTL158</span>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: Glassmorphism Authentication Card */}
        <div className="lg:col-span-5 glass-card-amber rounded-3xl p-6 sm:p-8 lg:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/70 to-transparent" />

          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest text-amber-400">
                <Lock className="h-3.5 w-3.5" />
                Grid Access Terminal
              </span>
              <span className="rounded-md bg-slate-900/90 border border-slate-700/70 px-2 py-0.5 text-[10px] font-mono text-slate-300">
                TLS 1.3 • BESCOM-NET
              </span>
            </div>

            <h2 className="mt-4 font-display text-2xl sm:text-3xl font-bold text-white">
              Operator Authentication
            </h2>
            <p className="mt-1.5 text-sm text-slate-400">
              Select your operational role and authenticate to access corridor telemetry and dispatch controls.
            </p>

            {/* Instant Jury Demo Login CTA */}
            <div className="mt-6 rounded-2xl border border-emerald-500/35 bg-gradient-to-r from-emerald-500/15 via-emerald-500/10 to-amber-500/10 p-4">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="text-xs font-mono uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" />
                  VTU Lab Showcase Quick Access
                </span>
                <span className="text-[10px] font-mono text-amber-300 bg-amber-500/15 px-2 py-0.5 rounded-full">
                  1-CLICK ENTRY
                </span>
              </div>
              <button
                type="button"
                onClick={handleInstantDemo}
                className="w-full group flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 hover:to-emerald-300 text-slate-950 font-semibold py-3 px-4 transition-all shadow-[0_0_25px_rgba(16,185,129,0.4)] hover:shadow-[0_0_32px_rgba(16,185,129,0.65)]"
              >
                <UserCheck className="h-4 w-4" />
                <span>Instant Jury Demo Login</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>

            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-800" />
              <span className="text-[11px] font-mono uppercase tracking-widest text-slate-500">
                Or Operator Credentials
              </span>
              <div className="h-px flex-1 bg-slate-800" />
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Role Selector */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-2">
                  Operational Role
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {ROLES.map((role) => {
                    const active = selectedRole.id === role.id;
                    return (
                      <button
                        key={role.id}
                        type="button"
                        onClick={() => handleRoleSelect(role)}
                        className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-left border transition-all ${
                          active
                            ? 'border-amber-400/70 bg-amber-500/12 text-white shadow-[0_0_16px_rgba(245,158,11,0.18)]'
                            : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                        }`}
                      >
                        <span className="text-sm font-medium">{role.label}</span>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                            active
                              ? 'bg-amber-400/20 text-amber-300'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {role.badge}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Operator ID */}
              <div>
                <label
                  htmlFor="operator-id"
                  className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-1.5"
                >
                  Operator ID
                </label>
                <input
                  id="operator-id"
                  type="text"
                  value={operatorId}
                  onChange={(e) => {
                    setOperatorId(e.target.value);
                    setError('');
                  }}
                  placeholder="e.g. BESCOM-KRP-042"
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-4 py-2.5 text-sm font-mono text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="operator-password"
                  className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="operator-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError('');
                    }}
                    placeholder="Enter access key"
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-4 py-2.5 pr-11 text-sm font-mono text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-amber-300"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-300">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full mt-2 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-semibold py-3 px-4 transition-all shadow-[0_0_24px_rgba(245,158,11,0.35)]"
              >
                <span>Sign In to Command Center</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-500">
            <span>FIRMWARE v2.4.1 • ARDUINO UNO</span>
            <span className="text-emerald-400">GRID LINK READY</span>
          </div>
        </div>
      </div>
    </div>
  );
}
