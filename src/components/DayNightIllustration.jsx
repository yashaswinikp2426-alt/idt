import React from 'react';
import { Moon, Sun, Sunset } from 'lucide-react';

export default function DayNightIllustration({ mode = 'night', onChangeMode, interactive = true }) {
  const isDay = mode === 'day';
  const isDusk = mode === 'dusk';
  const lampOn = !isDay;
  const adcDisplay = isDay ? 890 : isDusk ? 320 : 125;

  return (
    <div className="rounded-2xl border border-cyan-500/20 bg-slate-950/90 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-mono text-slate-300">
          Interactive Day / Night Threshold Preview · <span className="text-cyan-300">DEMO / SIMULATION</span>
        </div>
        {interactive && onChangeMode && (
          <div className="flex items-center gap-1 rounded-lg bg-slate-900 p-1 border border-slate-800">
            {[
              { id: 'day', label: 'Day', icon: Sun },
              { id: 'dusk', label: 'Dusk', icon: Sunset },
              { id: 'night', label: 'Night', icon: Moon },
            ].map((item) => {
              const Icon = item.icon;
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeMode(item.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                      : 'text-slate-400 hover:text-white border border-transparent'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Sky + Pole Scene */}
      <div
        className={`relative h-56 w-full transition-colors duration-500 overflow-hidden ${
          isDay
            ? 'bg-gradient-to-b from-sky-500/40 via-sky-700/30 to-slate-900'
            : isDusk
            ? 'bg-gradient-to-b from-indigo-950 via-blue-950/80 to-slate-950'
            : 'bg-gradient-to-b from-[#02050d] via-[#060d1f] to-[#0a1224]'
        }`}
      >
        {/* Celestial Body */}
        <div
          className={`absolute top-5 right-7 h-10 w-10 rounded-full transition-all duration-500 flex items-center justify-center ${
            isDay
              ? 'bg-amber-300 shadow-[0_0_40px_12px_rgba(252,211,77,0.55)]'
              : isDusk
              ? 'bg-amber-400/80 shadow-[0_0_28px_8px_rgba(245,158,11,0.35)] translate-y-4'
              : 'bg-slate-200/90 shadow-[0_0_24px_6px_rgba(148,163,184,0.3)]'
          }`}
        >
          {isDay ? (
            <Sun className="h-5 w-5 text-amber-900" />
          ) : (
            <Moon className="h-5 w-5 text-slate-800" />
          )}
        </div>

        {/* Distant Skyline Silhouette */}
        <svg
          viewBox="0 0 600 120"
          preserveAspectRatio="none"
          className="absolute bottom-11 inset-x-0 w-full h-24 opacity-45 pointer-events-none"
          aria-hidden="true"
        >
          <path
            d="M0,120 L0,78 L32,78 L32,48 L68,48 L68,85 L95,85 L95,38 L138,38 L138,75 L175,75 L175,55 L220,55 L220,88 L260,88 L260,32 L305,32 L305,72 L355,72 L355,44 L398,44 L398,82 L440,82 L440,52 L488,52 L488,76 L535,76 L535,40 L578,40 L578,84 L600,84 L600,120 Z"
            fill="#0b1428"
          />
        </svg>

        {/* Streetlight Pole + Volumetric Glow */}
        <div className="absolute inset-x-0 bottom-10 flex justify-around items-end px-8">
          {[0, 1, 2].map((poleIdx) => (
            <div key={poleIdx} className="relative flex flex-col items-center">
              {/* Luminaire Arm & Fixture */}
              <div className="relative flex items-center justify-center">
                <div className="h-1.5 w-8 rounded-full bg-slate-500" />
                <div
                  className={`absolute -bottom-1 h-2.5 w-7 rounded-full transition-all duration-300 ${
                    lampOn
                      ? 'bg-amber-200 shadow-[0_0_26px_8px_rgba(251,191,36,0.85)]'
                      : 'bg-slate-600'
                  }`}
                />
              </div>

              {/* Light Cone */}
              {lampOn && (
                <div
                  className={`pointer-events-none absolute top-2 w-28 h-32 ${
                    isDusk ? 'light-cone-dim opacity-85' : 'light-cone-full opacity-95'
                  }`}
                />
              )}

              {/* Mast */}
              <div className="w-1.5 h-28 bg-gradient-to-b from-slate-400 to-slate-700 rounded-t" />

              {/* Ground Pool */}
              {lampOn && (
                <div
                  className={`pointer-events-none absolute -bottom-2 w-28 h-5 rounded-full ${
                    isDusk ? 'ground-pool-dim' : 'ground-pool-full'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Road */}
        <div className="absolute inset-x-0 bottom-0 h-11 bg-[#070b15] border-t border-slate-700/70 flex items-center">
          <div className="w-full h-[2px] animate-highway-dash opacity-65" />
        </div>

        {/* Bottom-left Live Readout Strip */}
        <div className="absolute bottom-2.5 left-4 right-4 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
          <span className="text-slate-300">
            LDR A0: <strong className="text-cyan-300 tabular-nums">{adcDisplay} ADC</strong>
          </span>
          <span className={lampOn ? 'text-emerald-300' : 'text-sky-300'}>
            Relay D2: <strong>{lampOn ? 'ON (LED Energized)' : 'OFF (Daylight Cutoff)'}</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
