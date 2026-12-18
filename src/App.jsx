import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import AppShell from './components/AppShell';
import HomeDashboard from './components/HomeDashboard';
import LoginScreen from './components/LoginScreen';
import ExecutiveDashboard from './components/ExecutiveDashboard';
import LiveCorridorOperations from './components/LiveCorridorOperations';
import RoiCalculator from './components/RoiCalculator';
import FaultDispatch from './components/FaultDispatch';
import LabGuide from './components/LabGuide';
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
  const [operator, setOperator] = useState({
    operatorId: 'VTU-JURY-158',
    role: 'External Lab Jury',
    badge: 'VTU 1BIDTL158',
    isDemo: true,
  });
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [activeTab, setActiveTab] = useState('home');

  // Shared Corridor Simulation State (start in Daylight 742 ADC / ~520 Lux matching mockup)
  const [lux, setLux] = useState(520);
  const [adcValue, setAdcValue] = useState(742);
  const [motionExpires, setMotionExpires] = useState({});
  const [manualOverrides, setManualOverrides] = useState({});
  const [tickets, setTickets] = useState(INITIAL_FAULT_TICKETS);
  const [now, setNow] = useState(() => Date.now());
  const [activeTraffic, setActiveTraffic] = useState(null);
  const [telemetryLogs, setTelemetryLogs] = useState([
    {
      id: 'init-1',
      time: formatTimeNow(),
      message: 'Relay switched OFF (ADC: 742)',
    },
    {
      id: 'init-2',
      time: formatTimeNow(),
      message: 'Sensor reading: 760 (Day)',
    },
    {
      id: 'init-3',
      time: formatTimeNow(),
      message: 'System started successfully',
    },
  ]);

  const trafficAnimRef = useRef(null);

  const appendLog = useCallback((message) => {
    setTelemetryLogs((prev) => [
      { id: `${Date.now()}-${Math.random()}`, time: formatTimeNow(), message },
      ...prev.slice(0, 19),
    ]);
  }, []);

  useEffect(() => {
    const hasActiveHold = Object.values(motionExpires).some((exp) => exp > Date.now());
    if (!hasActiveHold && !activeTraffic) return;

    const timer = setInterval(() => {
      setNow(Date.now());
    }, 100);
    return () => clearInterval(timer);
  }, [motionExpires, activeTraffic]);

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

  const handleChangeLux = (nextLux) => {
    setLux(nextLux);
    const { adc, isDark } = computeLdrTelemetry(nextLux);
    setAdcValue(adc);
    appendLog(
      `Sensor reading: ${nextLux} Lux (ADC: ${adc}) -> Relay ${isDark ? 'ON' : 'OFF'}`
    );
  };

  const handleChangeAdc = (nextAdc) => {
    const clamped = Math.max(0, Math.min(1023, nextAdc));
    setAdcValue(clamped);
    // Map ADC (<400 dark <=40 Lux, >=400 daylight >40 Lux) smoothly
    const mappedLux =
      clamped < 400
        ? Math.round((clamped / 400) * 38)
        : Math.round(45 + ((clamped - 400) / 623) * 955);
    setLux(mappedLux);
    appendLog(
      `Relay switched ${clamped < 400 ? 'ON' : 'OFF'} (ADC: ${clamped})`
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
        `[${pole?.arduinoNode || poleId}] PIR Motion -> ${
          isDark ? '100% Full Beam (5s Hold)' : 'Daylight Lockout (>40 Lux)'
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
      `Traffic Sim: ${type === 'car' ? 'Car Pass' : 'Pedestrian'} across KRP-01..06`
    );

    const step = (frameNow) => {
      const elapsed = frameNow - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      setActiveTraffic({ type, progress });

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
    appendLog(`[OVERRIDE] ${poleId} set to ${mode}`);
  };

  const handleResetAllOverrides = () => {
    setManualOverrides({});
    setMotionExpires({});
    appendLog('All poles reset to Automatic LDR + PIR mode.');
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
    appendLog(`[FAULT] ${newId} logged on ${poleId}: ${type}`);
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
      appendLog(`[FAULT CLEARED] ${poleId} restored online.`);
    } else {
      handleCreateTicket({
        poleId,
        type: 'LED Driver Failure',
        priority: 'Critical',
        assignedTo: 'R. Venkatesh (BESCOM K.R. Puram)',
        notes: `Manual fault injection on ${poleId}.`,
      });
    }
  };

  const handleDispatchTicket = (ticketId) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status: 'Dispatched' } : t))
    );
    appendLog(`Crew dispatched for ticket ${ticketId}.`);
  };

  const handleResolveTicket = (ticketId) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status: 'Resolved' } : t))
    );
    appendLog(`Ticket ${ticketId} marked resolved.`);
  };

  if (showLoginModal) {
    return (
      <LoginScreen
        onLogin={(op) => {
          setOperator(op);
          setShowLoginModal(false);
          appendLog(`Switched operator to ${op.operatorId} (${op.role})`);
        }}
        onBackToLanding={() => setShowLoginModal(false)}
      />
    );
  }

  return (
    <AppShell
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      operator={operator}
      onOpenLogin={() => setShowLoginModal(true)}
      openFaultCount={openFaultCount}
    >
      {activeTab === 'home' && (
        <HomeDashboard
          adcValue={adcValue}
          onChangeAdc={handleChangeAdc}
          onlineCount={onlineCount}
          openFaultCount={openFaultCount}
          telemetryLogs={telemetryLogs}
          onNavigate={setActiveTab}
          usbConnected={false}
        />
      )}

      {activeTab !== 'home' && (
        <div className="rounded-2xl bg-[#060913] text-slate-100 p-5 sm:p-7 shadow-lg border border-slate-800/80">
          {activeTab === 'overview' && (
            <ExecutiveDashboard
              onlineCount={onlineCount}
              openFaultCount={openFaultCount}
              onLaunchOperations={() => setActiveTab('hardware')}
              onOpenFaults={() => setActiveTab('logs')}
            />
          )}

          {activeTab === 'hardware' && (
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

          {(activeTab === 'design' || activeTab === 'testing') && (
            <LabGuide onGoToOperations={() => setActiveTab('hardware')} />
          )}

          {activeTab === 'logs' && (
            <FaultDispatch
              tickets={tickets}
              faultedPoleIds={faultedPoleIds}
              onlineCount={onlineCount}
              onCreateTicket={handleCreateTicket}
              onDispatchTicket={handleDispatchTicket}
              onResolveTicket={handleResolveTicket}
            />
          )}

          {activeTab === 'smartcity' && <RoiCalculator />}
        </div>
      )}
    </AppShell>
  );
}
