import React from 'react';
import { Moon, Sun, Sunset, Zap } from 'lucide-react';
import { useLumina } from '../context/LuminaContext';

export default function QuickScenarioToolbar({ compact = false }) {
  const {
    protoAdc,
    protoRelayOn,
    fluctuationActive,
    pendingTransition,
    updateProtoAdc,
    handleChangeCorridorLux,
    runSuddenFluctuationDemo,
    settings,
  } = useLumina();

  const activeKey = fluctuationActive
    ? 'flicker'
    : protoAdc <= 220
    ? 'night'
    : protoAdc < settings.nightThreshold
    ? 'dusk'
    : protoAdc > settings.dayThreshold
    ? 'daylight'
    : 'band';

  const applyScenario = (key) => {
    if (key === 'night') {
      updateProtoAdc(180, 'Quick Bar: Night (180 ADC)');
      handleChangeCorridorLux(10);
    } else if (key === 'dusk') {
      updateProtoAdc(340, 'Quick Bar: Dusk (340 ADC)');
      handleChangeCorridorLux(35);
    } else if (key === 'daylight') {
      updateProtoAdc(860, 'Quick Bar: Daylight (860 ADC)');
      handleChangeCorridorLux(620);
    } else if (key === 'flicker') {
      runSuddenFluctuationDemo();
    }
  };

  const items = [
    { key: 'night', label: 'Night', icon: Moon },
    { key: 'dusk', label: 'Dusk', icon: Sunset },
    { key: 'daylight', label: 'Daylight', icon: Sun },
    { key: 'flicker', label: 'Flicker', icon: Zap },
  ];

  return (
    <div
      role="toolbar"
      aria-label="Instant lighting scenario testing"
      className="clay-well rounded-2xl p-1 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
    >
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeKey === item.key;
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => applyScenario(item.key)}
            title={`Switch simulation to ${item.label} scenario`}
            className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
              isActive
                ? 'clay-btn-primary text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" />
            <span>{item.label}</span>
          </button>
        );
      })}

      {!compact && (
        <span className="hidden xl:inline-flex items-center gap-1.5 pl-2 pr-2.5 border-l border-slate-300/70 dark:border-slate-700 font-mono text-[11px] font-semibold tabular-nums text-slate-700 dark:text-slate-200">
          <span>{protoAdc}</span>
          <span
            className={
              pendingTransition
                ? 'text-blue-600 dark:text-sky-400'
                : protoRelayOn
                ? 'text-amber-700 dark:text-amber-300'
                : 'text-emerald-700 dark:text-emerald-400'
            }
          >
            {pendingTransition ? 'WAIT' : protoRelayOn ? 'ON' : 'OFF'}
          </span>
        </span>
      )}
    </div>
  );
}
