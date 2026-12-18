import React from 'react';
import { Link } from 'react-router-dom';
import { Cpu, Layers } from 'lucide-react';
import { useLumina } from '../context/LuminaContext';
import LiveCorridorOperations from './LiveCorridorOperations';

export default function SmartCityVisualization() {
  const {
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
    now,
  } = useLumina();

  return (
    <div className="space-y-6">
      <div className="glass-card-cyan rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-cyan-300 flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5" />
            <span>CONCEPTUAL MULTI-POLE SIMULATION · DEMO ONLY</span>
          </div>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold">
            Smart City Corridor Visualization
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Interactive 6-pole conceptual street-lighting visualization showing daytime vs nighttime switching, individual pole controls, and estimated corridor consumption. Separate from the single-pole physical prototype.
          </p>
        </div>

        <Link
          to="/hardware"
          className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/15 hover:bg-cyan-500/25 px-4 py-2.5 text-xs font-semibold text-cyan-200 whitespace-nowrap shrink-0"
        >
          <Cpu className="h-4 w-4" />
          <span>View Physical Prototype Sim</span>
        </Link>
      </div>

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
  );
}
