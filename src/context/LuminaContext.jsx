import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  CORRIDOR_POLES,
  HOLD_DURATION_MS,
  INITIAL_FAULT_TICKETS,
  computeLdrTelemetry,
} from '../data/corridorData';
import {
  DEFAULT_SETTINGS,
  INITIAL_RELAY_HISTORY,
  INITIAL_SYSTEM_EVENTS,
  INITIAL_TELEMETRY_HISTORY,
  INITIAL_TEST_CYCLES,
  adcToTelemetry,
} from '../data/projectData';
import {
  clearAllPersistedState,
  loadPersistedState,
  savePersistedState,
} from '../utils/storage';

const LuminaContext = createContext(null);

function formatClock(date = new Date()) {
  return date.toLocaleTimeString('en-IN', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function LuminaProvider({ children }) {
  const [hydrated, setHydrated] = useState(false);

  // Settings (strictly Light 'clay-light' or Dark 'obsidian-navy')
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  // Physical Prototype Simulation State: Arduino Uno -> LDR (A0) -> Relay (D2) -> LED
  const [protoAdc, setProtoAdc] = useState(310); // Default Dusk (Relay ON)
  const [protoRelayOn, setProtoRelayOn] = useState(true);
  const [pendingTransition, setPendingTransition] = useState(null);
  const [fluctuationActive, setFluctuationActive] = useState(false);
  const [scenarioStatus, setScenarioStatus] = useState('');

  // Persistent Logs & Testing State
  const [telemetryHistory, setTelemetryHistory] = useState(INITIAL_TELEMETRY_HISTORY);
  const [relayHistory, setRelayHistory] = useState(INITIAL_RELAY_HISTORY);
  const [systemEvents, setSystemEvents] = useState(INITIAL_SYSTEM_EVENTS);
  const [testCycles, setTestCycles] = useState(INITIAL_TEST_CYCLES);
  const [tickets, setTickets] = useState(INITIAL_FAULT_TICKETS);

  // Conceptual 6-Pole Smart City & Advanced PIR/PWM State
  const [corridorLux, setCorridorLux] = useState(25);
  const [motionExpires, setMotionExpires] = useState({});
  const [manualOverrides, setManualOverrides] = useState({});
  const [activeTraffic, setActiveTraffic] = useState(null);
  const [now, setNow] = useState(() => Date.now());
  const [serialLogs, setSerialLogs] = useState([
    {
      id: 'init-1',
      time: formatClock(),
      message: 'SIMULATION READY • A0=25 Lux | 6-Pole Conceptual Twin Active',
    },
  ]);

  const trafficAnimRef = useRef(null);
  const fluctuationTimersRef = useRef([]);
  const statusTimerRef = useRef(null);
  const protoRelayRef = useRef(protoRelayOn);
  const protoAdcRef = useRef(protoAdc);

  useEffect(() => {
    protoRelayRef.current = protoRelayOn;
  }, [protoRelayOn]);

  useEffect(() => {
    protoAdcRef.current = protoAdc;
  }, [protoAdc]);

  const showTransientStatus = useCallback((msg, durationMs = 3500) => {
    if (statusTimerRef.current) clearTimeout(statusTimerRef.current);
    setScenarioStatus(msg);
    if (durationMs > 0) {
      statusTimerRef.current = setTimeout(() => {
        setScenarioStatus('');
      }, durationMs);
    }
  }, []);

  // Hydrate persisted state from IndexedDB / localStorage
  useEffect(() => {
    let mounted = true;
    async function hydrate() {
      const [
        savedSettings,
        savedTelemetry,
        savedRelay,
        savedEvents,
        savedTests,
        savedTickets,
      ] = await Promise.all([
        loadPersistedState('settings', DEFAULT_SETTINGS),
        loadPersistedState('telemetryHistory', INITIAL_TELEMETRY_HISTORY),
        loadPersistedState('relayHistory', INITIAL_RELAY_HISTORY),
        loadPersistedState('systemEvents', INITIAL_SYSTEM_EVENTS),
        loadPersistedState('testCycles', INITIAL_TEST_CYCLES),
        loadPersistedState('tickets', INITIAL_FAULT_TICKETS),
      ]);
      if (!mounted) return;
      const mergedSettings = { ...DEFAULT_SETTINGS, ...savedSettings };
      if ((savedSettings?.themeVersion ?? 1) < 3) {
        mergedSettings.theme =
          savedSettings?.theme === 'obsidian-navy' || savedSettings?.theme === 'midnight-cyan'
            ? 'obsidian-navy'
            : 'clay-light';
        mergedSettings.themeVersion = 3;
      }
      if (mergedSettings.theme !== 'clay-light' && mergedSettings.theme !== 'obsidian-navy') {
        mergedSettings.theme = 'clay-light';
      }
      setSettings(mergedSettings);
      setTelemetryHistory(savedTelemetry);
      setRelayHistory(savedRelay);
      setSystemEvents(savedEvents);
      setTestCycles(savedTests);
      setTickets(savedTickets);
      setHydrated(true);
    }
    hydrate();
    return () => {
      mounted = false;
    };
  }, []);

  // Apply strict Light / Dark theme class to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('theme-cyan');
    if (settings.theme === 'obsidian-navy') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Persist changes once hydrated
  useEffect(() => {
    if (!hydrated) return;
    savePersistedState('settings', settings);
  }, [hydrated, settings]);

  useEffect(() => {
    if (!hydrated) return;
    savePersistedState('telemetryHistory', telemetryHistory);
  }, [hydrated, telemetryHistory]);

  useEffect(() => {
    if (!hydrated) return;
    savePersistedState('relayHistory', relayHistory);
  }, [hydrated, relayHistory]);

  useEffect(() => {
    if (!hydrated) return;
    savePersistedState('systemEvents', systemEvents);
  }, [hydrated, systemEvents]);

  useEffect(() => {
    if (!hydrated) return;
    savePersistedState('testCycles', testCycles);
  }, [hydrated, testCycles]);

  useEffect(() => {
    if (!hydrated) return;
    savePersistedState('tickets', tickets);
  }, [hydrated, tickets]);

  const appendEvent = useCallback((category, severity, title, detail) => {
    setSystemEvents((prev) => [
      {
        id: `EVT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        timestamp: new Date().toISOString(),
        category,
        severity,
        title,
        detail,
        source: 'SIMULATION',
      },
      ...prev.slice(0, 199),
    ]);
  }, []);

  const appendSerialLog = useCallback((message) => {
    setSerialLogs((prev) => [
      { id: `${Date.now()}-${Math.random()}`, time: formatClock(), message },
      ...prev.slice(0, 29),
    ]);
  }, []);

  // Determine prototype operating mode from current ADC + thresholds
  const protoMode = useMemo(() => {
    if (protoAdc > settings.dayThreshold) return 'Daylight Cutoff';
    if (protoAdc < settings.nightThreshold) return 'Dusk / Night Active';
    return 'Hysteresis Hold';
  }, [protoAdc, settings.dayThreshold, settings.nightThreshold]);

  // Record a simulated telemetry sample
  const recordTelemetrySample = useCallback((adcVal, relayBool, modeLabel) => {
    const { adc, voltage, luxEquiv } = adcToTelemetry(adcVal);
    const nowDate = new Date();
    setTelemetryHistory((prev) => [
      ...prev.slice(-49),
      {
        id: `TEL-${Date.now()}-${Math.floor(Math.random() * 100)}`,
        timestamp: nowDate.toISOString(),
        timeLabel: formatClock(nowDate).slice(0, 5),
        adc,
        voltage,
        luxEquiv,
        relayState: relayBool ? 'ON' : 'OFF',
        mode: modeLabel,
        estimatedWatts: relayBool ? 120 : 0,
        source: 'SIMULATION',
      },
    ]);
  }, []);

  // Update prototype ADC and handle 3-second stability delay state machine
  const updateProtoAdc = useCallback(
    (nextAdc, triggerNote = '') => {
      const clamped = Math.max(0, Math.min(1023, Math.round(nextAdc)));
      setProtoAdc(clamped);

      const currentRelay = protoRelayRef.current;
      const wantsOff = clamped > settings.dayThreshold;
      const wantsOn = clamped < settings.nightThreshold;
      const effectiveDelayMs = Math.max(
        400,
        Math.round((settings.stabilityDelaySec * 1000) / settings.simSpeed)
      );

      if (wantsOff && currentRelay) {
        setPendingTransition((prev) => {
          if (prev && prev.targetRelayOn === false) return prev;
          return {
            targetRelayOn: false,
            startedAt: Date.now(),
            durationMs: effectiveDelayMs,
            reason:
              triggerNote ||
              `ADC ${clamped} > ${settings.dayThreshold} (Daylight) — awaiting ${settings.stabilityDelaySec.toFixed(1)}s stability`,
          };
        });
      } else if (wantsOn && !currentRelay) {
        setPendingTransition((prev) => {
          if (prev && prev.targetRelayOn === true) return prev;
          return {
            targetRelayOn: true,
            startedAt: Date.now(),
            durationMs: effectiveDelayMs,
            reason:
              triggerNote ||
              `ADC ${clamped} < ${settings.nightThreshold} (Dusk/Night) — awaiting ${settings.stabilityDelaySec.toFixed(1)}s stability`,
          };
        });
      } else {
        // Inside hysteresis band OR already matches target state -> cancel pending switch
        setPendingTransition((prev) => {
          if (prev) {
            appendEvent(
              'Error Log',
              'Warning',
              'Stability Timer Reset (Fluctuation Rejected)',
              `ADC moved to ${clamped} before ${settings.stabilityDelaySec.toFixed(1)}s hold completed; Relay stayed ${currentRelay ? 'ON' : 'OFF'}.`
            );
          }
          return null;
        });
      }
    },
    [
      appendEvent,
      settings.dayThreshold,
      settings.nightThreshold,
      settings.simSpeed,
      settings.stabilityDelaySec,
    ]
  );

  // Instant scenario switching for top-bar Quick Action Toolbar (Night / Dusk / Daylight)
  const applyInstantScenario = useCallback(
    (scenarioKey) => {
      fluctuationTimersRef.current.forEach(clearTimeout);
      fluctuationTimersRef.current = [];
      setFluctuationActive(false);
      setPendingTransition(null);

      const map = {
        night: {
          adc: 180,
          lux: 10,
          relayOn: true,
          mode: 'Dusk / Night Active',
          label: 'Night active: 180 ADC · Relay ON',
        },
        dusk: {
          adc: 340,
          lux: 35,
          relayOn: true,
          mode: 'Dusk / Night Active',
          label: 'Dusk active: 340 ADC · Relay ON',
        },
        daylight: {
          adc: 860,
          lux: 620,
          relayOn: false,
          mode: 'Daylight Cutoff',
          label: 'Daylight active: 860 ADC · Relay OFF',
        },
      };

      const target = map[scenarioKey];
      if (!target) return;

      const prevRelay = protoRelayRef.current;
      setProtoAdc(target.adc);
      setProtoRelayOn(target.relayOn);
      setCorridorLux(target.lux);
      recordTelemetrySample(target.adc, target.relayOn, target.mode);

      if (prevRelay !== target.relayOn) {
        setRelayHistory((prev) => [
          {
            id: `REL-${Date.now()}`,
            timestamp: new Date().toISOString(),
            fromState: prevRelay ? 'ON' : 'OFF',
            toState: target.relayOn ? 'ON' : 'OFF',
            adcAtSwitch: target.adc,
            holdDurationSec: 0,
            triggerReason: `Quick Bar instant switch -> ${target.label}`,
            source: 'SIMULATION',
          },
          ...prev.slice(0, 99),
        ]);
      }

      appendEvent('Simulation Activity', 'Success', `Scenario: ${target.label}`, target.mode);
      appendSerialLog(`[QUICK BAR] ${target.label} (${target.lux} Lux)`);
      showTransientStatus(target.label, 3000);
    },
    [appendEvent, appendSerialLog, recordTelemetrySample, showTransientStatus]
  );

  // Ticker for prototype stability countdown AND conceptual PIR hold timers
  useEffect(() => {
    const hasPirHold = Object.values(motionExpires).some((exp) => exp > Date.now());
    if (!pendingTransition && !hasPirHold && !activeTraffic) return;

    const timer = setInterval(() => {
      const currentNow = Date.now();
      setNow(currentNow);

      if (pendingTransition) {
        const elapsed = currentNow - pendingTransition.startedAt;
        if (elapsed >= pendingTransition.durationMs) {
          const nextRelay = pendingTransition.targetRelayOn;
          const prevRelay = !nextRelay;
          const latestAdc = protoAdcRef.current;
          setProtoRelayOn(nextRelay);
          setPendingTransition(null);

          setRelayHistory((prev) => [
            {
              id: `REL-${Date.now()}`,
              timestamp: new Date().toISOString(),
              fromState: prevRelay ? 'ON' : 'OFF',
              toState: nextRelay ? 'ON' : 'OFF',
              adcAtSwitch: latestAdc,
              holdDurationSec: settings.stabilityDelaySec,
              triggerReason: pendingTransition.reason,
              source: 'SIMULATION',
            },
            ...prev.slice(0, 99),
          ]);

          const modeAfter =
            latestAdc > settings.dayThreshold
              ? 'Daylight Cutoff'
              : latestAdc < settings.nightThreshold
              ? 'Dusk / Night Active'
              : 'Hysteresis Hold';

          recordTelemetrySample(latestAdc, nextRelay, modeAfter);
          appendEvent(
            'Simulation Activity',
            'Success',
            `Relay Switched ${nextRelay ? 'ON' : 'OFF'}`,
            `Confirmed after ${settings.stabilityDelaySec.toFixed(1)}s stable ADC (${latestAdc}).`
          );
        }
      }
    }, 80);

    return () => clearInterval(timer);
  }, [
    activeTraffic,
    appendEvent,
    motionExpires,
    pendingTransition,
    recordTelemetrySample,
    settings.dayThreshold,
    settings.nightThreshold,
    settings.stabilityDelaySec,
  ]);

  // Sudden Light Fluctuation automated sequence (Flicker Test)
  const runSuddenFluctuationDemo = useCallback(() => {
    fluctuationTimersRef.current.forEach(clearTimeout);
    fluctuationTimersRef.current = [];
    setPendingTransition(null);
    setFluctuationActive(true);

    const isCurrentlyNight = protoRelayRef.current;
    const baselineAdc = isCurrentlyNight ? 210 : 860;
    const spikeAdc = isCurrentlyNight ? 890 : 210;
    const midAdc = 520;

    showTransientStatus(
      `Flicker test: pulsing ${baselineAdc} → ${spikeAdc} ADC...`,
      0
    );
    appendEvent(
      'Simulation Activity',
      'Info',
      'Sudden Light Fluctuation Test Started',
      `Injecting transient spike (${baselineAdc} -> ${spikeAdc} -> ${baselineAdc} ADC) to test 3.0s anti-flicker guard.`
    );
    appendSerialLog(`[FLICKER TEST] Pulsing ${baselineAdc} -> ${spikeAdc} ADC (<3s)`);

    setProtoAdc(spikeAdc);
    setPendingTransition({
      targetRelayOn: !isCurrentlyNight,
      startedAt: Date.now(),
      durationMs: 3000,
      reason: `Transient spike (${spikeAdc} ADC) — testing 3.0s anti-flicker guard`,
    });

    const t1 = setTimeout(() => {
      setProtoAdc(midAdc);
    }, 750);

    const t2 = setTimeout(() => {
      setProtoAdc(baselineAdc);
      setPendingTransition(null);
      setFluctuationActive(false);
      const heldLabel = `Spike rejected by 3.0s guard · Relay held ${
        isCurrentlyNight ? 'ON' : 'OFF'
      }`;
      appendEvent('Error Log', 'Warning', 'Flicker Guard Rejected Spike', heldLabel);
      appendSerialLog(`[FLICKER GUARD] ${heldLabel}`);
      showTransientStatus(heldLabel, 3800);
    }, 1600);

    fluctuationTimersRef.current = [t1, t2];
  }, [appendEvent, appendSerialLog, showTransientStatus]);

  // Run a test case in the Testing Lab simulator
  const executeSimulatedTest = useCallback(
    ({ name, scenario, adcInput, initialRelay, holdDurationSec, expectedOutput, notes }) => {
      const targetAdc = Math.max(0, Math.min(1023, Math.round(Number(adcInput))));
      const holdSec = Math.max(0.1, Number(holdDurationSec));
      let actualOutput = initialRelay;

      if (holdSec >= settings.stabilityDelaySec) {
        if (targetAdc > settings.dayThreshold) {
          actualOutput = 'OFF';
        } else if (targetAdc < settings.nightThreshold) {
          actualOutput = 'ON';
        } else {
          actualOutput = initialRelay;
        }
      } else {
        actualOutput = initialRelay;
      }

      const status = actualOutput === expectedOutput ? 'Pass' : 'Fail';
      const newCycle = {
        id: `TC-${String(testCycles.length + 1).padStart(2, '0')}`,
        name: name.trim(),
        scenario,
        adcInput: targetAdc,
        initialRelay,
        holdDurationSec: holdSec,
        expectedOutput,
        actualOutput,
        status,
        source: 'SOFTWARE_SIMULATION',
        timestamp: new Date().toISOString(),
        notes:
          notes?.trim() ||
          `Executed in software simulator (thresholds <${settings.nightThreshold} ON, >${settings.dayThreshold} OFF, ${settings.stabilityDelaySec.toFixed(1)}s hold).`,
      };

      setTestCycles((prev) => [newCycle, ...prev]);
      recordTelemetrySample(
        targetAdc,
        actualOutput === 'ON',
        targetAdc > settings.dayThreshold
          ? 'Daylight Cutoff'
          : targetAdc < settings.nightThreshold
          ? 'Dusk / Night Active'
          : 'Hysteresis Hold'
      );
      appendEvent(
        'Simulation Activity',
        status === 'Pass' ? 'Success' : 'Warning',
        `Test Cycle ${newCycle.id}: ${status}`,
        `${newCycle.name} | ADC ${targetAdc}, Hold ${holdSec.toFixed(1)}s -> Expected ${expectedOutput}, Actual ${actualOutput}`
      );
      return newCycle;
    },
    [
      appendEvent,
      recordTelemetrySample,
      settings.dayThreshold,
      settings.nightThreshold,
      settings.stabilityDelaySec,
      testCycles.length,
    ]
  );

  // Multi-pole conceptual corridor controls
  const faultedPoleIds = useMemo(() => {
    const ids = new Set();
    tickets.forEach((t) => {
      if (t.status !== 'Resolved') ids.add(t.poleId);
    });
    return ids;
  }, [tickets]);

  const openFaultCount = useMemo(
    () => tickets.filter((t) => t.status !== 'Resolved').length,
    [tickets]
  );

  const onlineCount = CORRIDOR_POLES.length - faultedPoleIds.size;

  const handleChangeCorridorLux = useCallback(
    (nextLux) => {
      setCorridorLux(nextLux);
      const { voltage, isDark } = computeLdrTelemetry(nextLux);
      appendSerialLog(
        `[CONCEPT A0] ${nextLux} Lux (${voltage.toFixed(2)}V) -> ${
          isDark ? 'DARKNESS ARMED' : 'DAYLIGHT LOCKOUT'
        }`
      );
    },
    [appendSerialLog]
  );

  const handleTriggerPolePir = useCallback(
    (poleId) => {
      const targetTime = Date.now() + HOLD_DURATION_MS / settings.simSpeed;
      setNow(Date.now());
      setMotionExpires((prev) => ({ ...prev, [poleId]: targetTime }));
      const pole = CORRIDOR_POLES.find((p) => p.id === poleId);
      const isDark = corridorLux <= 40;
      appendSerialLog(
        `[CONCEPT ${pole?.arduinoNode || poleId}] PIR HIGH -> ${
          isDark ? '100% Full Beam (5s hold)' : 'Daylight Lockout (>40 Lux)'
        }`
      );
    },
    [appendSerialLog, corridorLux, settings.simSpeed]
  );

  const handleSimulateTraffic = useCallback(
    (type) => {
      if (trafficAnimRef.current) cancelAnimationFrame(trafficAnimRef.current);
      const durationMs = (type === 'car' ? 2800 : 5400) / settings.simSpeed;
      const startTime = performance.now();
      const triggeredSet = new Set();

      appendSerialLog(`[CONCEPT TRAFFIC] ${type === 'car' ? 'Car Pass' : 'Pedestrian'} started`);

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
    },
    [appendSerialLog, handleTriggerPolePir, settings.simSpeed]
  );

  const handleSetManualOverride = useCallback(
    (poleId, mode) => {
      setManualOverrides((prev) => ({ ...prev, [poleId]: mode }));
      appendSerialLog(`[CONCEPT OVERRIDE] ${poleId} -> ${mode}`);
    },
    [appendSerialLog]
  );

  const handleResetAllOverrides = useCallback(() => {
    setManualOverrides({});
    setMotionExpires({});
    appendSerialLog('[CONCEPT] All 6 poles reset to Auto mode.');
  }, [appendSerialLog]);

  const handleCreateTicket = useCallback(
    ({ poleId, type, priority, assignedTo, notes }) => {
      const newId = `FLT-${2043 + tickets.length}`;
      const newTicket = {
        id: newId,
        poleId,
        type,
        priority,
        status: 'Open',
        assignedTo,
        reportedAt: `Today, ${formatClock().slice(0, 5)}`,
        notes,
      };
      setTickets((prev) => [newTicket, ...prev]);
      appendEvent('Fault Ticket', 'Warning', `Fault Logged: ${newId}`, `${poleId} — ${type} (${priority})`);
      appendSerialLog(`[FAULT] ${newId} on ${poleId}: ${type}`);
    },
    [appendEvent, appendSerialLog, tickets.length]
  );

  const handleTogglePoleFault = useCallback(
    (poleId) => {
      if (faultedPoleIds.has(poleId)) {
        setTickets((prev) =>
          prev.map((t) =>
            t.poleId === poleId && t.status !== 'Resolved' ? { ...t, status: 'Resolved' } : t
          )
        );
        appendEvent('Fault Ticket', 'Success', `Fault Cleared on ${poleId}`, 'Pole restored to nominal status.');
      } else {
        handleCreateTicket({
          poleId,
          type: 'LED Driver Failure',
          priority: 'Critical',
          assignedTo: 'R. Venkatesh (BESCOM K.R. Puram)',
          notes: `Simulated fault injection from Smart City Visualization on ${poleId}.`,
        });
      }
    },
    [appendEvent, faultedPoleIds, handleCreateTicket]
  );

  const handleDispatchTicket = useCallback(
    (ticketId) => {
      setTickets((prev) =>
        prev.map((t) => (t.id === ticketId ? { ...t, status: 'Dispatched' } : t))
      );
      appendEvent('Fault Ticket', 'Info', `Crew Dispatched: ${ticketId}`, 'Field technician assigned.');
    },
    [appendEvent]
  );

  const handleResolveTicket = useCallback(
    (ticketId) => {
      setTickets((prev) =>
        prev.map((t) => (t.id === ticketId ? { ...t, status: 'Resolved' } : t))
      );
      appendEvent('Fault Ticket', 'Success', `Ticket Resolved: ${ticketId}`, 'Pole verified nominal.');
    },
    [appendEvent]
  );

  const resetAllData = useCallback(async () => {
    await clearAllPersistedState();
    setSettings(DEFAULT_SETTINGS);
    setTelemetryHistory(INITIAL_TELEMETRY_HISTORY);
    setRelayHistory(INITIAL_RELAY_HISTORY);
    setSystemEvents(INITIAL_SYSTEM_EVENTS);
    setTestCycles(INITIAL_TEST_CYCLES);
    setTickets(INITIAL_FAULT_TICKETS);
    setProtoAdc(310);
    setProtoRelayOn(true);
    setPendingTransition(null);
    setManualOverrides({});
    setMotionExpires({});
  }, []);

  const clearHistoryCategory = useCallback((category) => {
    if (category === 'telemetry') {
      setTelemetryHistory([]);
    } else if (category === 'relay') {
      setRelayHistory([]);
    } else if (category === 'events') {
      setSystemEvents([]);
    } else if (category === 'tests') {
      setTestCycles((prev) => prev.filter((t) => t.source === 'LOGBOOK_RECORD'));
    } else if (category === 'all') {
      setTelemetryHistory([]);
      setRelayHistory([]);
      setSystemEvents([]);
    }
  }, []);

  const value = {
    hydrated,
    settings,
    setSettings,
    // Prototype Simulation
    protoAdc,
    protoRelayOn,
    protoMode,
    pendingTransition,
    fluctuationActive,
    scenarioStatus,
    updateProtoAdc,
    applyInstantScenario,
    recordTelemetrySample,
    runSuddenFluctuationDemo,
    // Persistent Logs & Tests
    telemetryHistory,
    relayHistory,
    systemEvents,
    testCycles,
    executeSimulatedTest,
    clearHistoryCategory,
    resetAllData,
    // Faults
    tickets,
    faultedPoleIds,
    openFaultCount,
    onlineCount,
    handleCreateTicket,
    handleTogglePoleFault,
    handleDispatchTicket,
    handleResolveTicket,
    // Conceptual Multi-Pole Smart City
    corridorLux,
    handleChangeCorridorLux,
    motionExpires,
    manualOverrides,
    handleSetManualOverride,
    handleResetAllOverrides,
    handleTriggerPolePir,
    handleSimulateTraffic,
    activeTraffic,
    serialLogs,
    now,
    appendEvent,
  };

  return <LuminaContext.Provider value={value}>{children}</LuminaContext.Provider>;
}

export function useLumina() {
  const ctx = useContext(LuminaContext);
  if (!ctx) throw new Error('useLumina must be used within LuminaProvider');
  return ctx;
}
