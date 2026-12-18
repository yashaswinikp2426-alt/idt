import React, { useMemo, useState } from 'react';
import { Database, Download, Search, Trash2 } from 'lucide-react';
import { useLumina } from '../context/LuminaContext';
import { exportRowsToCsv } from '../utils/storage';

const LOG_TABS = [
  { id: 'telemetry', label: 'Sensor Telemetry' },
  { id: 'relay', label: 'Relay Switching' },
  { id: 'events', label: 'System & Simulation Events' },
  { id: 'faults', label: 'Fault Tickets' },
  { id: 'errors', label: 'Error Logs' },
];

export default function DataLogsModule() {
  const {
    hydrated,
    telemetryHistory,
    relayHistory,
    systemEvents,
    tickets,
    clearHistoryCategory,
  } = useLumina();

  const [activeTab, setActiveTab] = useState('telemetry');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [confirmClear, setConfirmClear] = useState(false);

  const normalizedRows = useMemo(() => {
    let rows = [];
    if (activeTab === 'telemetry') {
      rows = telemetryHistory.map((r) => ({
        id: r.id,
        timestamp: r.timestamp,
        type: 'Sensor Telemetry [SIMULATION]',
        status: r.relayState,
        summary: `ADC ${r.adc} (${r.voltage}V · ~${r.luxEquiv} Lux)`,
        detail: `${r.mode} · Est. ${r.estimatedWatts}W`,
      }));
    } else if (activeTab === 'relay') {
      rows = relayHistory.map((r) => ({
        id: r.id,
        timestamp: r.timestamp,
        type: 'Relay Switch [SIMULATION]',
        status: r.toState,
        summary: `${r.fromState} -> ${r.toState} at ADC ${r.adcAtSwitch}`,
        detail: r.triggerReason,
      }));
    } else if (activeTab === 'events') {
      rows = systemEvents.map((e) => ({
        id: e.id,
        timestamp: e.timestamp,
        type: `${e.category} [SIMULATION]`,
        status: e.severity,
        summary: e.title,
        detail: e.detail,
      }));
    } else if (activeTab === 'faults') {
      rows = tickets.map((t) => ({
        id: t.id,
        timestamp: new Date().toISOString(),
        type: `Fault Ticket (${t.poleId}) [SIMULATION]`,
        status: t.status,
        summary: `${t.type} · ${t.priority}`,
        detail: `${t.assignedTo} — ${t.notes}`,
      }));
    } else if (activeTab === 'errors') {
      rows = systemEvents
        .filter((e) => e.category === 'Error Log' || e.severity === 'Warning')
        .map((e) => ({
          id: e.id,
          timestamp: e.timestamp,
          type: 'Error / Guard Log [SIMULATION]',
          status: e.severity,
          summary: e.title,
          detail: e.detail,
        }));
    }

    const q = searchQuery.trim().toLowerCase();
    return rows.filter((row) => {
      const qMatch =
        !q ||
        row.id.toLowerCase().includes(q) ||
        row.summary.toLowerCase().includes(q) ||
        row.detail.toLowerCase().includes(q) ||
        row.type.toLowerCase().includes(q);
      const statusMatch = statusFilter === 'ALL' || row.status === statusFilter;
      const rowDate = row.timestamp.slice(0, 10);
      const fromMatch = !dateFrom || rowDate >= dateFrom;
      const toMatch = !dateTo || rowDate <= dateTo;
      return qMatch && statusMatch && fromMatch && toMatch;
    });
  }, [activeTab, dateFrom, dateTo, relayHistory, searchQuery, statusFilter, systemEvents, telemetryHistory, tickets]);

  const statusOptions = useMemo(() => {
    if (activeTab === 'telemetry' || activeTab === 'relay') return ['ALL', 'ON', 'OFF'];
    if (activeTab === 'faults') return ['ALL', 'Open', 'Dispatched', 'Resolved'];
    return ['ALL', 'Info', 'Success', 'Warning'];
  }, [activeTab]);

  const handleExportCsv = () => {
    exportRowsToCsv(
      `lumina_${activeTab}_simulation_logs.csv`,
      ['ID', 'Timestamp', 'Category', 'Status', 'Summary', 'Details'],
      normalizedRows.map((r) => [r.id, r.timestamp, r.type, r.status, r.summary, r.detail])
    );
  };

  const handleConfirmClear = () => {
    if (activeTab === 'telemetry') clearHistoryCategory('telemetry');
    else if (activeTab === 'relay') clearHistoryCategory('relay');
    else if (activeTab === 'events' || activeTab === 'errors') clearHistoryCategory('events');
    setConfirmClear(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="navy-instrument rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-sky-300">
            PERSISTENT BROWSER STORAGE · ALL RECORDS MARKED SIMULATION
          </div>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
            Data &amp; Telemetry Logs
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Persisted across page refreshes via IndexedDB &amp; localStorage. Search, filter by date or status, and export CSV archives.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={normalizedRows.length === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1D63ED] hover:bg-blue-500 disabled:opacity-40 text-white font-semibold px-4 py-2.5 text-xs whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>

          {activeTab !== 'faults' && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-400/45 bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 font-semibold px-4 py-2.5 text-xs whitespace-nowrap"
            >
              <Trash2 className="h-4 w-4" />
              <span>Clear History</span>
            </button>
          )}
        </div>
      </div>

      {/* Inline Clear Confirmation */}
      {confirmClear && (
        <div className="rounded-2xl border border-rose-300 dark:border-rose-500/50 bg-rose-50 dark:bg-rose-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-rose-900 dark:text-rose-100">
            Confirm clearing all persisted <strong>{activeTab}</strong> simulation logs? This action cannot be undone.
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmClear}
              className="rounded-lg bg-rose-600 hover:bg-rose-500 px-3 py-1.5 text-xs font-semibold text-white"
            >
              Yes, Clear Logs
            </button>
          </div>
        </div>
      )}

      {/* Tabs + Filters */}
      <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-3 border-b border-slate-200 dark:border-slate-800/80">
          {LOG_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setStatusFilter('ALL');
                setConfirmClear(false);
              }}
              className={`min-h-[40px] rounded-xl px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors border ${
                activeTab === tab.id
                  ? 'bg-[#1D63ED] text-white border-[#1D63ED]'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border-transparent hover:bg-slate-100 dark:hover:bg-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search & Date/Status Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ID, summary, notes..."
              className="min-h-[42px] w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-8 pr-3 py-2 text-xs text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            aria-label="Filter from date"
            className="min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-mono text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
          />

          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            aria-label="Filter to date"
            className="min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-mono text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="min-h-[42px] rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-mono text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
          >
            {statusOptions.map((st) => (
              <option key={st} value={st}>
                Status: {st}
              </option>
            ))}
          </select>
        </div>

        {/* Data Cards (Mobile) & Table (Desktop) */}
        {!hydrated ? (
          <div className="space-y-2 py-6">
            {[1, 2, 3].map((s) => (
              <div key={s} className="h-10 rounded-xl bg-slate-200 dark:bg-slate-800/40 animate-pulse" />
            ))}
          </div>
        ) : normalizedRows.length === 0 ? (
          <div className="surface-subcard rounded-xl p-10 text-center space-y-2">
            <Database className="h-7 w-7 text-slate-400 mx-auto" />
            <div className="text-sm font-medium text-slate-700 dark:text-slate-300">
              No simulated records found
            </div>
            <p className="text-xs text-slate-500">
              Adjust your search/date filters or interact with the Hardware Simulator to log new telemetry.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Card Feed */}
            <div className="md:hidden space-y-2.5">
              {normalizedRows.map((row) => (
                <div key={row.id} className="surface-subcard rounded-2xl p-3.5 text-xs space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-blue-600 dark:text-sky-300">
                      {row.id}
                    </span>
                    <span
                      className={`font-mono font-semibold ${
                        row.status === 'ON' || row.status === 'Success' || row.status === 'Resolved'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : row.status === 'Warning' || row.status === 'Open'
                          ? 'text-amber-600 dark:text-amber-300'
                          : 'text-blue-600 dark:text-sky-300'
                      }`}
                    >
                      {row.status}
                    </span>
                  </div>
                  <div className="font-semibold text-slate-900 dark:text-white">{row.summary}</div>
                  <div className="text-slate-600 dark:text-slate-300">{row.detail}</div>
                  <div className="pt-1 flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    <span className="truncate">{row.type}</span>
                    <span className="shrink-0">
                      {new Date(row.timestamp).toLocaleString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-mono">
                    <th className="py-3 pr-3">ID</th>
                    <th className="py-3 pr-3">Timestamp</th>
                    <th className="py-3 pr-3">Category</th>
                    <th className="py-3 pr-3">Status</th>
                    <th className="py-3 pr-3">Summary</th>
                    <th className="py-3">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800/70">
                  {normalizedRows.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                      <td className="py-3 pr-3 font-mono font-semibold text-blue-600 dark:text-sky-300 whitespace-nowrap">
                        {row.id}
                      </td>
                      <td className="py-3 pr-3 font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums">
                        {new Date(row.timestamp).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                        })}
                      </td>
                      <td className="py-3 pr-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {row.type}
                      </td>
                      <td className="py-3 pr-3 font-mono font-semibold whitespace-nowrap">
                        <span
                          className={
                            row.status === 'ON' || row.status === 'Success' || row.status === 'Resolved'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : row.status === 'Warning' || row.status === 'Open'
                              ? 'text-amber-600 dark:text-amber-300'
                              : 'text-blue-600 dark:text-sky-300'
                          }
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="py-3 pr-3 font-medium min-w-[180px]">{row.summary}</td>
                      <td className="py-3 text-slate-500 dark:text-slate-400 min-w-[220px]">
                        {row.detail}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
