import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CheckCircle2,
  FlaskConical,
  Play,
  Plus,
  Search,
  XCircle,
} from 'lucide-react';
import { useLumina } from '../context/LuminaContext';

const SCENARIO_OPTIONS = [
  'Bright Daylight',
  'Dusk',
  'Night',
  'Transition Zone',
  'Sudden Light Fluctuation',
  'Three-Second Stability Delay',
  'Relay State Verification',
];

const QUICK_PRESETS = [
  {
    name: 'Quick Bright Daylight Run',
    scenario: 'Bright Daylight',
    adcInput: 885,
    initialRelay: 'ON',
    holdDurationSec: 3.2,
    expectedOutput: 'OFF',
  },
  {
    name: 'Quick Dusk Activation Run',
    scenario: 'Dusk',
    adcInput: 330,
    initialRelay: 'OFF',
    holdDurationSec: 3.2,
    expectedOutput: 'ON',
  },
  {
    name: 'Quick Night Verification Run',
    scenario: 'Night',
    adcInput: 110,
    initialRelay: 'OFF',
    holdDurationSec: 4.0,
    expectedOutput: 'ON',
  },
  {
    name: 'Quick Transition Hysteresis Run',
    scenario: 'Transition Zone',
    adcInput: 560,
    initialRelay: 'ON',
    holdDurationSec: 4.0,
    expectedOutput: 'ON',
  },
  {
    name: 'Quick Sudden Spike (<3s Guard)',
    scenario: 'Sudden Light Fluctuation',
    adcInput: 870,
    initialRelay: 'ON',
    holdDurationSec: 1.5,
    expectedOutput: 'ON',
  },
];

