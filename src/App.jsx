import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import LandingPage from './components/LandingPage';
import LoginScreen from './components/LoginScreen';
import TopNav from './components/TopNav';
import ExecutiveDashboard from './components/ExecutiveDashboard';
import LiveCorridorOperations from './components/LiveCorridorOperations';
import RoiCalculator from './components/RoiCalculator';
import FaultDispatch from './components/FaultDispatch';
import {
  CORRIDOR_POLES,
  HOLD_DURATION_MS,
  INITIAL_FAULT_TICKETS,
  computeLdrTelemetry,
} from './data/corridorData';

function formatTimeNow() {
  return new Date().toLocaleTimeString('en-IN', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export default function App() {
  // Flow: Stage 1: Landing -> Stage 2: Login -> Stage 3: Dashboard -> Stage 4: Operations / ROI / Faults
  const [showLanding, setShowLanding] = useState(true);
  const [operator, setOperator] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');

  // Shared Corridor Simulation State
  const [lux, setLux] = useState(25); // Start at Dusk 6:30 PM (25 Lux) so Eco-Dim cones shine right away
  const [motionExpires, setMotionExpires] = useState({});
  const [manualOverrides, setManualOverrides] = useState({});
  const [tickets, setTickets] = useState(INITIAL_FAULT_TICKETS);
  const [now, setNow] = useState(() => Date.now());
  const [activeTraffic, setActiveTraffic] = useState(null);
  const [telemetryLogs, setTelemetryLogs] = useState([
    {
      id: 'init-1',
      time: formatTimeNow(),
      message: 'CORRIDOR READY • A0=25 Lux (1.16V) | D3=30% Eco-Dim Standby',
    },
  ]);

  const trafficAnimRef = useRef(null);

  const appendLog = useCallback((message) => {
    setTelemetryLogs((prev) => [
      { id: `${Date.now()}-${Math.random()}`, time: formatTimeNow(), message },
      ...prev.slice(0, 19),
    ]);
  }, []);

  // 100ms precision ticker for 5.0-second anti-flicker countdown timers
  useEffect(() => {
    const hasActiveHold = Object.values(motionExpires).some((exp) => exp > Date.now());
    if (!hasActiveHold && !activeTraffic) return;

    const timer = setInterval(() => {
      setNow(Date.now());
    }, 100);
    return () => clearInterval(timer);
  }, [motionExpires, activeTraffic]);

  // Derived faulted pole set & live online count
  const faultedPoleIds = useMemo(() => {
    const ids = new Set();
    tickets.forEach((t) => {
      if (t.status !== 'Resolved') {
        ids.add(t.poleId);
      }
    });
    return ids;
  }, [tickets]);

  const openFaultCount = useMemo(
    () => tickets.filter((t) => t.status !== 'Resolved').length,
    [tickets]
  );

  const onlineCount = CORRIDOR_POLES.length - faultedPoleIds.size;

  const handleLogin = (op) => {
    setOperator(op);
    setActiveTab('dashboard');
    appendLog(`AUTH OK • ${op.operatorId} (${op.role}) connected to KRP Corridor.`);
  };

  const handleLogout = () => {
    if (trafficAnimRef.current) {
      cancelAnimationFrame(trafficAnimRef.current);
      trafficAnimRef.current = null;
    }
    setActiveTraffic(null);
    setOperator(null);
    setShowLanding(true);
    setActiveTab('dashboard');
  };

  const handleChangeLux = (nextLux) => {
    setLux(nextLux);
    const { voltage, isDark } = computeLdrTelemetry(nextLux);
    appendLog(
      `[A0 LDR] Ambient=${nextLux} Lux (${voltage.toFixed(2)}V) -> ${
        isDark ? 'DARKNESS ARMED (<=40 Lux)' : 'DAYLIGHT LOCKOUT (>40 Lux, D3=0%)'
      }`
    );
  };

  const handleTriggerPolePir = useCallback(
    (poleId) => {
      const targetTime = Date.now() + HOLD_DURATION_MS;
      setNow(Date.now());
      setMotionExpires((prev) => ({ ...prev, [poleId]: targetTime }));
      const pole = CORRIDOR_POLES.find((p) => p.id === poleId);
      const isDark = lux <= 40;
      appendLog(
        `[${pole?.arduinoNode || poleId}] D2 PIR HIGH (0.2s) -> ${
          isDark
            ? 'D3 PWM=255 (100% Full Beam) | 5.0s Hold Armed'
            : 'Daylight Lockout (>40 Lux) holds D3=0%'
        }`
      );
    },
    [appendLog, lux]
  );

  const handleSimulateTraffic = (type) => {
    if (trafficAnimRef.current) {
      cancelAnimationFrame(trafficAnimRef.current);
    }

    const durationMs = type === 'car' ? 2800 : 5400;
    const startTime = performance.now();
    const triggeredSet = new Set();

    appendLog(
      `[TRAFFIC SIM] ${
        type === 'car' ? 'Car Pass (60 km/h)' : 'Pedestrian Walk'
      } initiated across KRP-01..KRP-06`
    );

    const step = (frameNow) => {
      const elapsed = frameNow - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      setActiveTraffic({ type, progress });

      // Trigger each pole's PIR sensor sequentially as the entity enters its zone
      CORRIDOR_POLES.forEach((pole, idx) => {
        const polePos = (idx + 0.5) / CORRIDOR_POLES.length;
        if (progress >= polePos - 0.04 && !triggeredSet.has(pole.id)) {
          triggeredSet.add(pole.id);
          handleTriggerPolePir(pole.id);
        }
      });

      if (progress < 1) {
        trafficAnimRef.current = requestAnimationFrame(step);
      } else {
        setActiveTraffic(null);
        trafficAnimRef.current = null;
      }
    };

    setActiveTraffic({ type, progress: 0 });
    trafficAnimRef.current = requestAnimationFrame(step);
  };

  const handleSetManualOverride = (poleId, mode) => {
    setManualOverrides((prev) => ({ ...prev, [poleId]: mode }));
    appendLog(`[OVERRIDE] ${poleId} mode set to ${mode}`);
  };

  const handleResetAllOverrides = () => {
    setManualOverrides({});
    setMotionExpires({});
    appendLog('[CORRIDOR] All poles reset to Automatic Dual LDR + PIR mode.');
  };

  const handleCreateTicket = ({ poleId, type, priority, assignedTo, notes }) => {
    const newId = `FLT-${2043 + tickets.length}`;
    const newTicket = {
      id: newId,
      poleId,
      type,
      priority,
      status: 'Open',
      assignedTo,
      reportedAt: `Today, ${formatTimeNow().slice(0, 5)}`,
      notes,
    };
    setTickets((prev) => [newTicket, ...prev]);
    appendLog(`[FAULT] ${newId} logged on ${poleId}: ${type} (${priority})`);
  };

  const handleTogglePoleFault = (poleId) => {
    if (faultedPoleIds.has(poleId)) {
      setTickets((prev) =>
        prev.map((t) =>
          t.poleId === poleId && t.status !== 'Resolved'
            ? { ...t, status: 'Resolved' }
            : t
        )
      );
      appendLog(`[FAULT CLEARED] ${poleId} restored to online nominal state.`);
    } else {
      handleCreateTicket({
        poleId,
        type: 'LED Driver Failure',
        priority: 'Critical',
        assignedTo: 'R. Venkatesh (BESCOM K.R. Puram)',
        notes: `Manual fault injection from Live Operations inspector on ${poleId}.`,
      });
    }
  };

  const handleDispatchTicket = (ticketId) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status: 'Dispatched' } : t))
    );
    appendLog(`[DISPATCH] Crew dispatched for ticket ${ticketId}.`);
  };

  const handleResolveTicket = (ticketId) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status: 'Resolved' } : t))
    );
    appendLog(`[RESOLVED] Ticket ${ticketId} marked resolved; pole back online.`);
  };

  // Stage 1 Gate: Public Landing Showcase
  if (!operator && showLanding) {
    return <LandingPage onLaunchCommandCenter={() => setShowLanding(false)} />;
  }

  // Stage 2 Gate: Operator Login Page
  if (!operator) {
    return (
      <LoginScreen
        onLogin={handleLogin}
        onBackToLanding={() => setShowLanding(true)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#060913] bg-grid-obsidian text-slate-100 flex flex-col">
      <TopNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        operator={operator}
        onLogout={handleLogout}
        onlineCount={onlineCount}
        openFaultCount={openFaultCount}
      />

      <main className="flex-1 mx-auto w-full max-w-[1440px] px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'dashboard' && (
          <ExecutiveDashboard
            onlineCount={onlineCount}
            openFaultCount={openFaultCount}
            onLaunchOperations={() => setActiveTab('operations')}
            onOpenFaults={() => setActiveTab('faults')}
          />
        )}

        {activeTab === 'operations' && (
          <LiveCorridorOperations
            lux={lux}
            onChangeLux={handleChangeLux}
            motionExpires={motionExpires}
            manualOverrides={manualOverrides}
            onSetManualOverride={handleSetManualOverride}
            onResetAllOverrides={handleResetAllOverrides}
            onTriggerPolePir={handleTriggerPolePir}
            onSimulateTraffic={handleSimulateTraffic}
            activeTraffic={activeTraffic}
            faultedPoleIds={faultedPoleIds}
            onTogglePoleFault={handleTogglePoleFault}
            telemetryLogs={telemetryLogs}
            now={now}
          />
        )}

        {activeTab === 'roi' && <RoiCalculator />}

        {activeTab === 'faults' && (
          <FaultDispatch
            tickets={tickets}
            faultedPoleIds={faultedPoleIds}
            onlineCount={onlineCount}
            onCreateTicket={handleCreateTicket}
            onDispatchTicket={handleDispatchTicket}
            onResolveTicket={handleResolveTicket}
          />
        )}
      </main>

      <footer className="border-t border-slate-800/80 bg-[#050811] py-4 px-4 sm:px-6">
        <div className="mx-auto max-w-[1440px] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 font-mono">
          <span>
            LUMINA GRID OS • VTU Innovation &amp; Design Thinking Lab (1BIDTL158)
          </span>
          <span>S.E.A. College of Engineering &amp; Technology, Bengaluru</span>
        </div>
      </footer>
    </div>
  );
}
