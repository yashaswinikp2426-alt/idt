import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Car,
  CloudRain,
  Cpu,
  Footprints,
  Gauge,
  Moon,
  Power,
  Radio,
  RotateCcw,
  Sliders,
  Sun,
  Sunset,
  Terminal,
  Usb,
  Zap,
} from 'lucide-react';
import {
  AMBIENT_SCENARIOS,
  CORRIDOR_POLES,
  LUX_THRESHOLD,
  computeLdrTelemetry,
  getPoleState,
} from '../data/corridorData';

const SCENARIO_ICONS = {
  morning: Sun,
  monsoon: CloudRain,
  dusk: Sunset,
  midnight: Moon,
};

function getSkyGradient(lux) {
  if (lux > 400) {
    return 'from-sky-900/65 via-sky-950/45 to-[#0b1324]';
  }
  if (lux > 40) {
    return 'from-amber-950/35 via-slate-900/75 to-[#080e1d]';
  }
  if (lux >= 20) {
    return 'from-indigo-950/55 via-[#091124] to-[#060b16]';
  }
  return 'from-[#03050c] via-[#060a17] to-[#080d1b]';
}

export default function LiveCorridorOperations({
  lux,
  onChangeLux,
  motionExpires,
  manualOverrides,
  onSetManualOverride,
  onResetAllOverrides,
  onTriggerPolePir,
  onSimulateTraffic,
  activeTraffic,
  faultedPoleIds,
  onTogglePoleFault,
  telemetryLogs,
  now,
}) {
  const [selectedPoleId, setSelectedPoleId] = useState('KRP-01');
  const [usbStatus, setUsbStatus] = useState('SIMULATED'); // SIMULATED | CONNECTED | UNSUPPORTED
  const [usbError, setUsbError] = useState('');

  const ldrTelemetry = useMemo(() => computeLdrTelemetry(lux), [lux]);

  const handleConnectArduinoUsb = async () => {
    setUsbError('');
    if (typeof navigator === 'undefined' || !('serial' in navigator)) {
      setUsbStatus('UNSUPPORTED');
      setUsbError('Web Serial requires Chrome or Edge on localhost/HTTPS.');
      return;
    }
    try {
      const port = await navigator.serial.requestPort();
      await port.open({ baudRate: 9600 });
      setUsbStatus('CONNECTED');
      const decoder = new TextDecoderStream();
      port.readable.pipeTo(decoder.writable);
      const reader = decoder.readable.getReader();
      let buffer = '';
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += value;
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const line of lines) {
          const match = line.match(/\d+/);
          if (match) {
            const raw = Number(match[0]);
            // Accept either Lux (0-1000) or raw Arduino ADC (0-1023)
            const mappedLux = raw > 1000 ? 1000 : raw;
            onChangeLux(mappedLux);
          }
        }
      }
    } catch (err) {
      if (err?.name !== 'NotFoundError') {
        setUsbError('USB connection closed or busy.');
      }
    }
  };

  const poleStates = useMemo(() => {
    return CORRIDOR_POLES.map((pole) => {
      const hasFault = faultedPoleIds.has(pole.id);
      const state = getPoleState({
        pole,
        lux,
        motionExpiresAt: motionExpires[pole.id] || 0,
        manualOverride: manualOverrides[pole.id] || 'AUTO',
        hasFault,
        now,
      });
      return { pole, hasFault, ...state };
    });
  }, [lux, motionExpires, manualOverrides, faultedPoleIds, now]);

  const selectedData =
    poleStates.find((item) => item.pole.id === selectedPoleId) || poleStates[0];

  const totalLiveWatts = poleStates.reduce((acc, item) => acc + item.wattDraw, 0);
  const baselineWatts = CORRIDOR_POLES.reduce((acc, p) => acc + p.wattage, 0);
  const liveSavingsPct = Math.round(((baselineWatts - totalLiveWatts) / baselineWatts) * 100);

  return (
    <div className="space-y-6">
      {/* Top Status Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-mono uppercase tracking-wider text-emerald-300">
            <Radio className="h-3.5 w-3.5 animate-pulse" />
            Live Hardware Twin • KRP-01 to KRP-06
          </div>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Live Corridor Operations &amp; Telemetry
          </h1>
        </div>

        {/* Live Corridor Power Summary Pills */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleConnectArduinoUsb}
            className={`rounded-xl px-3.5 py-2.5 border flex items-center gap-2 text-xs font-mono font-semibold transition-all ${
              usbStatus === 'CONNECTED'
                ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                : 'border-slate-700 bg-slate-900/80 hover:border-amber-400/60 text-slate-200'
            }`}
          >
            <Usb className="h-4 w-4 text-amber-400" />
            <span>{usbStatus === 'CONNECTED' ? 'Arduino USB Live' : 'Connect Arduino (USB)'}</span>
          </button>

          <div className="glass-card rounded-xl px-4 py-2.5 flex items-center gap-3">
            <Zap className="h-4 w-4 text-amber-400" />
            <div>
              <div className="text-[10px] font-mono uppercase text-slate-400">Corridor Draw</div>
              <div className="font-mono text-sm font-bold text-white">
                {totalLiveWatts}W <span className="text-slate-500">/ {baselineWatts}W</span>
              </div>
            </div>
          </div>

          <div className="glass-card-emerald rounded-xl px-4 py-2.5 flex items-center gap-3">
            <Activity className="h-4 w-4 text-emerald-400" />
            <div>
              <div className="text-[10px] font-mono uppercase text-emerald-300">Instant Savings</div>
              <div className="font-mono text-sm font-bold text-white">{liveSavingsPct}% Saved</div>
            </div>
          </div>

          <div
            className={`rounded-xl px-4 py-2.5 border flex items-center gap-2.5 ${
              ldrTelemetry.isDark
                ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                : 'border-sky-500/40 bg-sky-500/10 text-sky-200'
            }`}
          >
            {ldrTelemetry.isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            <div>
              <div className="text-[10px] font-mono uppercase opacity-80">LDR State (&le;40 Lux)</div>
              <div className="font-mono text-xs font-bold">
                {ldrTelemetry.isDark ? 'DARKNESS ARMED' : 'DAYLIGHT LOCKOUT'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Plain-English System Explanation Banner */}
      <div
        className={`rounded-2xl border px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm ${
          ldrTelemetry.isDark
            ? 'border-amber-500/35 bg-amber-500/10 text-amber-100'
            : 'border-sky-500/35 bg-sky-500/10 text-sky-100'
        }`}
      >
        <div>
          <span className="font-mono font-bold uppercase mr-2">
            {ldrTelemetry.isDark ? 'Night / Dark Mode:' : 'Daylight Mode:'}
          </span>
          {ldrTelemetry.isDark
            ? `Ambient light is ${lux} Lux (ADC ${ldrTelemetry.adc}). Darkness is detected, so street lights stay ON at 30% Eco-Dim and boost to 100% when motion is sensed.`
            : `Ambient light is ${lux} Lux (ADC ${ldrTelemetry.adc}). Sunlight is bright (>40 Lux), so all street lights stay OFF to prevent daytime energy waste.`}
        </div>
        {usbError && (
          <span className="text-[11px] font-mono text-rose-300 shrink-0">{usbError}</span>
        )}
      </div>

      {/* INTERACTIVE 6-POLE HIGHWAY VISUALIZER */}
      <div className="glass-card rounded-3xl p-4 sm:p-6 relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
            <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
            <span>K.R. PURAM BRIDGE &rarr; VIRGONAGAR (NH-75)</span>
            <span className="hidden sm:inline text-slate-500">| Click any pole to inspect or toggle</span>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-mono">
            <span className="flex items-center gap-1.5 text-slate-400">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-600" /> 0% OFF
            </span>
            <span className="flex items-center gap-1.5 text-amber-400">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500/70" /> 30% Eco-Dim
            </span>
            <span className="flex items-center gap-1.5 text-yellow-300">
              <span className="h-2.5 w-2.5 rounded-full bg-yellow-300 shadow-[0_0_8px_#fde047]" /> 100% Boost
            </span>
            <span className="flex items-center gap-1.5 text-rose-400">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> Fault
            </span>
          </div>
        </div>

        {/* Highway Scene */}
        <div
          className={`relative w-full rounded-2xl border border-slate-800/90 bg-gradient-to-b ${getSkyGradient(
            lux
          )} transition-colors duration-700 overflow-hidden pt-12 pb-0`}
        >
          {/* Ambient Sun / Moon celestial indicator */}
          <div className="pointer-events-none absolute top-4 right-6 flex items-center gap-2 opacity-80">
            {lux > LUX_THRESHOLD ? (
              <div className="flex items-center gap-2 rounded-full bg-amber-400/15 border border-amber-300/30 px-3 py-1 text-[11px] font-mono text-amber-200">
                <Sun className="h-4 w-4 text-amber-300" />
                <span>{lux} Lux Daylight</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-full bg-indigo-500/15 border border-indigo-400/30 px-3 py-1 text-[11px] font-mono text-indigo-200">
                <Moon className="h-3.5 w-3.5 text-indigo-300" />
                <span>{lux} Lux Night</span>
              </div>
            )}
          </div>

          {/* 6 Street Poles Grid */}
          <div className="relative z-10 grid grid-cols-3 sm:grid-cols-6 gap-y-10 sm:gap-y-0 px-2 sm:px-6 items-end min-h-[270px] sm:min-h-[310px] pb-16">
            {poleStates.map(({ pole, dutyCycle, pirHigh, remainingHoldSec, mode, hasFault }) => {
              const isSelected = pole.id === selectedPoleId;
              const isFull = dutyCycle === 100;
              const isDim = dutyCycle === 30;
              const isOverride = (manualOverrides[pole.id] || 'AUTO') !== 'AUTO';

              return (
                <button
                  key={pole.id}
                  type="button"
                  onClick={() => setSelectedPoleId(pole.id)}
                  className={`group relative flex flex-col items-center justify-end h-full pt-8 pb-2 rounded-xl transition-all focus:outline-none ${
                    isSelected ? 'bg-white/[0.03] ring-1 ring-amber-400/50' : 'hover:bg-white/[0.02]'
                  }`}
                >
                  {/* 5-Second Anti-Flicker Hold Countdown Timer above Active Pole */}
                  <div className="h-10 flex flex-col items-center justify-end mb-1.5">
                    {hasFault ? (
                      <div className="flex items-center gap-1 rounded-md bg-rose-500/20 border border-rose-500/60 px-2 py-0.5 text-[10px] font-mono font-bold text-rose-300 animate-pulse">
                        <AlertTriangle className="h-3 w-3" />
                        FAULT
                      </div>
                    ) : remainingHoldSec > 0 ? (
                      <div className="flex flex-col items-center">
                        <div className="rounded-md bg-amber-400/20 border border-amber-300/60 px-2 py-0.5 text-[10px] font-mono font-bold text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.45)]">
                          HOLD {remainingHoldSec.toFixed(1)}s
                        </div>
                        <div className="mt-1 h-1 w-14 rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-amber-400 to-yellow-200 transition-all duration-100"
                            style={{ width: `${Math.min(100, (remainingHoldSec / 5) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ) : (
                      <div
                        className={`rounded-md px-2 py-0.5 text-[10px] font-mono border ${
                          isFull
                            ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                            : isDim
                            ? 'bg-amber-500/10 border-amber-500/30 text-amber-300/90'
                            : 'bg-slate-900/80 border-slate-700/70 text-slate-400'
                        }`}
                      >
                        {dutyCycle}% {isOverride ? 'MAN' : isDim ? 'ECO' : isFull ? 'ON' : 'OFF'}
                      </div>
                    )}
                  </div>

                  {/* Pole Head + Light Cone + Mast */}
                  <div className="relative flex flex-col items-center">
                    {/* Cantilevered Luminaire */}
                    <div className="relative flex items-center justify-center">
                      {/* Anti-glare LDR hood cap */}
                      <div className="absolute -top-1.5 h-1.5 w-7 rounded-t-full bg-slate-800 border border-slate-600" />
                      {/* LED Lamp Fixture */}
                      <div
                        className={`h-2.5 w-9 rounded-full transition-all duration-200 border ${
                          hasFault
                            ? 'bg-rose-950 border-rose-500 shadow-[0_0_14px_rgba(244,63,94,0.8)]'
                            : isFull
                            ? 'bg-yellow-200 border-yellow-100 shadow-[0_0_28px_8px_rgba(253,224,71,0.9)]'
                            : isDim
                            ? 'bg-amber-400/80 border-amber-300/50 shadow-[0_0_14px_3px_rgba(245,158,11,0.45)]'
                            : 'bg-slate-700 border-slate-600'
                        }`}
                      />
                    </div>

                    {/* Volumetric CSS Light Cone */}
                    {!hasFault && dutyCycle > 0 && (
                      <div
                        className={`pointer-events-none absolute top-2.5 w-28 sm:w-36 h-36 sm:h-40 ${
                          isFull ? 'light-cone-full opacity-95' : 'light-cone-dim opacity-75'
                        }`}
                      />
                    )}

                    {/* Ground Light Pool */}
                    {!hasFault && dutyCycle > 0 && (
                      <div
                        className={`pointer-events-none absolute -bottom-7 w-28 sm:w-36 h-8 rounded-full ${
                          isFull ? 'ground-pool-full' : 'ground-pool-dim'
                        }`}
                      />
                    )}

                    {/* Steel Pole Shaft */}
                    <div
                      className={`w-1.5 h-28 sm:h-32 rounded-t transition-colors ${
                        isSelected
                          ? 'bg-gradient-to-b from-amber-300 to-slate-600'
                          : 'bg-gradient-to-b from-slate-400 to-slate-700'
                      }`}
                    />

                    {/* HC-SR501 PIR Sensor Node */}
                    <div
                      className={`absolute top-12 -right-2 h-3 w-3 rounded-full border transition-all ${
                        hasFault
                          ? 'bg-rose-500 border-rose-200 animate-ping'
                          : pirHigh
                          ? 'bg-emerald-400 border-white shadow-[0_0_12px_#10b981] scale-125'
                          : 'bg-slate-800 border-slate-500'
                      }`}
                      title={`PIR D2: ${pirHigh ? 'HIGH' : 'LOW'}`}
                    />

                    {/* Pole Base & ID Pill */}
                    <div className="mt-1 flex flex-col items-center">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold transition-colors ${
                          isSelected
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-slate-900/90 text-slate-200 border border-slate-700/80'
                        }`}
                      >
                        {pole.id}
                      </span>
                      <span className="mt-0.5 text-[9px] font-mono text-slate-500">{pole.km}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Dark Asphalt Road + Animated Traffic */}
          <div className="relative h-16 bg-[#090d16] border-t border-slate-700/80 flex items-center overflow-hidden">
            {/* Road shoulder glow */}
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-500/35 to-transparent" />
            {/* Center dashed lane line */}
            <div className="w-full h-[3px] animate-highway-dash opacity-80" />

            {/* Animated Car or Pedestrian */}
            {activeTraffic && (
              <div
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 z-20 flex items-center pointer-events-none"
                style={{ left: `${activeTraffic.progress * 100}%` }}
              >
                {activeTraffic.type === 'car' ? (
                  <div className="relative flex items-center">
                    <div className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-slate-800 via-slate-300 to-amber-200 px-2.5 py-1.5 shadow-[0_0_24px_rgba(251,191,36,0.85)] border border-white/50">
                      <Car className="h-4 w-4 text-slate-950" />
                      <span className="text-[9px] font-mono font-bold text-slate-950">CAR</span>
                    </div>
                    {/* Headlight cone */}
                    <div className="h-6 w-14 -ml-1 bg-gradient-to-r from-amber-300/75 via-amber-200/25 to-transparent blur-[2px] rounded-r-full" />
                  </div>
                ) : (
                  <div className="flex items-center gap-1 rounded-full bg-emerald-400 px-2.5 py-1 shadow-[0_0_20px_rgba(16,185,129,0.85)] border border-white/60">
                    <Footprints className="h-3.5 w-3.5 text-slate-950" />
                    <span className="text-[9px] font-mono font-bold text-slate-950">WALKER</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Selected Pole Inspector & Manual Toggle Bar */}
        <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/80 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="h-11 px-3 shrink-0 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center font-mono text-xs font-bold whitespace-nowrap text-amber-300">
              {selectedData.pole.id}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm sm:text-base font-semibold text-white">
                  {selectedData.pole.name}
                </h3>
                <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-slate-300">
                  {selectedData.pole.arduinoNode}
                </span>
                <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-amber-300">
                  {selectedData.wattDraw}W / {selectedData.pole.wattage}W
                </span>
              </div>
              <p className="mt-0.5 text-xs font-mono text-slate-400">
                Mode: <span className="text-slate-200">{selectedData.mode}</span> • Override:{' '}
                <span className="text-amber-300">
                  {manualOverrides[selectedData.pole.id] || 'AUTO'}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: 'AUTO', label: 'Auto (LDR+PIR)' },
              { key: 'FORCE_100', label: 'Force 100%' },
              { key: 'FORCE_30', label: 'Force 30%' },
              { key: 'FORCE_OFF', label: 'Force OFF' },
            ].map((btn) => {
              const current = manualOverrides[selectedData.pole.id] || 'AUTO';
              const active = current === btn.key;
              return (
                <button
                  key={btn.key}
                  type="button"
                  onClick={() => onSetManualOverride(selectedData.pole.id, btn.key)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-mono border transition-all ${
                    active
                      ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                      : 'border-slate-800 bg-slate-900/80 text-slate-400 hover:text-white hover:border-slate-700'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => onTriggerPolePir(selectedData.pole.id)}
              className="rounded-xl px-3 py-1.5 text-xs font-mono border border-emerald-500/40 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 transition-all"
            >
              Trigger PIR (5s)
            </button>

            <button
              type="button"
              onClick={() => onTogglePoleFault(selectedData.pole.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-mono border transition-all flex items-center gap-1 ${
                selectedData.hasFault
                  ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                  : 'border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300'
              }`}
            >
              <Power className="h-3 w-3" />
              {selectedData.hasFault ? 'Clear Fault' : 'Inject Fault'}
            </button>
          </div>
        </div>
      </div>

      {/* ENVIRONMENTAL & TRAFFIC CONTROL DECK */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Ambient Sunlight Slider + Instant Scenarios */}
        <div className="lg:col-span-7 glass-card rounded-3xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <span className="text-xs font-mono uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <Sliders className="h-3.5 w-3.5" />
                Environmental Lux Control
              </span>
              <h2 className="mt-1 font-display text-lg font-bold text-white">
                Ambient Sunlight Sensor (Pin A0)
              </h2>
            </div>
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-1.5 font-mono text-base font-bold text-amber-300">
              {lux} Lux
            </div>
          </div>

          {/* Slider */}
          <div className="mt-3">
            <input
              type="range"
              min={0}
              max={1000}
              step={1}
              value={lux}
              onChange={(e) => onChangeLux(Number(e.target.value))}
              aria-label="Ambient Sunlight in Lux"
              className="w-full lumina-slider"
            />
            <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>0 Lux (Pitch Dark)</span>
              <span className="text-amber-300 font-semibold">40 Lux Cutoff Threshold</span>
              <span>1000 Lux (Bright Sun)</span>
            </div>
          </div>

          {/* 4 Instant Scenario Buttons */}
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {AMBIENT_SCENARIOS.map((sc) => {
              const Icon = SCENARIO_ICONS[sc.id];
              const active = lux === sc.lux;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => onChangeLux(sc.lux)}
                  className={`flex items-start gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                    active
                      ? 'border-amber-400/70 bg-amber-500/15 shadow-[0_0_20px_rgba(245,158,11,0.18)]'
                      : 'border-slate-800 bg-slate-950/65 hover:border-slate-700 hover:bg-slate-900/75'
                  }`}
                >
                  <div
                    className={`h-9 w-9 shrink-0 rounded-xl flex items-center justify-center border ${
                      active
                        ? 'bg-amber-400/20 border-amber-400/50 text-amber-300'
                        : 'bg-slate-900 border-slate-700 text-slate-400'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm font-semibold text-white">{sc.label}</div>
                    <div className="mt-0.5 text-[11px] text-slate-400">{sc.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Traffic Simulation Deck */}
        <div className="lg:col-span-5 glass-card rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <Gauge className="h-3.5 w-3.5" />
              Traffic &amp; Motion Triggers
            </span>
            <h2 className="mt-1 font-display text-lg font-bold text-white">
              HC-SR501 PIR Corridor Simulation
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-400 leading-relaxed">
              Launch a live vehicle or pedestrian pass across KRP-01 through KRP-06 to watch sequential <span className="font-mono text-emerald-300">0.2s</span> PIR triggers and the <span className="font-mono text-amber-300">5.0s</span> anti-flicker hold timer in action.
            </p>

            <div className="mt-5 space-y-3">
              <button
                type="button"
                disabled={Boolean(activeTraffic)}
                onClick={() => onSimulateTraffic('car')}
                className="w-full flex items-center justify-between rounded-2xl border border-amber-500/40 bg-gradient-to-r from-amber-500/20 to-amber-500/5 hover:from-amber-500/30 hover:to-amber-500/15 disabled:opacity-50 disabled:cursor-not-allowed px-5 py-4 transition-all group"
              >
                <div className="flex items-center gap-3.5 text-left">
                  <div className="h-11 w-11 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center">
                    <Car className="h-5 w-5 text-amber-300" />
                  </div>
                  <div>
                    <div className="text-sm sm:text-base font-bold text-white">
                      Simulate Car Pass
                    </div>
                    <div className="text-xs font-mono text-slate-400">
                      60 km/h arterial sweep • Sequential PIR wave
                    </div>
                  </div>
                </div>
                <span className="rounded-lg bg-amber-400/20 px-2.5 py-1 text-xs font-mono font-semibold text-amber-300">
                  {activeTraffic?.type === 'car' ? 'ACTIVE...' : 'RUN'}
                </span>
              </button>

              <button
                type="button"
                disabled={Boolean(activeTraffic)}
                onClick={() => onSimulateTraffic('pedestrian')}
                className="w-full flex items-center justify-between rounded-2xl border border-emerald-500/40 bg-gradient-to-r from-emerald-500/20 to-emerald-500/5 hover:from-emerald-500/30 hover:to-emerald-500/15 disabled:opacity-50 disabled:cursor-not-allowed px-5 py-4 transition-all group"
              >
                <div className="flex items-center gap-3.5 text-left">
                  <div className="h-11 w-11 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center">
                    <Footprints className="h-5 w-5 text-emerald-300" />
                  </div>
                  <div>
                    <div className="text-sm sm:text-base font-bold text-white">
                      Simulate Pedestrian
                    </div>
                    <div className="text-xs font-mono text-slate-400">
                      Slow walkway traversal • Continuous 5s latch
                    </div>
                  </div>
                </div>
                <span className="rounded-lg bg-emerald-400/20 px-2.5 py-1 text-xs font-mono font-semibold text-emerald-300">
                  {activeTraffic?.type === 'pedestrian' ? 'ACTIVE...' : 'RUN'}
                </span>
              </button>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-800/80 flex items-center justify-between gap-2">
            <span className="text-xs font-mono text-slate-400">
              {lux > LUX_THRESHOLD
                ? 'Note: Daylight >40 Lux holds lamps OFF even on PIR'
                : 'Night mode active: PIR surges poles 30% -> 100%'}
            </span>
            <button
              type="button"
              onClick={onResetAllOverrides}
              className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 px-2.5 py-1.5 text-[11px] font-mono text-slate-300"
            >
              <RotateCcw className="h-3 w-3" />
              Reset Auto
            </button>
          </div>
        </div>
      </div>

      {/* LIVE ARDUINO UNO HARDWARE TELEMETRY CONSOLE */}
      <div className="glass-card rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
              <Cpu className="h-5 w-5 text-amber-400" />
            </div>
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-white">
                Live Arduino Uno Hardware Telemetry Console
              </h2>
              <p className="text-xs font-mono text-slate-400">
                Inspecting Node: <span className="text-amber-300">{selectedData.pole.arduinoNode}</span> ({selectedData.pole.id})
              </p>
            </div>
          </div>

          {/* Quick Pole Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {CORRIDOR_POLES.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPoleId(p.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-mono border transition-all ${
                  selectedPoleId === p.id
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200 font-bold'
                    : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:text-white'
                }`}
              >
                {p.id}
              </button>
            ))}
          </div>
        </div>

        {/* 3 Real-Time Pin Readout Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Analog Pin A0 */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/85 p-4">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-amber-400 font-semibold">ANALOG PIN A0</span>
              <span className="text-slate-400">LDR SENSOR</span>
            </div>
            <div className="mt-2.5 flex items-baseline justify-between">
              <span className="font-mono text-2xl font-bold text-white">
                {lux} <span className="text-sm font-normal text-slate-400">Lux</span>
              </span>
              <span className="font-mono text-lg font-semibold text-amber-300">
                {ldrTelemetry.voltage.toFixed(2)}V
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>ADC: {ldrTelemetry.adc} / 1023</span>
              <span className={ldrTelemetry.isDark ? 'text-emerald-400' : 'text-sky-400'}>
                {ldrTelemetry.isDark ? 'NIGHT (<=40 Lux)' : 'DAY (>40 Lux)'}
              </span>
            </div>
            <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-900 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-400 via-amber-400 to-yellow-200 transition-all duration-300"
                style={{ width: `${(ldrTelemetry.voltage / 5) * 100}%` }}
              />
            </div>
          </div>

          {/* Digital Pin D2 */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/85 p-4">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-emerald-400 font-semibold">DIGITAL PIN D2</span>
              <span className="text-slate-400">HC-SR501 PIR</span>
            </div>
            <div className="mt-2.5 flex items-baseline justify-between">
              <span
                className={`font-mono text-2xl font-bold ${
                  selectedData.pirHigh ? 'text-emerald-400' : 'text-slate-400'
                }`}
              >
                {selectedData.pirHigh ? 'HIGH (1)' : 'LOW (0)'}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-mono border ${
                  selectedData.pirHigh
                    ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-300 animate-pulse'
                    : 'border-slate-700 bg-slate-900 text-slate-500'
                }`}
              >
                {selectedData.pirHigh ? 'MOTION DETECTED' : 'IDLE'}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>Latency: 0.2s Interrupt</span>
              <span className="text-amber-300">
                Hold: {selectedData.remainingHoldSec.toFixed(1)}s / 5.0s
              </span>
            </div>
            <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-900 overflow-hidden">
              <div
                className="h-full bg-emerald-400 transition-all duration-100"
                style={{ width: `${(selectedData.remainingHoldSec / 5) * 100}%` }}
              />
            </div>
          </div>

          {/* PWM Pin D3 */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/85 p-4">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-sky-400 font-semibold">PWM PIN D3</span>
              <span className="text-slate-400">RELAY / DIMMER</span>
            </div>
            <div className="mt-2.5 flex items-baseline justify-between">
              <span className="font-mono text-2xl font-bold text-white">
                {selectedData.dutyCycle}%{' '}
                <span className="text-sm font-normal text-slate-400">Duty</span>
              </span>
              <span className="font-mono text-sm font-semibold text-sky-300">
                analogWrite({selectedData.pwmValue})
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>Load: {selectedData.wattDraw}W</span>
              <span className="text-slate-300">
                {selectedData.hasFault
                  ? 'TRIPPED (FAULT)'
                  : selectedData.dutyCycle === 100
                  ? 'FULL BEAM'
                  : selectedData.dutyCycle === 30
                  ? 'ECO-DIM STANDBY'
                  : 'CUTOFF OFF'}
              </span>
            </div>
            <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-900 overflow-hidden">
              <div
                className={`h-full transition-all duration-200 ${
                  selectedData.hasFault
                    ? 'bg-rose-500'
                    : selectedData.dutyCycle === 100
                    ? 'bg-yellow-300'
                    : 'bg-amber-500'
                }`}
                style={{ width: `${selectedData.dutyCycle}%` }}
              />
            </div>
          </div>
        </div>

        {/* Serial Monitor Event Feed */}
        <div className="mt-4 rounded-2xl border border-slate-800/90 bg-[#04070f] p-3.5">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <Terminal className="h-3.5 w-3.5" />
              SERIAL MONITOR @ 9600 BAUD
            </span>
            <span>REAL-TIME FIRMWARE STREAM</span>
          </div>
          <div className="max-h-28 overflow-y-auto space-y-1 font-mono text-[11px]">
            {telemetryLogs.map((log, i) => (
              <div key={log.id} className={i === 0 ? 'text-amber-300' : 'text-slate-400'}>
                <span className="text-slate-600">[{log.time}]</span> {log.message}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
