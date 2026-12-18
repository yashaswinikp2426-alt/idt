import React, { useMemo, useState } from 'react';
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
import {
  Activity,
  ChevronDown,
  ChevronUp,
  Clock,
  Cpu,
  Lightbulb,
  Moon,
  Power,
  Sliders,
  Sun,
  Sunset,
  Zap,
} from 'lucide-react';
import { useLumina } from '../context/LuminaContext';
import { PROJECT_ASSETS, adcToTelemetry } from '../data/projectData';
import LiveCorridorOperations from './LiveCorridorOperations';

export default function HardwareSimulation() {
  const {
    settings,
    protoAdc,
    protoRelayOn,
    protoMode,
    pendingTransition,
    fluctuationActive,
    updateProtoAdc,
    recordTelemetrySample,
    runSuddenFluctuationDemo,
    telemetryHistory,
    relayHistory,
    now,
    corridorLux,
    handleChangeCorridorLux,
    motionExpires,
    manualOverrides,
    handleSetManualOverride,
    handleResetAllOverrides,
    handleTriggerPolePir,
    handleSimulateTraffic,
    activeTraffic,
    faultedPoleIds,
    handleTogglePoleFault,
    serialLogs,
  } = useLumina();

  const [manualAdcInput, setManualAdcInput] = useState(String(protoAdc));
  const [manualError, setManualError] = useState('');
  const [showAdvancedConcept, setShowAdvancedConcept] = useState(false);

  const telemetry = useMemo(() => adcToTelemetry(protoAdc), [protoAdc]);

  const countdownInfo = useMemo(() => {
    if (!pendingTransition) return null;
    const elapsed = Math.max(0, now - pendingTransition.startedAt);
    const pct = Math.min(100, Math.round((elapsed / pendingTransition.durationMs) * 100));
    const remainingSec = Math.max(0, (pendingTransition.durationMs - elapsed) / 1000);
    return {
      pct,
      remainingSec,
      targetOn: pendingTransition.targetRelayOn,
      reason: pendingTransition.reason,
    };
  }, [now, pendingTransition]);

  const recentWaveform = useMemo(() => {
    return telemetryHistory.slice(-14).map((item, idx) => ({
      idx: item.timeLabel || `#${idx + 1}`,
      adc: item.adc,
      relay: item.relayState === 'ON' ? 900 : 100,
    }));
  }, [telemetryHistory]);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    const parsed = Number(manualAdcInput);
    if (Number.isNaN(parsed) || parsed < 0 || parsed > 1023) {
      setManualError('Enter a valid 10-bit ADC value between 0 and 1023.');
      return;
    }
    setManualError('');
    updateProtoAdc(parsed, `Manual scenario test: ADC ${Math.round(parsed)}`);
    recordTelemetrySample(Math.round(parsed), protoRelayOn, protoMode);
  };

  return (
    <div className="space-y-6">
      {/* Prototype Identity Banner */}
      <div className="navy-instrument rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-sky-300">
            PHYSICAL PROTOTYPE TWIN · DEMO / SIMULATION ONLY
          </div>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
            Arduino Uno &rarr; LDR Sensor (A0) &rarr; Relay (D2) &rarr; LED
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Simulates the documented VTU 1BIDTL158 hardware prototype: Day (&gt;{settings.dayThreshold} ADC) Relay OFF, Dusk/Night (&lt;{settings.nightThreshold} ADC) Relay ON, {settings.nightThreshold}–{settings.dayThreshold} hysteresis retention, and {settings.stabilityDelaySec.toFixed(1)}s stability guard.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 font-mono text-xs shrink-0">
          <div className="rounded-xl border border-white/15 bg-[#061026] px-3.5 py-2">
            <div className="text-slate-400">LDR Pin A0</div>
            <div className="text-base font-bold text-sky-300 tabular-nums">
              {telemetry.adc} ADC ({telemetry.voltage.toFixed(2)}V)
            </div>
          </div>
          <div className="rounded-xl border border-white/15 bg-[#061026] px-3.5 py-2">
            <div className="text-slate-400">Relay Pin D2</div>
            <div
              className={`text-base font-bold ${
                protoRelayOn ? 'text-emerald-400' : 'text-sky-300'
              }`}
            >
              {protoRelayOn ? 'ON (LED LIT)' : 'OFF (CUTOFF)'}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Signal Chain Visualizer (Navy Instrument Panel) */}
      <div className="navy-instrument rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-white">
            Interactive Hardware Signal Chain
          </h2>
          <span className="font-mono text-xs text-slate-300">
            Mode: <strong className="text-white">{protoMode}</strong> · Delay:{' '}
            <strong className="text-sky-300 tabular-nums">{settings.stabilityDelaySec.toFixed(1)}s</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-sky-400/25 bg-[#061026] p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-sky-300">
                1. LDR Sensor (A0)
              </span>
              <Sun className="h-4 w-4 text-amber-300" />
            </div>
            <div className="my-4 flex items-center gap-4">
              <div className="h-14 w-14 rounded-xl border border-slate-700 bg-slate-900 flex items-center justify-center relative">
                <div
                  className="h-8 w-8 rounded-full border-2 border-amber-300/70 transition-all"
                  style={{
                    backgroundColor: `rgba(251, 191, 36, ${Math.max(0.1, telemetry.adc / 1023)})`,
                  }}
                />
                <div className="absolute -top-1.5 inset-x-2 h-2 rounded-t bg-slate-700" title="Anti-glare hood" />
              </div>
              <div>
                <div className="font-mono text-2xl font-bold text-white tabular-nums">
                  {telemetry.adc}
                </div>
                <div className="text-xs text-slate-400 tabular-nums">
                  10-bit ADC · {telemetry.voltage.toFixed(2)}V · ~{telemetry.luxEquiv} Lux
                </div>
              </div>
            </div>
            <div className="text-xs text-slate-400">
              Fitted with angled anti-glare hood to block stray vehicle glare.
            </div>
          </div>

          <div className="rounded-2xl border border-blue-400/25 bg-[#061026] p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-blue-300">
                2. Arduino Uno Rev3
              </span>
              <Cpu className="h-4 w-4 text-blue-400" />
            </div>
            <div className="my-3 rounded-xl border border-blue-500/30 bg-[#0A1A38] p-3 font-mono text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-400">analogRead(A0)</span>
                <span className="text-sky-300 font-bold tabular-nums">{telemetry.adc}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Threshold Band</span>
                <span className="text-slate-200 tabular-nums">
                  &lt;{settings.nightThreshold} / &gt;{settings.dayThreshold}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">digitalWrite(D2)</span>
                <span className={protoRelayOn ? 'text-emerald-400 font-bold' : 'text-sky-300 font-bold'}>
                  {protoRelayOn ? 'HIGH (1)' : 'LOW (0)'}
                </span>
              </div>
            </div>
            <div className="text-xs text-slate-400">
              Non-blocking <span className="font-mono text-slate-200">millis()</span> checks {settings.stabilityDelaySec.toFixed(1)}s continuous stability.
            </div>
          </div>

          <div className="rounded-2xl border border-indigo-400/25 bg-[#061026] p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-indigo-300">
                3. 5V Relay (D2)
              </span>
              <Power className={`h-4 w-4 ${protoRelayOn ? 'text-emerald-400' : 'text-slate-500'}`} />
            </div>
            <div className="my-4 flex items-center gap-4">
              <div
                className={`h-14 w-14 rounded-xl border flex items-center justify-center font-mono text-xs font-bold transition-all ${
                  protoRelayOn
                    ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.3)]'
                    : 'border-slate-700 bg-slate-900 text-slate-400'
                }`}
              >
                {protoRelayOn ? 'CLOSED' : 'OPEN'}
              </div>
              <div>
                <div
                  className={`font-display text-2xl font-bold ${
                    protoRelayOn ? 'text-emerald-400' : 'text-slate-300'
                  }`}
                >
                  Relay {protoRelayOn ? 'ON' : 'OFF'}
                </div>
                <div className="text-xs text-slate-400">
                  {protoRelayOn ? 'NO-COM Contact Energized' : 'NO-COM Contact Isolated'}
                </div>
              </div>
            </div>
            <div className="text-xs text-slate-400">
              Hysteresis retains state between {settings.nightThreshold}–{settings.dayThreshold} ADC.
            </div>
          </div>

          <div className="rounded-2xl border border-amber-400/25 bg-[#061026] p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-amber-300">
                4. Streetlight LED
              </span>
              <Lightbulb className={`h-4 w-4 ${protoRelayOn ? 'text-amber-300' : 'text-slate-500'}`} />
            </div>
            <div className="my-4 flex items-center gap-4">
              <div
                className={`h-14 w-14 rounded-full border flex items-center justify-center transition-all duration-300 ${
                  protoRelayOn
                    ? 'bg-amber-300 border-amber-100 shadow-[0_0_32px_8px_rgba(251,191,36,0.65)] text-amber-950'
                    : 'bg-slate-800 border-slate-700 text-slate-500'
                }`}
              >
                <Zap className="h-6 w-6" />
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-white">
                  LED {protoRelayOn ? 'ON' : 'OFF'}
                </div>
                <div className="text-xs text-slate-400">
                  {protoRelayOn ? 'Illuminated (Dusk/Night)' : 'Zero Power Draw (Day)'}
                </div>
              </div>
            </div>
            <div className="text-xs text-slate-400">
              Scale luminaire mounted on cardboard pole above base box.
            </div>
          </div>
        </div>

        {/* 3-Second Transition Delay Progress Banner */}
        <div
          className={`rounded-xl border p-4 transition-colors ${
            countdownInfo
              ? 'border-amber-400/60 bg-amber-500/15'
              : 'border-white/10 bg-[#061026]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <span className="flex items-center gap-2 font-semibold text-white">
              <Clock className="h-4 w-4 text-amber-300" />
              {countdownInfo
                ? `3-Second Stability Delay Active -> Switching Relay ${countdownInfo.targetOn ? 'ON' : 'OFF'} in ${countdownInfo.remainingSec.toFixed(1)}s`
                : `Stability Delay Status: Idle (Relay steady at ${protoRelayOn ? 'ON' : 'OFF'})`}
            </span>
            <span className="text-slate-300 tabular-nums">
              {countdownInfo ? `${countdownInfo.pct}%` : 'Ready'}
            </span>
          </div>
          <div className="mt-2.5 h-2 w-full rounded-full bg-slate-900 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-sky-400 to-amber-400 transition-all duration-100"
              style={{ width: `${countdownInfo ? countdownInfo.pct : 0}%` }}
            />
          </div>
          {countdownInfo && (
            <p className="mt-2 text-xs text-amber-200">{countdownInfo.reason}</p>
          )}
        </div>
      </div>

      {/* Simulation Controls + Waveform & Prototype Reference */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 surface-card rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-mono text-blue-600 dark:text-sky-300 flex items-center gap-1.5">
                <Sliders className="h-3.5 w-3.5" />
                <span>INTERACTIVE CONTROLS</span>
              </div>
              <h2 className="mt-1 font-display text-lg font-bold">
                Brightness &amp; Scenario Simulator
              </h2>
            </div>
            <span className="font-mono text-sm font-bold text-blue-600 dark:text-sky-300 tabular-nums">
              {protoAdc} ADC
            </span>
          </div>

          <div>
            <input
              type="range"
              min={0}
              max={1023}
              step={1}
              value={protoAdc}
              onChange={(e) => {
                const val = Number(e.target.value);
                setManualAdcInput(String(val));
                updateProtoAdc(val);
              }}
              aria-label="Simulated LDR Brightness ADC"
              className="w-full lumina-slider"
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[10px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              <span>0 (Dark)</span>
              <span className="text-emerald-600 dark:text-emerald-300 font-semibold">
                &lt;{settings.nightThreshold} ON
              </span>
              <span className="hidden sm:inline">
                {settings.nightThreshold}–{settings.dayThreshold} Retain
              </span>
              <span className="text-blue-600 dark:text-sky-300 font-semibold">
                &gt;{settings.dayThreshold} OFF
              </span>
              <span>1023 (Sun)</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setManualAdcInput('890');
                updateProtoAdc(890, 'Daylight Simulation preset (ADC 890)');
              }}
              className="surface-subcard rounded-xl hover:border-blue-500 p-3 text-left transition-colors"
            >
              <Sun className="h-4 w-4 text-amber-500" />
              <div className="mt-1.5 text-xs font-semibold">Daylight Sim</div>
              <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">890 ADC</div>
            </button>

            <button
              type="button"
              onClick={() => {
                setManualAdcInput('310');
                updateProtoAdc(310, 'Dusk Simulation preset (ADC 310)');
              }}
              className="surface-subcard rounded-xl hover:border-amber-500 p-3 text-left transition-colors"
            >
              <Sunset className="h-4 w-4 text-amber-500" />
              <div className="mt-1.5 text-xs font-semibold">Dusk Sim</div>
              <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">310 ADC</div>
            </button>

            <button
              type="button"
              onClick={() => {
                setManualAdcInput('115');
                updateProtoAdc(115, 'Night Simulation preset (ADC 115)');
              }}
              className="surface-subcard rounded-xl hover:border-indigo-500 p-3 text-left transition-colors"
            >
              <Moon className="h-4 w-4 text-indigo-500" />
              <div className="mt-1.5 text-xs font-semibold">Night Sim</div>
              <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">115 ADC</div>
            </button>

            <button
              type="button"
              onClick={() => {
                setManualAdcInput('575');
                updateProtoAdc(575, 'Transition / Hysteresis zone preset (ADC 575)');
              }}
              className="surface-subcard rounded-xl hover:border-blue-500 p-3 text-left transition-colors"
            >
              <Activity className="h-4 w-4 text-blue-600" />
              <div className="mt-1.5 text-xs font-semibold">Transition Zone</div>
              <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">575 ADC (Hold)</div>
            </button>

            <button
              type="button"
              disabled={fluctuationActive}
              onClick={runSuddenFluctuationDemo}
              className="col-span-2 rounded-xl border border-amber-300 bg-amber-50 dark:border-amber-500/40 dark:bg-amber-500/10 hover:bg-amber-100 dark:hover:bg-amber-500/20 disabled:opacity-50 p-3 text-left transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-amber-900 dark:text-amber-200">
                  {fluctuationActive ? 'Injecting 1.4s Spike...' : 'Sudden Light Fluctuation Test'}
                </span>
                <Zap className="h-4 w-4 text-amber-600 dark:text-amber-300" />
              </div>
              <div className="mt-0.5 text-[11px] text-amber-800/80 dark:text-slate-300">
                Simulates brief headlight/cloud spike (&lt;3s) to prove anti-flicker protection
              </div>
            </button>
          </div>

          <form onSubmit={handleManualSubmit} className="pt-3 border-t border-slate-200 dark:border-slate-800/80 space-y-2">
            <label htmlFor="manual-adc" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Manual Scenario Testing (Enter ADC 0–1023)
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="manual-adc"
                type="number"
                min={0}
                max={1023}
                value={manualAdcInput}
                onChange={(e) => setManualAdcInput(e.target.value)}
                className="min-h-[44px] flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm font-mono focus:border-blue-500 focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-[44px] rounded-xl bg-[#1D63ED] hover:bg-blue-500 text-white font-semibold px-4 py-2 text-xs whitespace-nowrap"
              >
                Apply Scenario
              </button>
            </div>
            {manualError && <p className="text-xs text-rose-600 dark:text-rose-400">{manualError}</p>}
          </form>
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div className="navy-instrument rounded-2xl p-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-lg font-bold text-white">
                ADC vs Relay Transition History
              </h2>
              <span className="text-xs font-mono text-slate-300">
                {relayHistory.length} Switches Logged
              </span>
            </div>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={recentWaveform} margin={{ top: 5, right: 10, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
                  <XAxis dataKey="idx" stroke="#94a3b8" fontSize={11} />
                  <YAxis domain={[0, 1023]} stroke="#94a3b8" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#07122b',
                      borderColor: 'rgba(56,189,248,0.35)',
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: '#fff',
                    }}
                  />
                  <ReferenceLine y={settings.dayThreshold} stroke="#f59e0b" strokeDasharray="4 4" />
                  <ReferenceLine y={settings.nightThreshold} stroke="#10b981" strokeDasharray="4 4" />
                  <Line type="monotone" dataKey="adc" name="LDR ADC" stroke="#38bdf8" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="stepAfter" dataKey="relay" name="Relay Level" stroke="#f59e0b" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="surface-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <div className="sm:col-span-5 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 h-32">
              <img
                src={PROJECT_ASSETS.prototypeRig}
                alt="Arduino Uno, LDR with anti-glare hood, 5V relay, and cardboard pole prototype"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="sm:col-span-7 space-y-1.5">
              <div className="text-xs font-mono text-blue-600 dark:text-sky-300">
                BENCH PROTOTYPE REFERENCE
              </div>
              <h3 className="font-display text-base font-bold">
                Single-Pole Cardboard &amp; Base-Box Rig
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Physical model integrates the Arduino Uno and 5V relay inside a protective base box with an angled anti-glare LDR hood.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* SEPARATE ADVANCED / FUTURE CONCEPT SECTION */}
      <div className="surface-card rounded-2xl border-violet-300 dark:border-violet-500/35 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs font-mono font-semibold text-violet-700 dark:text-violet-300">
              ADVANCED / FUTURE CONCEPT · NOT PART OF PHYSICAL PROTOTYPE
            </div>
            <h2 className="mt-1 font-display text-xl font-bold">
              Multi-Pole PIR Motion Dimming &amp; Corridor Concept (KRP-01 to KRP-06)
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              This optional future-expansion module models HC-SR501 PIR motion sensors and 30%/100% PWM dimming across six poles. It is separate from the physical Arduino + LDR + Relay prototype.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAdvancedConcept((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-xl border border-violet-300 bg-violet-50 hover:bg-violet-100 dark:border-violet-400/40 dark:bg-violet-500/15 dark:hover:bg-violet-500/25 px-4 py-2.5 text-xs font-semibold text-violet-800 dark:text-violet-200 whitespace-nowrap shrink-0"
          >
            <span>{showAdvancedConcept ? 'Hide Future Concept' : 'Expand Future Concept'}</span>
            {showAdvancedConcept ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>

        {showAdvancedConcept && (
          <div className="pt-4 border-t border-slate-200 dark:border-violet-500/20">
            <LiveCorridorOperations
              lux={corridorLux}
              onChangeLux={handleChangeCorridorLux}
              motionExpires={motionExpires}
              manualOverrides={manualOverrides}
              onSetManualOverride={handleSetManualOverride}
              onResetAllOverrides={handleResetAllOverrides}
              onTriggerPolePir={handleTriggerPolePir}
              onSimulateTraffic={handleSimulateTraffic}
              activeTraffic={activeTraffic}
              faultedPoleIds={faultedPoleIds}
              onTogglePoleFault={handleTogglePoleFault}
              telemetryLogs={serialLogs}
              now={now}
            />
          </div>
        )}
      </div>
    </div>
  );
}
