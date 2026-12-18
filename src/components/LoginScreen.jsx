import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LayoutDashboard,
  Moon,
  Sun,
} from 'lucide-react';
import { useLumina } from '../context/LuminaContext';
import BrandLogo from './BrandLogo';
import PageBackdrop from './PageBackdrop';

export default function LoginScreen({ onLogin, onBackHome }) {
  const { settings, setSettings } = useLumina();
  const isDark = settings.theme === 'obsidian-navy';

  const [operatorId, setOperatorId] = useState('VTU-DEMO-158');
  const [password, setPassword] = useState('lumina@krp158');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedId = operatorId.trim();
    if (!trimmedId) {
      setError('Please enter an Operator ID.');
      return;
    }
    if (!password.trim()) {
      setError('Please enter your password.');
      return;
    }
    onLogin({
      operatorId: trimmedId,
      role: 'Grid Operator',
      badge: 'OPERATOR',
      isDemo: false,
    });
  };

  const handleDirectDashboard = () => {
    onLogin({
      operatorId: 'VTU-DEMO-158',
      role: 'Lab Showcase Operator',
      badge: 'DEMO',
      isDemo: true,
    });
  };

  const toggleTheme = () => {
    setSettings((prev) => ({
      ...prev,
      theme: isDark ? 'clay-light' : 'obsidian-navy',
      themeVersion: 3,
    }));
  };

  return (
    <div
      className={`relative min-h-screen w-full flex flex-col items-center justify-center p-4 sm:p-6 ${
        isDark ? 'bg-[#070E1D] text-slate-100' : 'bg-[#EDF2F8] text-slate-900'
      }`}
    >
      <PageBackdrop isDark={isDark} variant="login" />

      <div className="relative z-10 w-full max-w-md space-y-4">
        {/* Top Utility Row */}
        <div className="flex items-center justify-between gap-2">
          {onBackHome ? (
            <button
              type="button"
              onClick={onBackHome}
              className="clay-btn-soft min-h-[42px] inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-sky-400" />
              <span>Back to Home</span>
            </button>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="clay-btn-soft min-h-[42px] inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap"
          >
            {isDark ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-slate-700" />
                <span>Dark</span>
              </>
            )}
          </button>
        </div>

        {/* Simple Centered Clay Login Card */}
        <div className="clay-card rounded-[28px] p-5 sm:p-8 space-y-5 sm:space-y-6">
          <div className="text-center space-y-2">
            <div className="flex justify-center pb-1">
              <BrandLogo size="lg" variant="icon" />
            </div>
            <div className="font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
              LUMINA <span className="text-[#1D4ED8] dark:text-sky-400">GRID OS</span>
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Sign in
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Automatic Street Light Control Center
            </p>
          </div>

          {/* 1-Click Direct Dashboard Entry */}
          <button
            type="button"
            onClick={handleDirectDashboard}
            className="clay-btn-primary min-h-[48px] w-full flex items-center justify-center gap-2 rounded-2xl py-3 px-4 text-sm font-semibold"
          >
            <LayoutDashboard className="h-4 w-4" />
            <span>Direct Dashboard</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-300/70 dark:bg-slate-700" />
            <span className="text-xs text-slate-500 dark:text-slate-400">or sign in</span>
            <div className="h-px flex-1 bg-slate-300/70 dark:bg-slate-700" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="operator-id"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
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
                placeholder="VTU-DEMO-158"
                className="clay-well min-h-[44px] w-full rounded-2xl px-4 py-2.5 text-sm font-mono text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
            </div>

            <div>
              <label
                htmlFor="operator-password"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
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
                  placeholder="Enter password"
                  className="clay-well min-h-[44px] w-full rounded-2xl px-4 py-2.5 pr-12 text-sm font-mono text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[38px] min-w-[38px] flex items-center justify-center text-slate-500 hover:text-slate-800 dark:hover:text-white"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-2xl border border-rose-300 bg-rose-50 dark:bg-rose-500/15 dark:border-rose-500/40 px-3.5 py-2 text-xs text-rose-700 dark:text-rose-200 font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="clay-btn-soft min-h-[46px] w-full flex items-center justify-center gap-2 rounded-2xl py-3 px-4 text-sm font-semibold text-slate-800 dark:text-white"
            >
              <span>Sign In</span>
              <ArrowRight className="h-4 w-4 text-[#1D4ED8] dark:text-sky-400" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
