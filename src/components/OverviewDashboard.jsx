import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Cpu,
  Moon,
  Radio,
  Sun,
  Zap,
} from 'lucide-react';
import { useLumina } from '../context/LuminaContext';
import { CORRIDOR_POLES, computeLdrTelemetry, getPoleState } from '../data/corridorData';
import { adcToTelemetry } from '../data/projectData';

const BENCHMARK_BARS = [
  { name: 'Manual Timer', kwh: 144 },
  { name: 'LDR-Only', kwh: 108 },
  { name: 'LDR + PIR Concept', kwh: 50.4 },
];

export default function OverviewDashboard() {
  const {
    protoAdc,
    protoRelayOn,
    protoMode,
    updateProtoAdc,
    telemetryHistory,
    systemEvents,
    tickets,
    openFaultCount,
    corridorLux,
    handleChangeCorridorLux,
    motionExpires,
    manualOverrides,
    faultedPoleIds,
    now,
    settings,
  } = useLumina();

  const protoTelemetry = useMemo(() => adcToTelemetry(protoAdc), [protoAdc]);
  const corridorLdr = useMemo(() => computeLdrTelemetry(corridorLux), [corridorLux]);

  const poleStates = useMemo(() => {
    return CORRIDOR_POLES.map((pole) => {
      const hasFault = faultedPoleIds.has(pole.id);
      const state = getPoleState({
        pole,
        lux: corridorLux,
        motionExpiresAt: motionExpires[pole.id] || 0,
        manualOverride: manualOverrides[pole.id] || 'AUTO',
        hasFault,
        now,
      });
      return { pole, hasFault, ...state };
    });
  }, [corridorLux, motionExpires, manualOverrides, faultedPoleIds, now]);

  const activeLights = poleStates.filter((p) => !p.hasFault && p.dutyCycle > 0).length;
  const inactiveLights = CORRIDOR_POLES.length - activeLights;
  const totalLiveWatts = poleStates.reduce((sum, p) => sum + p.wattDraw, 0);
  const baselineWatts = CORRIDOR_POLES.reduce((sum, p) => sum + p.wattage, 0);
  const liveSavingsPct = Math.round(((baselineWatts - totalLiveWatts) / baselineWatts) * 100);
  const pirTriggersActive = poleStates.filter((p) => p.pirHigh).length;
  const estimatedDailyKwh = Number(((totalLiveWatts * 12) / 1000).toFixed(2));
  const baselineDailyKwh = Number(((baselineWatts * 12) / 1000).toFixed(2));

  const chartSeries = useMemo(() => {
    return telemetryHistory.slice(-16).map((item) => ({
      time: item.timeLabel || new Date(item.timestamp).toLocaleTimeString('en-IN', { hour12: false, hour: '2-digit', minute: '2-digit' }),
      adc: item.adc,
      watts: item.estimatedWatts,
    }));
  }, [telemetryHistory]);

  const handleToggleDayNight = () => {
    if (protoAdc > settings.dayThreshold) {
      updateProtoAdc(220, 'Overview Day/Night toggle -> Night');
      handleChangeCorridorLux(15);
    } else {
      updateProtoAdc(890, 'Overview Day/Night toggle -> Day');
      handleChangeCorridorLux(850);
    }
  };

  const recentAlerts = tickets.filter((t) => t.status !== 'Resolved').slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Demo Disclaimer & Quick Controls */}
      <div className="glass-card-cyan rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-cyan-300">
            DEMO / SIMULATION · Software Telemetry Twin
          </div>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Engineering Overview &amp; Grid Performance
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Combines the single-pole physical prototype state (Arduino + LDR + Relay) with the simulated 6-pole conceptual corridor.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleToggleDayNight}
            className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/15 hover:bg-cyan-500/25 px-4 py-2.5 text-xs font-semibold text-cyan-200 whitespace-nowrap transition-colors"
          >
            {protoAdc > settings.dayThreshold ? (
              <>
                <Moon className="h-4 w-4" />
                <span>Simulate Nightfall</span>
              </>
            ) : (
              <>
                <Sun className="h-4 w-4" />
                <span>Simulate Daylight</span>
              </>
            )}
          </button>

          <Link
            to="/hardware"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold px-4 py-2.5 text-xs whitespace-nowrap transition-colors"
          >
            <Cpu className="h-4 w-4" />
            <span>Open Hardware Sim</span>
          </Link>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Simulated Poles (6-Pole Concept)</span>
            <span className="font-mono text-cyan-300">DEMO</span>
          </div>
          <div className="mt-2 font-display text-3xl font-bold tabular-nums">
            {CORRIDOR_POLES.length} Poles
          </div>
          <div className="mt-2 text-xs font-mono text-slate-300 tabular-nums">
            <span className="text-emerald-400">{activeLights} Active</span>
            <span className="mx-1.5 text-slate-600">·</span>
            <span className="text-slate-400">{inactiveLights} Inactive</span>
          </div>
        </div>

        <div className="glass-card-emerald rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-emerald-300">
            <span>Estimated Energy Savings</span>
            <Zap className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold tabular-nums">
            {liveSavingsPct}% Saved
          </div>
          <div className="mt-2 text-xs font-mono text-slate-300 tabular-nums">
            {estimatedDailyKwh} kWh/day vs {baselineDailyKwh} kWh baseline (DEMO)
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Simulated LDR Reading (A0)</span>
            <span className="font-mono text-cyan-300">SIMULATION</span>
          </div>
          <div className="mt-2 font-display text-3xl font-bold tabular-nums">
            {protoTelemetry.adc} <span className="text-base font-normal text-slate-400">/ 1023</span>
          </div>
          <div className="mt-2 text-xs font-mono text-slate-300 tabular-nums">
            {protoTelemetry.voltage.toFixed(2)}V · {protoMode}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Relay Status (D2) &amp; PIR Concept</span>
            <Radio className="h-4 w-4 text-blue-400" />
          </div>
          <div
            className={`mt-2 font-display text-3xl font-bold ${
              protoRelayOn ? 'text-emerald-400' : 'text-sky-300'
            }`}
          >
            Relay {protoRelayOn ? 'ON' : 'OFF'}
          </div>
          <div className="mt-2 text-xs font-mono text-slate-300 tabular-nums">
            Corridor PIR Triggers: {pirTriggersActive} Active · {totalLiveWatts}W Draw
          </div>
        </div>
      </div>

      {/* Live Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 glass-card rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <div className="text-xs font-mono text-cyan-300">DEMO / SIMULATION TELEMETRY</div>
              <h2 className="mt-0.5 font-display text-lg font-bold">
                Simulated LDR ADC &amp; Load Waveform
              </h2>
            </div>
            <span className="text-xs font-mono text-slate-400 tabular-nums">
              {chartSeries.length} Samples Persisted
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartSeries} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="adcFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="wattFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#070c1a',
                    borderColor: 'rgba(34,211,238,0.3)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="adc"
                  name="LDR ADC (0-1023)"
                  stroke="#22d3ee"
                  strokeWidth={2}
                  fill="url(#adcFill)"
                />
                <Area
                  type="monotone"
                  dataKey="watts"
                  name="Est. Load (W)"
                  stroke="#10b981"
                  strokeWidth={2}
                  fill="url(#wattFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 glass-card rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <div className="text-xs font-mono text-blue-300">BENCHMARK MODEL (100 POLES)</div>
                <h2 className="mt-0.5 font-display text-lg font-bold">
                  Historical Energy Comparison (kWh/day)
                </h2>
              </div>
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={BENCHMARK_BARS} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#070c1a',
                      borderColor: 'rgba(59,130,246,0.35)',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="kwh" name="kWh / Day" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <span>Conceptual 100-pole model · ~65% max savings</span>
            <Link to="/roi" className="text-cyan-300 hover:underline font-medium">
              Open ROI Model
            </Link>
          </div>
        </div>
      </div>

      {/* Streetlight Status Strip + Recent Activity + Fault Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 6-Pole Status Visualization */}
        <div className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-mono text-cyan-300">CONCEPTUAL 6-POLE STATUS</div>
              <h2 className="mt-0.5 font-display text-lg font-bold">
                Streetlight Activity ({corridorLdr.isDark ? 'Night Armed' : 'Daylight Cutoff'})
              </h2>
            </div>
            <Link to="/smart-city" className="text-xs font-medium text-cyan-300 hover:underline">
              Full Visual
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {poleStates.map(({ pole, dutyCycle, hasFault, wattDraw }) => (
              <div
                key={pole.id}
                className={`rounded-xl border p-3 text-xs ${
                  hasFault
                    ? 'border-rose-500/45 bg-rose-500/10'
                    : dutyCycle === 100
                    ? 'border-amber-400/45 bg-amber-500/10'
                    : dutyCycle === 30
                    ? 'border-cyan-500/35 bg-cyan-500/10'
                    : 'border-slate-800 bg-slate-950/70'
                }`}
              >
                <div className="flex items-center justify-between font-mono font-bold">
                  <span>{pole.id}</span>
                  <span
                    className={
                      hasFault
                        ? 'text-rose-300'
                        : dutyCycle > 0
                        ? 'text-emerald-300'
                        : 'text-slate-400'
                    }
                  >
                    {hasFault ? 'FAULT' : `${dutyCycle}%`}
                  </span>
                </div>
                <div className="mt-1 text-slate-400 truncate">{pole.zone}</div>
                <div className="mt-1 font-mono text-[11px] text-slate-300 tabular-nums">
                  {wattDraw}W
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Simulation Activity */}
        <div className="lg:col-span-4 glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <Activity className="h-4 w-4 text-cyan-400" />
              <span>Recent Activity</span>
            </h2>
            <Link to="/data-logs" className="text-xs font-medium text-cyan-300 hover:underline">
              All Logs
            </Link>
          </div>

          <div className="space-y-2.5">
            {systemEvents.slice(0, 4).map((evt) => (
              <div
                key={evt.id}
                className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-white truncate">{evt.title}</span>
                  <span className="font-mono text-[11px] text-slate-400 shrink-0 tabular-nums">
                    {new Date(evt.timestamp).toLocaleTimeString('en-IN', {
                      hour12: false,
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <p className="mt-1 text-slate-400 line-clamp-1">{evt.detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Fault Alerts */}
        <div className="lg:col-span-3 glass-card rounded-2xl p-6 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-rose-400" />
                <span>Fault Alerts</span>
              </h2>
              <span className="font-mono text-xs text-rose-300 tabular-nums">
                {openFaultCount} Open
              </span>
            </div>

            {recentAlerts.length === 0 ? (
              <div className="mt-4 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-xs text-emerald-200">
                All conceptual corridor nodes are nominal. No active simulated fault tickets.
              </div>
            ) : (
              <div className="mt-3 space-y-2.5">
                {recentAlerts.map((ticket) => (
                  <div
                    key={ticket.id}
                    className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs"
                  >
                    <div className="font-mono font-bold text-rose-200">
                      {ticket.id} · {ticket.poleId}
                    </div>
                    <div className="mt-0.5 text-white font-medium">{ticket.type}</div>
                    <div className="mt-1 text-slate-300">{ticket.status}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Link
            to="/faults"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 hover:border-cyan-400/50 px-3.5 py-2.5 text-xs font-medium text-slate-200 transition-colors"
          >
            <span>Manage Fault Tickets</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
