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
import { CORRIDOR_POLES, FAULT_TYPES, TECHNICIANS } from '../data/corridorData';

const PRIORITY_STYLES = {
  Critical: 'border-rose-500/50 bg-rose-500/15 text-rose-300',
  High: 'border-amber-500/50 bg-amber-500/15 text-amber-300',
  Medium: 'border-sky-500/50 bg-sky-500/15 text-sky-300',
  Low: 'border-slate-600/50 bg-slate-800 text-slate-300',
};

export default function FaultDispatch({
  tickets,
  faultedPoleIds,
  onlineCount,
  onCreateTicket,
  onDispatchTicket,
  onResolveTicket,
}) {
  const [poleId, setPoleId] = useState('KRP-03');
  const [faultType, setFaultType] = useState(FAULT_TYPES[0]);
  const [priority, setPriority] = useState('Critical');
  const [assignedTo, setAssignedTo] = useState(TECHNICIANS[0]);
  const [notes, setNotes] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onCreateTicket({
      poleId,
      type: faultType,
      priority,
      assignedTo,
      notes:
        notes.trim() ||
        `Automated telemetry anomaly reported on ${poleId}. Crew inspection required.`,
    });
    setNotes('');
  };

  const handleQuickFault = () => {
    const healthyPole =
      CORRIDOR_POLES.find((p) => !faultedPoleIds.has(p.id)) || CORRIDOR_POLES[0];
    onCreateTicket({
      poleId: healthyPole.id,
      type: 'HC-SR501 PIR Sensor Timeout',
      priority: 'High',
      assignedTo: TECHNICIANS[1],
      notes: `Simulated corridor fault on ${healthyPole.id} (${healthyPole.name}) for live dispatch test.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-[11px] font-mono uppercase tracking-wider text-rose-300">
            <ShieldAlert className="h-3.5 w-3.5" />
            BESCOM Field Maintenance &amp; SLA Console
          </div>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Corridor Fault Dispatch &amp; Node Health
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Fault tickets logged here update the Live Operations highway twin and Executive Dashboard KPIs in real time.
          </p>
        </div>

        <button
          type="button"
          onClick={handleQuickFault}
          className="inline-flex items-center gap-2 rounded-xl border border-rose-500/45 bg-rose-500/15 hover:bg-rose-500/25 px-4 py-2.5 text-xs font-mono font-semibold text-rose-200 transition-all"
        >
          <AlertTriangle className="h-4 w-4" />
          Simulate Field Fault
        </button>
      </div>

      {/* Live 6-Pole Health Matrix */}
      <div className="glass-card rounded-3xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="font-display text-base font-bold text-white flex items-center gap-2">
            <MapPin className="h-4 w-4 text-amber-400" />
            Corridor Node Matrix ({onlineCount} / 6 Poles Online)
          </h2>
          <span className="text-xs font-mono text-slate-400">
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
                className={`rounded-2xl border p-3.5 text-left transition-all ${
                  isFaulted
                    ? 'border-rose-500/60 bg-rose-500/10 shadow-[0_0_20px_-8px_rgba(244,63,94,0.6)]'
                    : isSelected
                    ? 'border-amber-400/70 bg-amber-500/10'
                    : 'border-slate-800 bg-slate-950/70 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-white">{pole.id}</span>
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      isFaulted ? 'bg-rose-500 animate-ping' : 'bg-emerald-400'
                    }`}
                  />
                </div>
                <div className="mt-1.5 text-[11px] text-slate-300 truncate">{pole.name}</div>
                <div
                  className={`mt-2 text-[10px] font-mono font-semibold ${
                    isFaulted ? 'text-rose-300' : 'text-emerald-400'
                  }`}
                >
                  {isFaulted ? 'OFFLINE • FAULT' : 'ONLINE • NOMINAL'}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Log Ticket Form + Active Dispatch Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 glass-card rounded-3xl p-6 space-y-4 h-fit"
        >
          <div className="flex items-center gap-2 text-amber-300">
            <PlusCircle className="h-4 w-4" />
            <h2 className="font-display text-lg font-bold text-white">Log Fault Ticket</h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1.5">
                Target Pole
              </label>
              <select
                value={poleId}
                onChange={(e) => setPoleId(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm font-mono text-white focus:border-amber-400 focus:outline-none"
              >
                {CORRIDOR_POLES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} — {p.zone}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1.5">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm font-mono text-white focus:border-amber-400 focus:outline-none"
              >
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1.5">
              Fault Classification
            </label>
            <select
              value={faultType}
              onChange={(e) => setFaultType(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
            >
              {FAULT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1.5">
              Assign Field Crew
            </label>
            <select
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
            >
              {TECHNICIANS.map((tech) => (
                <option key={tech} value={tech}>
                  {tech}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1.5">
              Diagnostic Notes
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. PWM pin D3 voltage drop observed during 2:00 AM sweep..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-semibold py-3 px-4 transition-all"
          >
            <Send className="h-4 w-4" />
            <span>Create Fault Ticket &amp; Alert Crew</span>
          </button>
        </form>

        {/* Ticket Queue */}
        <div className="lg:col-span-7 glass-card rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <Wrench className="h-4 w-4 text-emerald-400" />
              Dispatch Queue &amp; Audit Log
            </h2>
            <span className="text-xs font-mono text-slate-400">{tickets.length} Total Tickets</span>
          </div>

          <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
            {tickets.map((ticket) => {
              const isResolved = ticket.status === 'Resolved';
              const isDispatched = ticket.status === 'Dispatched';

              return (
                <div
                  key={ticket.id}
                  className={`rounded-2xl border p-4 transition-all ${
                    isResolved
                      ? 'border-slate-800/80 bg-slate-950/45 opacity-80'
                      : 'border-rose-500/35 bg-slate-950/85'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-amber-300">
                        {ticket.id}
                      </span>
                      <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-xs font-semibold text-white">
                        {ticket.poleId}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-mono ${
                          PRIORITY_STYLES[ticket.priority] || PRIORITY_STYLES.Medium
                        }`}
                      >
                        {ticket.priority}
                      </span>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-mono ${
                        isResolved
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : isDispatched
                          ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                          : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                      }`}
                    >
                      {isResolved ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : isDispatched ? (
                        <Truck className="h-3 w-3" />
                      ) : (
                        <AlertTriangle className="h-3 w-3" />
                      )}
                      {ticket.status}
                    </span>
                  </div>

                  <h3 className="mt-2 text-sm font-semibold text-white">{ticket.type}</h3>
                  <p className="mt-1 text-xs text-slate-400">{ticket.notes}</p>

                  <div className="mt-3 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                    <div className="text-[11px] font-mono text-slate-400">
                      Crew: <span className="text-slate-200">{ticket.assignedTo}</span> •{' '}
                      {ticket.reportedAt}
                    </div>

                    {!isResolved && (
                      <div className="flex items-center gap-2">
                        {!isDispatched && (
                          <button
                            type="button"
                            onClick={() => onDispatchTicket(ticket.id)}
                            className="rounded-lg border border-amber-500/40 bg-amber-500/15 hover:bg-amber-500/25 px-3 py-1 text-xs font-mono text-amber-200"
                          >
                            Dispatch Crew
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onResolveTicket(ticket.id)}
                          className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 hover:bg-emerald-500/25 px-3 py-1 text-xs font-mono text-emerald-200"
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
