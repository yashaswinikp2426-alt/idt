import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  MapPin,
  PlusCircle,
  Send,
  ShieldAlert,
  Truck,
  Wrench,
} from 'lucide-react';
import { useLumina } from '../context/LuminaContext';
import { CORRIDOR_POLES, FAULT_TYPES, TECHNICIANS } from '../data/corridorData';

const PRIORITY_STYLES = {
  Critical:
    'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/50 dark:bg-rose-500/15 dark:text-rose-300',
  High: 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/50 dark:bg-amber-500/15 dark:text-amber-300',
  Medium:
    'border-blue-300 bg-blue-50 text-blue-700 dark:border-sky-500/50 dark:bg-sky-500/15 dark:text-sky-300',
  Low: 'border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-600/50 dark:bg-slate-800 dark:text-slate-300',
};

export default function FaultDispatch() {
  const {
    tickets,
    faultedPoleIds,
    onlineCount,
    handleCreateTicket,
    handleDispatchTicket,
    handleResolveTicket,
  } = useLumina();

  const [poleId, setPoleId] = useState('KRP-03');
  const [faultType, setFaultType] = useState(FAULT_TYPES[0]);
  const [priority, setPriority] = useState('Critical');
  const [assignedTo, setAssignedTo] = useState(TECHNICIANS[0]);
  const [notes, setNotes] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    handleCreateTicket({
      poleId,
      type: faultType,
      priority,
      assignedTo,
      notes:
        notes.trim() ||
        `Simulated telemetry anomaly logged on ${poleId}. Crew inspection required.`,
    });
    setNotes('');
  };

  const handleQuickFault = () => {
    const healthyPole =
      CORRIDOR_POLES.find((p) => !faultedPoleIds.has(p.id)) || CORRIDOR_POLES[0];
    handleCreateTicket({
      poleId: healthyPole.id,
      type: 'HC-SR501 PIR Sensor Timeout',
      priority: 'High',
      assignedTo: TECHNICIANS[1],
      notes: `Simulated corridor fault on ${healthyPole.id} (${healthyPole.name}) for dispatch workflow demo.`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="navy-instrument rounded-2xl p-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-rose-300 flex items-center gap-1.5">
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>CONCEPTUAL FAULT MONITORING · SIMULATION</span>
          </div>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Corridor Fault Dispatch &amp; Node Health
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Simulated fault tickets update the Smart City Visualization, Overview KPIs, and persistent Data Logs.
          </p>
        </div>

        <button
          type="button"
          onClick={handleQuickFault}
          className="inline-flex items-center gap-2 rounded-xl border border-rose-400/50 bg-rose-500/20 hover:bg-rose-500/30 px-4 py-2.5 text-xs font-mono font-semibold text-rose-100 whitespace-nowrap shrink-0 transition-all"
        >
          <AlertTriangle className="h-4 w-4" />
          <span>Simulate Field Fault</span>
        </button>
      </div>

      {/* Live 6-Pole Health Matrix */}
      <div className="surface-card rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="font-display text-base font-bold flex items-center gap-2">
            <MapPin className="h-4 w-4 text-blue-600 dark:text-sky-400" />
            <span>Simulated Corridor Node Matrix ({onlineCount} / 6 Poles Online)</span>
          </h2>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
            Click a node to pre-select for dispatch
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {CORRIDOR_POLES.map((pole) => {
            const isFaulted = faultedPoleIds.has(pole.id);
            const isSelected = poleId === pole.id;
            return (
              <button
                key={pole.id}
                type="button"
                onClick={() => setPoleId(pole.id)}
                className={`rounded-xl border p-3.5 text-left transition-all ${
                  isFaulted
                    ? 'border-rose-300 bg-rose-50 dark:border-rose-500/60 dark:bg-rose-500/10'
                    : isSelected
                    ? 'border-blue-500 bg-blue-50 dark:border-sky-400/70 dark:bg-sky-500/10'
                    : 'surface-subcard hover:border-blue-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold">{pole.id}</span>
                  <span
                    className={`font-mono text-[10px] font-semibold ${
                      isFaulted
                        ? 'text-rose-600 dark:text-rose-300'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {isFaulted ? 'FAULT' : 'OK'}
                  </span>
                </div>
                <div className="mt-1.5 text-[11px] text-slate-600 dark:text-slate-300 truncate">
                  {pole.name}
                </div>
                <div
                  className={`mt-2 text-[10px] font-mono font-semibold ${
                    isFaulted
                      ? 'text-rose-600 dark:text-rose-300'
                      : 'text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  {isFaulted ? 'OFFLINE · FAULT' : 'ONLINE · NOMINAL'}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Log Ticket Form + Active Dispatch Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 surface-card rounded-2xl p-6 space-y-4 h-fit"
        >
          <div className="flex items-center gap-2 text-blue-600 dark:text-sky-300">
            <PlusCircle className="h-4 w-4" />
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Log Fault Ticket
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono text-slate-500 dark:text-slate-400 mb-1.5">
                Target Pole
              </label>
              <select
                value={poleId}
                onChange={(e) => setPoleId(e.target.value)}
                className="min-h-[42px] w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm font-mono text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
              >
                {CORRIDOR_POLES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} — {p.zone}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono text-slate-500 dark:text-slate-400 mb-1.5">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm font-mono text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
              >
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono text-slate-500 dark:text-slate-400 mb-1.5">
              Fault Classification
            </label>
            <select
              value={faultType}
              onChange={(e) => setFaultType(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
            >
              {FAULT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-mono text-slate-500 dark:text-slate-400 mb-1.5">
              Assign Field Crew
            </label>
            <select
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
            >
              {TECHNICIANS.map((tech) => (
                <option key={tech} value={tech}>
                  {tech}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-mono text-slate-500 dark:text-slate-400 mb-1.5">
              Diagnostic Notes
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Simulated relay thermal trip observed..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#1D63ED] hover:bg-blue-500 text-white font-semibold py-3 px-4 transition-all"
          >
            <Send className="h-4 w-4" />
            <span>Create Fault Ticket</span>
          </button>
        </form>

        {/* Ticket Queue */}
        <div className="lg:col-span-7 surface-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <Wrench className="h-4 w-4 text-emerald-500" />
              <span>Dispatch Queue &amp; Audit Log</span>
            </h2>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              {tickets.length} Total Tickets
            </span>
          </div>

          <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
            {tickets.map((ticket) => {
              const isResolved = ticket.status === 'Resolved';
              const isDispatched = ticket.status === 'Dispatched';

              return (
                <div
                  key={ticket.id}
                  className={`rounded-xl border p-4 transition-all ${
                    isResolved
                      ? 'surface-subcard opacity-85'
                      : 'border-rose-300 bg-rose-50/70 dark:border-rose-500/35 dark:bg-rose-500/10'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                      <span className="font-bold text-blue-600 dark:text-sky-300">{ticket.id}</span>
                      <span className="text-slate-400">·</span>
                      <span className="font-semibold">{ticket.poleId}</span>
                      <span className="text-slate-400">·</span>
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] border ${
                          PRIORITY_STYLES[ticket.priority] || PRIORITY_STYLES.Medium
                        }`}
                      >
                        {ticket.priority}
                      </span>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-mono font-semibold ${
                        isResolved
                          ? 'text-emerald-600 dark:text-emerald-300'
                          : isDispatched
                          ? 'text-amber-600 dark:text-amber-300'
                          : 'text-rose-600 dark:text-rose-300'
                      }`}
                    >
                      {isResolved ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : isDispatched ? (
                        <Truck className="h-3.5 w-3.5" />
                      ) : (
                        <AlertTriangle className="h-3.5 w-3.5" />
                      )}
                      {ticket.status}
                    </span>
                  </div>

                  <h3 className="mt-2 text-sm font-semibold">{ticket.type}</h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{ticket.notes}</p>

                  <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      Crew: <span className="text-slate-700 dark:text-slate-200">{ticket.assignedTo}</span> ·{' '}
                      {ticket.reportedAt}
                    </div>

                    {!isResolved && (
                      <div className="flex items-center gap-2">
                        {!isDispatched && (
                          <button
                            type="button"
                            onClick={() => handleDispatchTicket(ticket.id)}
                            className="rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 dark:border-amber-500/40 dark:bg-amber-500/15 dark:hover:bg-amber-500/25 px-3 py-1 text-xs font-mono font-semibold text-amber-800 dark:text-amber-200"
                          >
                            Dispatch Crew
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleResolveTicket(ticket.id)}
                          className="rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:hover:bg-emerald-500/25 px-3 py-1 text-xs font-mono font-semibold text-emerald-800 dark:text-emerald-200"
                        >
                          Mark Resolved
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
