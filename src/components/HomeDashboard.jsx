import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Cpu,
  Info,
  Leaf,
  Lightbulb,
  Moon,
  Sun,
  TrendingUp,
  Zap,
} from 'lucide-react';

const TIMEFRAME_DATA = {
  '1h': [
    { t: '21:00', v: 710 },
    { t: '21:05', v: 690 },
    { t: '21:10', v: 675 },
    { t: '21:15', v: 695 },
    { t: '21:20', v: 580 },
    { t: '21:25', v: 560 },
    { t: '21:30', v: 575 },
    { t: '21:35', v: 615 },
    { t: '21:40', v: 760 },
    { t: '21:45', v: 742 },
  ],
  '6h': [
    { t: '16:00', v: 920 },
    { t: '17:00', v: 840 },
    { t: '18:00', v: 610 },
    { t: '19:00', v: 360 },
    { t: '20:00', v: 240 },
    { t: '21:00', v: 742 },
  ],
  '24h': [
    { t: '00:00', v: 120 },
    { t: '04:00', v: 140 },
    { t: '08:00', v: 860 },
    { t: '12:00', v: 980 },
    { t: '16:00', v: 890 },
    { t: '20:00', v: 310 },
  ],
};

export default function HomeDashboard({
  adcValue,
  onChangeAdc,
  onlineCount,
  openFaultCount,
  telemetryLogs,
  onNavigate,
  usbConnected,
}) {
  const [timeframe, setTimeframe] = useState('1h');

  const isDay = adcValue >= 400; // < 400 Dusk/Night ON, > 750 Day OFF (using 400 threshold)
  const relayOn = adcValue < 400;
  const activeLights = relayOn ? onlineCount : 0;
  const inactiveLights = 6 - activeLights;

  const conditionLabel = adcValue >= 750 ? 'Day' : adcValue >= 400 ? 'Cloudy' : 'Night / Dusk';

  // Gauge arc math (240 deg sweep)
  const gaugePct = Math.max(0, Math.min(1, adcValue / 1023));
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const arcLength = circumference * 0.72;
  const dashOffset = arcLength * (1 - gaugePct);

  const chartPoints = useMemo(() => {
    const base = [...TIMEFRAME_DATA[timeframe]];
    base[base.length - 1] = { ...base[base.length - 1], v: adcValue };
    return base;
  }, [timeframe, adcValue]);

  const nowStr = new Date().toLocaleTimeString('en-IN', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  // SVG chart coordinates (width 420, height 150)
  const W = 420;
  const H = 145;
  const padL = 34;
  const padR = 12;
  const padT = 12;
  const padB = 24;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const yForVal = (val) => padT + plotH - (val / 1023) * plotH;
  const xForIdx = (i, len) => padL + (i / Math.max(1, len - 1)) * plotW;

  const polylineStr = chartPoints
    .map((pt, idx) => `${xForIdx(idx, chartPoints.length)},${yForVal(pt.v)}`)
    .join(' ');

  return (
    <div className="space-y-5">
      {/* HERO BANNER */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#07142b] via-[#0d2247] to-[#132b54] text-white p-6 sm:p-8 shadow-md border border-slate-800/40">
        {/* Decorative glowing streetlamps on right */}
        <div className="pointer-events-none absolute right-0 inset-y-0 w-1/2 opacity-45">
          <div className="absolute right-24 top-4 h-36 w-36 rounded-full bg-amber-400/35 blur-3xl" />
          <div className="absolute right-52 top-10 h-28 w-28 rounded-full bg-sky-400/25 blur-3xl" />
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight">
              LUMINA <span className="text-sky-400">GRID OS</span>
            </h1>
            <p className="text-base sm:text-lg font-semibold text-slate-100">
              Automatic Street Light System
            </p>
            <p className="text-sm text-slate-300">
              Smarter Streets. Greener Tomorrow. — Arduino Uno + LDR Sensor Automation
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('design')}
                className="inline-flex items-center gap-2 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-semibold px-5 py-2.5 text-xs sm:text-sm transition-all shadow-lg shadow-blue-600/30"
              >
                <span>Explore Project</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('hardware')}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 hover:bg-white/15 text-white font-medium px-4 py-2.5 text-xs sm:text-sm transition-all"
              >
                <span>Open 6-Pole Simulator</span>
              </button>
            </div>
          </div>

          {/* Floating Energy Saved Today Card */}
          <div className="shrink-0 rounded-2xl border border-white/15 bg-[#09172e]/85 backdrop-blur-md px-5 py-4 flex items-center gap-4 shadow-xl">
            <div className="h-11 w-11 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center">
              <Leaf className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <div className="text-xs text-slate-300">Energy Saved Today</div>
              <div className="font-display text-2xl font-bold text-white">≈ 24.5 kWh</div>
              <div className="text-xs font-mono text-emerald-400">↑ 65% vs Manual</div>
            </div>
          </div>
        </div>
      </div>

      {/* 5 KPI STAT CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <div className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-sm flex items-center gap-3.5">
          <div className="h-11 w-11 shrink-0 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center">
            <Lightbulb className="h-5 w-5 text-sky-600" />
          </div>
          <div>
            <div className="text-xs text-slate-500 font-medium">Total Poles</div>
            <div className="text-[11px] text-slate-400">(Simulation)</div>
            <div className="font-display text-2xl font-bold text-slate-900 leading-tight mt-0.5">
              6
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-sm flex items-center gap-3.5">
          <div className="h-11 w-11 shrink-0 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center">
            <Zap className="h-5 w-5 text-emerald-600" />
          </div>
          <div>
            <div className="text-xs text-slate-500 font-medium">Active Lights</div>
            <div className="text-[11px] text-slate-400">{relayOn ? 'ON Now' : 'Standby'}</div>
            <div className="font-display text-2xl font-bold text-slate-900 leading-tight mt-0.5">
              {activeLights}
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-sm flex items-center gap-3.5">
          <div className="h-11 w-11 shrink-0 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center">
            <Lightbulb className="h-5 w-5 text-slate-500" />
          </div>
          <div>
            <div className="text-xs text-slate-500 font-medium">Inactive Lights</div>
            <div className="text-[11px] text-slate-400">{relayOn ? 'Faulted' : 'Daylight OFF'}</div>
            <div className="font-display text-2xl font-bold text-slate-900 leading-tight mt-0.5">
              {inactiveLights}
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-sm flex items-center gap-3.5">
          <div className="h-11 w-11 shrink-0 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center">
            <Leaf className="h-5 w-5 text-emerald-600" />
          </div>
          <div>
            <div className="text-xs text-slate-500 font-medium">Energy Savings</div>
            <div className="text-[11px] text-slate-400">(Per Day • 100 Poles)</div>
            <div className="font-display text-xl font-bold text-slate-900 leading-tight mt-0.5">
              93.6 kWh
            </div>
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1 rounded-2xl bg-white border border-slate-200/90 p-4 shadow-sm flex items-center gap-3.5">
          <div className="h-11 w-11 shrink-0 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center">
            <TrendingUp className="h-5 w-5 text-indigo-600" />
          </div>
          <div>
            <div className="text-xs text-slate-500 font-medium">Est. Savings</div>
            <div className="text-[11px] text-slate-400">(Yearly • 100 Poles)</div>
            <div className="font-display text-xl font-bold text-slate-900 leading-tight mt-0.5">
              ₹ 2.73 L
            </div>
          </div>
        </div>
      </div>

      {/* MIDDLE ROW: 3 DEEP NAVY TELEMETRY CARDS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Card 1: Live Sensor Readings (Gauge) */}
        <div className="lg:col-span-4 rounded-2xl bg-[#0B1D3A] text-white p-5 shadow-md flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Live Sensor Readings</span>
            </div>
            <span className="rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
              {usbConnected ? 'USB Live' : 'Real-time'}
            </span>
          </div>

          <div className="my-4 flex items-center justify-between gap-4">
            {/* Circular Gauge */}
            <div className="relative h-36 w-36 shrink-0 flex items-center justify-center">
              <svg className="h-full w-full -rotate-[220deg]" viewBox="0 0 140 140">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="rgba(148, 163, 184, 0.2)"
                  strokeWidth="12"
                  strokeDasharray={`${arcLength} ${circumference}`}
                  strokeLinecap="round"
                />
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke={relayOn ? '#f59e0b' : '#38bdf8'}
                  strokeWidth="12"
                  strokeDasharray={`${arcLength} ${circumference}`}
                  strokeDashoffset={dashOffset}
                  strokeLinecap="round"
                  className="transition-all duration-300"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pt-1">
                <span className="font-display text-3xl font-bold text-white">{adcValue}</span>
                <span className="text-[11px] font-mono text-slate-300">LDR ADC</span>
                <span className="text-[10px] font-mono text-slate-400">(0 – 1023)</span>
              </div>
            </div>

            {/* Side Stats */}
            <div className="space-y-3 flex-1 text-xs">
              <div className="flex items-center gap-2.5">
                {isDay ? (
                  <Sun className="h-4 w-4 text-amber-400 shrink-0" />
                ) : (
                  <Moon className="h-4 w-4 text-sky-400 shrink-0" />
                )}
                <div>
                  <div className="text-slate-400">Condition</div>
                  <div className="font-semibold text-white">{conditionLabel}</div>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Cpu className="h-4 w-4 text-sky-400 shrink-0" />
                <div>
                  <div className="text-slate-400">Relay Status</div>
                  <span
                    className={`inline-block mt-0.5 rounded px-2 py-0.5 font-mono text-[11px] font-bold ${
                      relayOn ? 'bg-amber-500 text-slate-950' : 'bg-slate-700 text-slate-200'
                    }`}
                  >
                    {relayOn ? 'ON' : 'OFF'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 text-indigo-300 shrink-0" />
                <div>
                  <div className="text-slate-400">Last Update</div>
                  <div className="font-mono text-white">{nowStr}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Interactive Slider right in the card */}
          <div className="pt-2 border-t border-white/10">
            <div className="flex justify-between text-[11px] font-mono text-slate-300 mb-1">
              <span>Test LDR Sensor (ADC)</span>
              <span>{adcValue} / 1023</span>
            </div>
            <input
              type="range"
              min={0}
              max={1023}
              value={adcValue}
              onChange={(e) => onChangeAdc(Number(e.target.value))}
              className="w-full lumina-slider"
              aria-label="Test LDR Sensor ADC"
            />
          </div>
        </div>

        {/* Card 2: System Performance Chart */}
        <div className="lg:col-span-5 rounded-2xl bg-[#0B1D3A] text-white p-5 shadow-md flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Activity className="h-4 w-4 text-sky-400" />
              <span>System Performance</span>
            </div>
            <div className="flex items-center gap-1 rounded-lg bg-slate-900/80 p-0.5 border border-white/10">
              {['1h', '6h', '24h'].map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setTimeframe(tf)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-mono transition-all ${
                    timeframe === tf
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          <div className="my-3 w-full">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-40 overflow-visible">
              {/* Y-Axis grid lines */}
              {[0, 250, 500, 750, 1023].map((val) => {
                const y = yForVal(val);
                return (
                  <g key={val}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={W - padR}
                      y2={y}
                      stroke="rgba(148,163,184,0.16)"
                      strokeWidth="1"
                    />
                    <text
                      x={padL - 6}
                      y={y + 3}
                      textAnchor="end"
                      fill="#94a3b8"
                      fontSize="9"
                      fontFamily="monospace"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {/* Day Threshold (750) */}
              <line
                x1={padL}
                y1={yForVal(750)}
                x2={W - padR}
                y2={yForVal(750)}
                stroke="#f59e0b"
                strokeWidth="1.5"
                strokeDasharray="5 4"
              />
              {/* Dusk Threshold (400) */}
              <line
                x1={padL}
                y1={yForVal(400)}
                x2={W - padR}
                y2={yForVal(400)}
                stroke="#10b981"
                strokeWidth="1.5"
                strokeDasharray="5 4"
              />

              {/* LDR Value Polyline */}
              <polyline
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2.5"
                points={polylineStr}
              />
              {chartPoints.map((pt, idx) => (
                <g key={`${pt.t}-${idx}`}>
                  <circle
                    cx={xForIdx(idx, chartPoints.length)}
                    cy={yForVal(pt.v)}
                    r="3.5"
                    fill="#38bdf8"
                    stroke="#0B1D3A"
                    strokeWidth="1.5"
                  />
                  {idx % 2 === 0 || idx === chartPoints.length - 1 ? (
                    <text
                      x={xForIdx(idx, chartPoints.length)}
                      y={H - 5}
                      textAnchor="middle"
                      fill="#94a3b8"
                      fontSize="9"
                      fontFamily="monospace"
                    >
                      {pt.t}
                    </text>
                  ) : null}
                </g>
              ))}
            </svg>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] font-mono text-slate-300">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-sky-400" /> LDR Value
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-400" /> Day Threshold (750)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400" /> Dusk Threshold (400)
            </span>
          </div>
        </div>

        {/* Card 3: Streetlight Status */}
        <div className="lg:col-span-3 rounded-2xl bg-[#0B1D3A] text-white p-5 shadow-md flex flex-col justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Lightbulb className="h-4 w-4 text-amber-400" />
            <span>Streetlight Status</span>
          </div>

          <div className="my-4 flex items-center gap-4">
            {/* Visual Mini Streetlamp */}
            <div className="relative h-28 w-16 shrink-0 flex flex-col items-center justify-end">
              <div
                className={`h-3 w-9 rounded-full transition-all duration-300 ${
                  relayOn
                    ? 'bg-amber-200 shadow-[0_0_24px_8px_rgba(251,191,36,0.85)]'
                    : 'bg-slate-600'
                }`}
              />
              {relayOn && (
                <div className="pointer-events-none absolute top-4 w-16 h-20 light-cone-full opacity-85" />
              )}
              <div className="w-1.5 h-20 bg-slate-500 rounded-t" />
              <div className="w-8 h-1.5 bg-slate-600 rounded" />
            </div>

            <div className="flex-1 space-y-3">
              <div
                className={`rounded-xl px-3 py-2.5 flex items-center gap-2 border ${
                  relayOn
                    ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                    : 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
                }`}
              >
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <div className="text-sm font-bold leading-tight">
                  Light is {relayOn ? 'ON' : 'OFF'}
                </div>
              </div>

              <div>
                <div className="text-[11px] text-slate-400 mb-1">Operating Mode</div>
                <div className="rounded-lg border border-white/15 bg-slate-900/70 px-2.5 py-1.5 text-xs font-mono text-sky-300">
                  {usbConnected ? 'Arduino USB Live' : 'Hardware Simulation'}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => onChangeAdc(820)}
              className="rounded-lg bg-slate-800 hover:bg-slate-700 py-1.5 text-[11px] font-mono text-amber-300"
            >
              Day (820)
            </button>
            <button
              type="button"
              onClick={() => onChangeAdc(320)}
              className="rounded-lg bg-slate-800 hover:bg-slate-700 py-1.5 text-[11px] font-mono text-emerald-300"
            >
              Dusk (320)
            </button>
            <button
              type="button"
              onClick={() => onChangeAdc(110)}
              className="rounded-lg bg-slate-800 hover:bg-slate-700 py-1.5 text-[11px] font-mono text-sky-300"
            >
              Night (110)
            </button>
          </div>
        </div>
      </div>

      {/* BOTTOM ROW: 3 CLEAN WHITE INFO CARDS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Recent Activity */}
        <div className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-900">Recent Activity</h3>
            <button
              type="button"
              onClick={() => onNavigate('logs')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              View All &rarr;
            </button>
          </div>
          <div className="space-y-2.5">
            {telemetryLogs.slice(0, 3).map((log, i) => (
              <div key={log.id} className="flex items-start gap-2.5 text-xs text-slate-600">
                <span
                  className={`mt-1 h-2 w-2 rounded-full shrink-0 ${
                    i === 0 ? 'bg-emerald-500' : i === 1 ? 'bg-blue-500' : 'bg-violet-500'
                  }`}
                />
                <div>
                  <span className="font-mono text-slate-400 mr-1.5">{log.time.slice(0, 5)}</span>
                  <span className="text-slate-700">{log.message}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Fault Alerts */}
        <div className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4 text-rose-500" />
              Fault Alerts
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('logs')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              View All &rarr;
            </button>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 border border-slate-200/70 p-3.5">
            {openFaultCount === 0 ? (
              <>
                <CheckCircle2 className="h-6 w-6 text-emerald-500 shrink-0" />
                <div>
                  <div className="text-sm font-semibold text-slate-800">No issues detected</div>
                  <div className="text-xs text-slate-500">All 6 corridor poles reporting nominal</div>
                </div>
              </>
            ) : (
              <>
                <AlertTriangle className="h-6 w-6 text-rose-500 shrink-0" />
                <div>
                  <div className="text-sm font-semibold text-rose-700">
                    {openFaultCount} Active Fault{openFaultCount > 1 ? 's' : ''}
                  </div>
                  <div className="text-xs text-slate-500">
                    {onlineCount} / 6 poles online • Dispatch crew
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Project Info */}
        <div className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Info className="h-4 w-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900">Project Info</h3>
          </div>
          <div className="space-y-1.5 text-xs text-slate-600">
            <div className="flex gap-2">
              <span className="font-semibold text-slate-800 w-20 shrink-0">Project :</span>
              <span>Automatic Street Light System</span>
            </div>
            <div className="flex gap-2">
              <span className="font-semibold text-slate-800 w-20 shrink-0">College :</span>
              <span>S.E.A. College of Engineering &amp; Technology</span>
            </div>
            <div className="flex gap-2">
              <span className="font-semibold text-slate-800 w-20 shrink-0">University :</span>
              <span>VTU (1BIDTL158)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
