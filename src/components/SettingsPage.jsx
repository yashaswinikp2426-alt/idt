import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  RotateCcw,
  Save,
  Settings,
  Sliders,
} from 'lucide-react';
import { useLumina } from '../context/LuminaContext';
import { DEFAULT_SETTINGS, PROJECT_INFO } from '../data/projectData';

export default function SettingsPage() {
  const { settings, setSettings, resetAllData, telemetryHistory, testCycles, tickets } = useLumina();

  const [theme, setTheme] = useState(settings.theme);
  const [simSpeed, setSimSpeed] = useState(settings.simSpeed);
  const [defaultScenario, setDefaultScenario] = useState(settings.defaultScenario);
  const [dayThreshold, setDayThreshold] = useState(String(settings.dayThreshold));
  const [nightThreshold, setNightThreshold] = useState(String(settings.nightThreshold));
  const [stabilityDelaySec, setStabilityDelaySec] = useState(String(settings.stabilityDelaySec));

  const [error, setError] = useState('');
  const [savedNotice, setSavedNotice] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    const dayNum = Number(dayThreshold);
    const nightNum = Number(nightThreshold);
    const delayNum = Number(stabilityDelaySec);

    if (Number.isNaN(nightNum) || nightNum < 50 || nightNum > 700) {
      setError('Night ADC threshold must be between 50 and 700.');
      return;
    }
    if (Number.isNaN(dayNum) || dayNum <= nightNum + 50 || dayNum > 1000) {
      setError('Day ADC threshold must be at least 50 units above Night threshold and <= 1000.');
      return;
    }
    if (Number.isNaN(delayNum) || delayNum < 0.5 || delayNum > 10) {
      setError('Stability delay must be between 0.5 and 10.0 seconds.');
      return;
    }

    setError('');
    setSettings((prev) => ({
      ...prev,
      theme,
      themeVersion: 3,
      simSpeed: Number(simSpeed),
      defaultScenario,
      dayThreshold: Math.round(dayNum),
      nightThreshold: Math.round(nightNum),
      stabilityDelaySec: Number(delayNum.toFixed(1)),
    }));
    setSavedNotice('Settings saved to persistent storage.');
    setTimeout(() => setSavedNotice(''), 3000);
  };

  const handleExportJsonBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      project: PROJECT_INFO,
      settings,
      telemetryCount: telemetryHistory.length,
      testCycles,
      tickets,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'lumina_grid_os_backup.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleResetConfirm = async () => {
    await resetAllData();
    setTheme(DEFAULT_SETTINGS.theme);
    setSimSpeed(DEFAULT_SETTINGS.simSpeed);
    setDefaultScenario(DEFAULT_SETTINGS.defaultScenario);
    setDayThreshold(String(DEFAULT_SETTINGS.dayThreshold));
    setNightThreshold(String(DEFAULT_SETTINGS.nightThreshold));
    setStabilityDelaySec(String(DEFAULT_SETTINGS.stabilityDelaySec));
    setConfirmReset(false);
    setSavedNotice('All simulation data and thresholds reset to factory defaults.');
    setTimeout(() => setSavedNotice(''), 3500);
  };

  return (
    <div className="space-y-6">
      <div className="navy-instrument rounded-2xl p-6">
        <div className="text-xs font-mono text-sky-300">PLATFORM &amp; SIMULATOR CONFIGURATION</div>
        <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">System Settings</h1>
        <p className="mt-1 text-sm text-slate-300">
          Customize theme, simulation speed, ADC hysteresis thresholds, stability delay, and local browser persistence.
        </p>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 surface-card rounded-2xl p-6 space-y-5">
          <h2 className="font-display text-lg font-bold flex items-center gap-2">
            <Settings className="h-4 w-4 text-blue-600 dark:text-sky-400" />
            <span>Appearance &amp; Simulation Timing</span>
          </h2>

          <div>
            <label className="block text-xs text-slate-600 dark:text-slate-300 mb-2">
              Application Theme
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { id: 'clay-light', label: 'Light Mode', sub: 'Daylight Clay UI (Default)' },
                { id: 'obsidian-navy', label: 'Dark Mode', sub: 'Dark Slate Clay UI' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTheme(opt.id)}
                  className={`rounded-2xl border p-3.5 text-left transition-colors ${
                    theme === opt.id
                      ? 'border-blue-500 bg-blue-50 text-blue-900 dark:bg-blue-500/15 dark:text-white'
                      : 'surface-subcard hover:border-blue-400/60'
                  }`}
                >
                  <div className="text-xs font-semibold">{opt.label}</div>
                  <div className="text-[11px] opacity-75">{opt.sub}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="sim-speed" className="block text-xs text-slate-600 dark:text-slate-300 mb-1.5">
                Simulation Speed Multiplier
              </label>
              <select
                id="sim-speed"
                value={simSpeed}
                onChange={(e) => setSimSpeed(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm font-mono focus:border-blue-500 focus:outline-none"
              >
                <option value={0.5}>0.5x (Slow Inspection)</option>
                <option value={1}>1.0x (Real-Time 3s)</option>
                <option value={2}>2.0x (Fast Demo)</option>
                <option value={5}>5.0x (Rapid Testing)</option>
              </select>
            </div>

            <div>
              <label htmlFor="default-scenario" className="block text-xs text-slate-600 dark:text-slate-300 mb-1.5">
                Default Operating Scenario
              </label>
              <select
                id="default-scenario"
                value={defaultScenario}
                onChange={(e) => setDefaultScenario(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
              >
                <option value="daylight">Daylight (&gt;750 ADC)</option>
                <option value="dusk">Dusk (&lt;400 ADC)</option>
                <option value="night">Deep Night (~120 ADC)</option>
                <option value="transition">Transition Band (400–750 ADC)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 surface-card rounded-2xl p-6 space-y-5">
          <h2 className="font-display text-lg font-bold flex items-center gap-2">
            <Sliders className="h-4 w-4 text-blue-600 dark:text-sky-400" />
            <span>Prototype Thresholds &amp; Delay Configuration</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="night-thresh" className="block text-xs text-slate-600 dark:text-slate-300 mb-1.5">
                Night / Dusk ON (&lt; ADC)
              </label>
              <input
                id="night-thresh"
                type="number"
                value={nightThreshold}
                onChange={(e) => setNightThreshold(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm font-mono focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="day-thresh" className="block text-xs text-slate-600 dark:text-slate-300 mb-1.5">
                Daylight OFF (&gt; ADC)
              </label>
              <input
                id="day-thresh"
                type="number"
                value={dayThreshold}
                onChange={(e) => setDayThreshold(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm font-mono focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="delay-sec" className="block text-xs text-slate-600 dark:text-slate-300 mb-1.5">
                Stability Delay (sec)
              </label>
              <input
                id="delay-sec"
                type="number"
                step="0.5"
                value={stabilityDelaySec}
                onChange={(e) => setStabilityDelaySec(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm font-mono focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Documented prototype baseline: Night &lt; 400 ADC (Relay ON), Day &gt; 750 ADC (Relay OFF), 400–750 ADC hysteresis hold, and 3.0-second stability delay.
          </p>

          {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
          {savedNotice && (
            <p className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{savedNotice}</span>
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              className="min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D63ED] hover:bg-blue-500 text-white font-semibold px-5 py-2.5 text-xs"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Save Configuration</span>
            </button>
          </div>
        </div>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 surface-card rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-lg font-bold">Data Management</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Simulation logs, custom test cycles, fault tickets, and settings are stored locally in IndexedDB and localStorage.
          </p>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleExportJsonBackup}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-blue-500 px-4 py-2.5 text-xs font-semibold"
            >
              <Download className="h-4 w-4 text-blue-600 dark:text-sky-400" />
              <span>Export JSON Backup</span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-100 dark:border-rose-500/40 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 px-4 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-200"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset All Simulation Data</span>
            </button>
          </div>

          {confirmReset && (
            <div className="rounded-xl border border-rose-300 bg-rose-50 dark:border-rose-500/40 dark:bg-rose-500/10 p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-rose-800 dark:text-rose-100 font-medium">
                Reset all persisted logs, custom tests, and settings to defaults?
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-lg border border-slate-300 dark:border-slate-600 px-3 py-1"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleResetConfirm}
                  className="rounded-lg bg-rose-600 px-3 py-1 font-semibold text-white"
                >
                  Confirm Reset
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-6 surface-card rounded-2xl p-6 space-y-2.5 text-xs">
          <h2 className="font-display text-lg font-bold">Project Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <div>
              <span className="text-slate-500 dark:text-slate-400">Product:</span>{' '}
              <strong>{PROJECT_INFO.productName}</strong>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">Project:</span>{' '}
              <strong>{PROJECT_INFO.projectTitle}</strong>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">Lab Course:</span>{' '}
              <strong className="text-blue-600 dark:text-sky-300">{PROJECT_INFO.courseCode}</strong>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">University:</span>{' '}
              <strong>{PROJECT_INFO.university}</strong>
            </div>
            <div className="sm:col-span-2">
              <span className="text-slate-500 dark:text-slate-400">Institution:</span>{' '}
              <strong>{PROJECT_INFO.institution}</strong>
            </div>
            <div className="sm:col-span-2 pt-2 border-t border-slate-200 dark:border-slate-800/80 text-slate-500 dark:text-slate-400">
              Software-Only Demonstration: Simulated hardware telemetry is clearly tagged and never misrepresented as live physical Arduino measurements.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
