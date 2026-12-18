import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  UserCheck,
  Zap,
} from 'lucide-react';
import { ROLES } from '../data/corridorData';

export default function LoginScreen({ onLogin, onBackHome }) {
  const [selectedRole, setSelectedRole] = useState(ROLES[0]);
  const [operatorId, setOperatorId] = useState(ROLES[0].defaultId);
  const [password, setPassword] = useState('lumina@krp158');
  const [showPassword, setShowPassword] = useState(false);
  const [activePreviewPole, setActivePreviewPole] = useState(0);
  const [error, setError] = useState('');

  // Animate sequential preview wave across the corridor stage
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
      setError('Enter an Operator ID or use Demo Login.');
      return;
    }
    if (!password.trim()) {
      setError('Enter your operator passphrase.');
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
    <div className="min-h-screen w-full bg-[#EDF2F8] text-slate-900 flex items-center justify-center p-4 sm:p-6 lg:p-10">
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* LEFT PANEL: Light Clay Overview & Corridor Preview */}
        <div className="lg:col-span-7 clay-card rounded-[28px] p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {onBackHome && (
                <button
                  type="button"
                  onClick={onBackHome}
                  className="clay-btn-soft inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-semibold text-slate-700 whitespace-nowrap"
                >
                  <ArrowLeft className="h-3.5 w-3.5 text-[#1D4ED8]" />
                  <span>Back to Home</span>
                </button>
              )}
              <span className="text-xs font-medium text-slate-500">
                VTU 1BIDTL158 &middot; Software Simulation
              </span>
            </div>

            <div className="flex items-center gap-3.5 pt-2">
              <div className="clay-tile h-12 w-12 rounded-2xl flex items-center justify-center shrink-0">
                <Zap className="h-6 w-6 text-[#1D4ED8]" />
              </div>
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                  LUMINA <span className="text-[#1D4ED8]">GRID OS</span>
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">
                  Automatic Street Light System &middot; Smart City Control Center
                </p>
              </div>
            </div>

            <p className="max-w-2xl text-sm sm:text-base text-slate-600 leading-relaxed">
              Sign in as a lab operator, field engineer, or evaluator to test the Arduino Uno LDR simulation rig, inspect design thinking studies, and review validation logs.
            </p>
          </div>

          {/* Recessed Corridor Preview Stage */}
          <div className="clay-well rounded-[22px] p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-600 font-medium">
              <span>Corridor Lighting Preview</span>
              <span className="font-mono text-[11px] text-slate-500">Simulated Night Profile</span>
            </div>

            <div className="relative h-44 w-full rounded-[16px] overflow-hidden bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 border border-slate-700/60">
              <div className="relative z-10 h-full grid grid-cols-5 items-end pb-9 px-3 sm:px-6">
                {[0, 1, 2, 3, 4].map((idx) => {
                  const isBoosted = idx === activePreviewPole || idx === (activePreviewPole + 4) % 5;
                  return (
                    <div key={idx} className="relative flex flex-col items-center h-full justify-end">
                      <span className="mb-1 text-[10px] font-mono text-slate-300">
                        {isBoosted ? '100%' : '30%'}
                      </span>
                      <div className="relative flex flex-col items-center">
                        <div
                          className={`h-2 w-6 rounded-full transition-all duration-300 ${
                            isBoosted
                              ? 'bg-amber-200 shadow-[0_0_20px_5px_rgba(251,191,36,0.9)]'
                              : 'bg-amber-500/70'
                          }`}
                        />
                        <div
                          className={`pointer-events-none absolute top-2 w-20 h-24 ${
                            isBoosted ? 'light-cone-full opacity-95' : 'light-cone-dim opacity-65'
                          }`}
                        />
                        <div className="w-1 h-20 bg-gradient-to-b from-slate-400 to-slate-700 rounded-t" />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="absolute inset-x-0 bottom-0 h-10 bg-slate-950 border-t border-slate-700/70 flex items-center">
                <div className="w-full h-[2px] animate-highway-dash opacity-65" />
                <div
                  className="absolute bottom-2.5 transition-all duration-700 ease-in-out flex items-center"
                  style={{ left: `${activePreviewPole * 19 + 8}%` }}
                >
                  <div className="h-3 w-8 rounded-md bg-gradient-to-r from-slate-600 via-slate-300 to-amber-200 border border-white/30" />
                </div>
              </div>
            </div>
          </div>

          {/* 3 Clean Summary Figures */}
          <div className="space-y-4">
            <div className="clay-well rounded-[20px] p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-0 sm:divide-x divide-slate-200">
              <div className="sm:pr-4">
                <div className="text-xs text-slate-500">Prototype Rig</div>
                <div className="mt-0.5 font-display text-base font-bold text-slate-900">
                  Arduino Uno + LDR
                </div>
              </div>
              <div className="sm:px-4">
                <div className="text-xs text-slate-500">Stability Guard</div>
                <div className="mt-0.5 font-display text-base font-bold text-slate-900 tabular-nums">
                  3.0 Seconds Hold
                </div>
              </div>
              <div className="sm:pl-4">
                <div className="text-xs text-slate-500">Thresholds</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-slate-900 tabular-nums">
                  &lt;400 ON &middot; &gt;750 OFF
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>S.E.A. College of Engineering &amp; Technology, Bengaluru</span>
              <span className="font-mono">VTU 1BIDTL158</span>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: Tactile Light Clay Authentication Card */}
        <div className="lg:col-span-5 clay-card rounded-[28px] p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                <Lock className="h-3.5 w-3.5 text-[#1D4ED8]" />
                Operator Access
              </span>
              <span>Demo Workspace</span>
            </div>

            <h2 className="mt-3 font-display text-2xl font-extrabold text-slate-900">
              Sign in to Dashboard
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Use instant demo entry or choose an operator role below.
            </p>

            {/* Instant Demo Entry */}
            <div className="mt-5 clay-well rounded-[20px] p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span className="font-semibold">Quick Lab Evaluator Access</span>
                <span className="font-mono text-[11px] text-emerald-700 font-semibold">1-Click</span>
              </div>
              <button
                type="button"
                onClick={handleInstantDemo}
                className="clay-btn-primary w-full flex items-center justify-center gap-2 rounded-2xl py-3 px-4 text-sm font-semibold"
              >
                <UserCheck className="h-4 w-4" />
                <span>Enter Demo Workspace</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-300/70" />
              <span className="text-xs text-slate-500">or operator credentials</span>
              <div className="h-px flex-1 bg-slate-300/70" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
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
                        className={`flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-left transition-all ${
                          active
                            ? 'clay-btn-primary text-white'
                            : 'clay-btn-soft text-slate-700'
                        }`}
                      >
                        <span className="text-xs sm:text-sm font-semibold">{role.label}</span>
                        <span className="font-mono text-[11px] opacity-85">{role.badge}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="operator-id"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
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
                  className="clay-well w-full rounded-2xl px-4 py-2.5 text-sm font-mono text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>

              <div>
                <label
                  htmlFor="operator-password"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Passphrase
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
                    className="clay-well w-full rounded-2xl px-4 py-2.5 pr-11 text-sm font-mono text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="rounded-2xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs text-rose-700 font-medium">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="clay-btn-primary w-full flex items-center justify-center gap-2 rounded-2xl py-3 px-4 text-sm font-semibold"
              >
                <span>Sign In</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>

          <div className="pt-4 border-t border-slate-200/80 flex items-center justify-between text-[11px] font-mono text-slate-500">
            <span>Arduino Uno Simulation</span>
            <span className="text-emerald-700 font-semibold">Ready</span>
          </div>
        </div>
      </div>
    </div>
  );
}