export default function TestingLab() {
  const { testCycles, executeSimulatedTest, settings } = useLumina();

  const [name, setName] = useState('Custom Dusk Threshold Test');
  const [scenario, setScenario] = useState('Dusk');
  const [adcInput, setAdcInput] = useState('345');
  const [initialRelay, setInitialRelay] = useState('OFF');
  const [holdDurationSec, setHoldDurationSec] = useState('3.2');
  const [expectedOutput, setExpectedOutput] = useState('ON');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [lastResult, setLastResult] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filteredTests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return testCycles.filter((t) => {
      const sourceMatch = sourceFilter === 'ALL' || t.source === sourceFilter;
      const statusMatch = statusFilter === 'ALL' || t.status === statusFilter;
      const qMatch =
        !q ||
        t.id.toLowerCase().includes(q) ||
        t.name.toLowerCase().includes(q) ||
        t.scenario.toLowerCase().includes(q) ||
        t.notes.toLowerCase().includes(q);
      return sourceMatch && statusMatch && qMatch;
    });
  }, [searchQuery, sourceFilter, statusFilter, testCycles]);

  const stats = useMemo(() => {
    const total = testCycles.length;
    const passed = testCycles.filter((t) => t.status === 'Pass').length;
    const failed = total - passed;
    const logbook = testCycles.filter((t) => t.source === 'LOGBOOK_RECORD').length;
    const simulated = total - logbook;
    return { total, passed, failed, logbook, simulated };
  }, [testCycles]);

  const chartData = useMemo(() => {
    const map = {};
    testCycles.forEach((t) => {
      if (!map[t.scenario]) {
        map[t.scenario] = { scenario: t.scenario.replace('Three-Second ', '3s '), Pass: 0, Fail: 0 };
      }
      if (t.status === 'Pass') map[t.scenario].Pass += 1;
      else map[t.scenario].Fail += 1;
    });
    return Object.values(map);
  }, [testCycles]);

  const handleRunTest = (e) => {
    e.preventDefault();
    const adcNum = Number(adcInput);
    const holdNum = Number(holdDurationSec);
    if (!name.trim()) {
      setFormError('Provide a descriptive test case name.');
      return;
    }
    if (Number.isNaN(adcNum) || adcNum < 0 || adcNum > 1023) {
      setFormError('ADC input must be between 0 and 1023.');
      return;
    }
    if (Number.isNaN(holdNum) || holdNum <= 0 || holdNum > 60) {
      setFormError('Hold duration must be between 0.1s and 60s.');
      return;
    }
    setFormError('');
    const result = executeSimulatedTest({
      name,
      scenario,
      adcInput: adcNum,
      initialRelay,
      holdDurationSec: holdNum,
      expectedOutput,
      notes,
    });
    setLastResult(result);
    setNotes('');
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="navy-instrument rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-sky-300">
            TESTING &amp; VALIDATION LABORATORY · CLEAR PROVENANCE SEPARATION
          </div>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
            Interactive Test Case Runner &amp; 15-Cycle Validation Matrix
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Historical <strong>Logbook Records</strong> (physical prototype observations) are strictly separated from newly generated <strong>Software Simulation</strong> runs.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center font-mono text-xs shrink-0">
          <div className="rounded-xl border border-white/15 bg-[#061026] px-3.5 py-2.5">
            <div className="text-slate-400">Total Cycles</div>
            <div className="text-lg font-bold text-white tabular-nums">{stats.total}</div>
          </div>
          <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-2.5">
            <div className="text-emerald-300">Passed</div>
            <div className="text-lg font-bold text-emerald-300 tabular-nums">{stats.passed}</div>
          </div>
          <div className="rounded-xl border border-sky-400/35 bg-sky-500/15 px-3.5 py-2.5">
            <div className="text-sky-300">Sim Runs</div>
            <div className="text-lg font-bold text-sky-300 tabular-nums">{stats.simulated}</div>
          </div>
        </div>
      </div>

      {/* Create & Execute Test Case + Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleRunTest} className="lg:col-span-6 surface-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <Plus className="h-4 w-4 text-blue-600 dark:text-sky-400" />
              <span>Create &amp; Execute Simulator Test Case</span>
            </h2>
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              Guard: {settings.stabilityDelaySec.toFixed(1)}s
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Test Case Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Scenario Category
              </label>
              <select
                value={scenario}
                onChange={(e) => setScenario(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
              >
                {SCENARIO_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                LDR ADC (0–1023)
              </label>
              <input
                type="number"
                min={0}
                max={1023}
                value={adcInput}
                onChange={(e) => setAdcInput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Initial Relay
              </label>
              <select
                value={initialRelay}
                onChange={(e) => setInitialRelay(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
              >
                <option value="OFF">OFF</option>
                <option value="ON">ON</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Hold (sec)
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                max="60"
                value={holdDurationSec}
                onChange={(e) => setHoldDurationSec(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Expected Relay
              </label>
              <select
                value={expectedOutput}
                onChange={(e) => setExpectedOutput(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
              >
                <option value="ON">ON</option>
                <option value="OFF">OFF</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              Test Notes (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Describe condition or boundary edge..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          {formError && <p className="text-xs text-rose-600 dark:text-rose-400">{formError}</p>}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#1D63ED] hover:bg-blue-500 text-white font-semibold px-5 py-2.5 text-xs whitespace-nowrap"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Execute in Simulator</span>
            </button>

            {lastResult && (
              <span
                className={`text-xs font-mono font-semibold ${
                  lastResult.status === 'Pass'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {lastResult.id}: {lastResult.status} (Actual {lastResult.actualOutput})
              </span>
            )}
          </div>

          {/* One-Click Preset Simulations */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800/80 space-y-2">
            <div className="text-xs text-slate-500 dark:text-slate-400">Quick Simulator Presets:</div>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => {
                    const res = executeSimulatedTest(preset);
                    setLastResult(res);
                  }}
                  className="surface-subcard rounded-lg hover:border-blue-500 px-2.5 py-1.5 text-[11px] font-medium transition-colors"
                >
                  {preset.scenario}
                </button>
              ))}
            </div>
          </div>
        </form>

        {/* Result Analytics Chart (Navy Instrument Card) */}
        <div className="lg:col-span-6 navy-instrument rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="text-xs font-mono text-sky-300">VALIDATION DISTRIBUTION</div>
                <h2 className="mt-0.5 font-display text-lg font-bold text-white">
                  Test Results by Scenario Category
                </h2>
              </div>
              <span className="text-xs font-mono text-slate-300 tabular-nums">
                {stats.logbook} Logbook · {stats.simulated} Simulated
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -16, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
                  <XAxis dataKey="scenario" stroke="#94a3b8" fontSize={10} interval={0} angle={-15} textAnchor="end" />
                  <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#07122b',
                      borderColor: 'rgba(56,189,248,0.35)',
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: '#fff',
                    }}
                  />
                  <Bar dataKey="Pass" fill="#10b981" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Fail" fill="#f43f5e" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="pt-3 border-t border-white/10 text-xs text-slate-300">
            All newly executed runs are persisted locally under Software Simulation provenance.
          </div>
        </div>
      </div>

      {/* Structured Test Cycles Table */}
      <div className="surface-card rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold flex items-center gap-2">
            <FlaskConical className="h-4 w-4 text-blue-600 dark:text-sky-400" />
            <span>Structured Test Cycles ({filteredTests.length})</span>
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-auto">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search test ID or scenario..."
                className="min-h-[40px] w-full sm:w-52 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1 overflow-x-auto max-w-full rounded-lg bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-800">
              {[
                { id: 'ALL', label: 'All Sources' },
                { id: 'LOGBOOK_RECORD', label: 'Logbook Record' },
                { id: 'SOFTWARE_SIMULATION', label: 'Software Sim' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSourceFilter(tab.id)}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
                    sourceFilter === tab.id
                      ? 'bg-[#1D63ED] text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-800">
              {['ALL', 'Pass', 'Fail'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
                    statusFilter === st
                      ? 'bg-[#1D63ED] text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredTests.length === 0 ? (
          <div className="surface-subcard rounded-xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No test cycles match the current search or filter criteria.
          </div>
        ) : (
          <>
            {/* Mobile Stacked Cards */}
            <div className="md:hidden space-y-2.5">
              {filteredTests.map((t) => {
                const isPass = t.status === 'Pass';
                const isLogbook = t.source === 'LOGBOOK_RECORD';
                return (
                  <div key={t.id} className="surface-subcard rounded-2xl p-3.5 text-xs space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-blue-600 dark:text-sky-300">
                        {t.id}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-mono font-semibold ${
                          isPass
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {isPass ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5" />
                        )}
                        {t.status}
                      </span>
                    </div>
                    <div className="font-semibold text-slate-900 dark:text-white">{t.name}</div>
                    <div className="text-slate-600 dark:text-slate-400">
                      {t.scenario} · {t.notes}
                    </div>
                    <div className="grid grid-cols-3 gap-2 pt-1 font-mono text-[11px] tabular-nums">
                      <div>ADC: {t.adcInput}</div>
                      <div>Hold: {t.holdDurationSec}s</div>
                      <div>Out: {t.actualOutput}</div>
                    </div>
                    <div className="pt-1 border-t border-slate-200 dark:border-slate-800/70 flex items-center justify-between text-[11px] font-mono">
                      <span
                        className={
                          isLogbook
                            ? 'text-amber-700 dark:text-amber-300 font-semibold'
                            : 'text-blue-600 dark:text-sky-300 font-semibold'
                        }
                      >
                        {isLogbook ? 'Logbook Record' : 'Software Sim'}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                        {new Date(t.timestamp).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Full Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-mono">
                    <th className="py-3 pr-3">ID</th>
                    <th className="py-3 pr-3">Test Case &amp; Scenario</th>
                    <th className="py-3 pr-3">Provenance</th>
                    <th className="py-3 pr-3 text-right">ADC</th>
                    <th className="py-3 pr-3">Init</th>
                    <th className="py-3 pr-3">Hold</th>
                    <th className="py-3 pr-3">Expected</th>
                    <th className="py-3 pr-3">Actual</th>
                    <th className="py-3 pr-3">Status</th>
                    <th className="py-3">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800/70">
                  {filteredTests.map((t) => {
                    const isPass = t.status === 'Pass';
                    const isLogbook = t.source === 'LOGBOOK_RECORD';
                    return (
                      <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/45">
                        <td className="py-3 pr-3 font-mono font-bold text-blue-600 dark:text-sky-300 whitespace-nowrap">
                          {t.id}
                        </td>
                        <td className="py-3 pr-3 min-w-[220px]">
                          <div className="font-semibold">{t.name}</div>
                          <div className="text-slate-500 dark:text-slate-400">
                            {t.scenario} · {t.notes}
                          </div>
                        </td>
                        <td className="py-3 pr-3 font-mono whitespace-nowrap">
                          <span
                            className={
                              isLogbook
                                ? 'text-amber-700 dark:text-amber-300 font-semibold'
                                : 'text-blue-600 dark:text-sky-300 font-semibold'
                            }
                          >
                            {isLogbook ? 'Logbook Record' : 'Software Simulation'}
                          </span>
                        </td>
                        <td className="py-3 pr-3 text-right font-mono tabular-nums">{t.adcInput}</td>
                        <td className="py-3 pr-3 font-mono">{t.initialRelay}</td>
                        <td className="py-3 pr-3 font-mono tabular-nums">{t.holdDurationSec}s</td>
                        <td className="py-3 pr-3 font-mono">{t.expectedOutput}</td>
                        <td className="py-3 pr-3 font-mono font-semibold">{t.actualOutput}</td>
                        <td className="py-3 pr-3 font-mono font-semibold whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 ${
                              isPass
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {isPass ? (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            ) : (
                              <XCircle className="h-3.5 w-3.5" />
                            )}
                            {t.status}
                          </span>
                        </td>
                        <td className="py-3 font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums">
                          {new Date(t.timestamp).toLocaleString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
