export const CORRIDOR_POLES = [
  {
    id: 'KRP-01',
    name: 'K.R. Puram Hanging Bridge Gate',
    km: 'KM 0.00',
    zone: 'West Entry',
    wattage: 120,
    retrofitCost: 435,
    arduinoNode: 'UNO-KRP-A1',
  },
  {
    id: 'KRP-02',
    name: 'ITI Colony Junction',
    km: 'KM 0.25',
    zone: 'Metro Link',
    wattage: 120,
    retrofitCost: 435,
    arduinoNode: 'UNO-KRP-A2',
  },
  {
    id: 'KRP-03',
    name: 'Bhattarahalli Flyover Ramp',
    km: 'KM 0.50',
    zone: 'NH-75 Spine',
    wattage: 120,
    retrofitCost: 435,
    arduinoNode: 'UNO-KRP-A3',
  },
  {
    id: 'KRP-04',
    name: 'Medahalli Cross Signal',
    km: 'KM 0.75',
    zone: 'NH-75 Spine',
    wattage: 120,
    retrofitCost: 435,
    arduinoNode: 'UNO-KRP-A4',
  },
  {
    id: 'KRP-05',
    name: 'Virgonagar Industrial Gate',
    km: 'KM 1.00',
    zone: 'East Corridor',
    wattage: 120,
    retrofitCost: 435,
    arduinoNode: 'UNO-KRP-A5',
  },
  {
    id: 'KRP-06',
    name: 'S.E.A. College Approach',
    km: 'KM 1.25',
    zone: 'Campus Node',
    wattage: 120,
    retrofitCost: 435,
    arduinoNode: 'UNO-KRP-A6',
  },
];

export const LUX_THRESHOLD = 40;
export const HOLD_DURATION_MS = 5000;
export const PIR_LATENCY_MS = 200;

export const AMBIENT_SCENARIOS = [
  {
    id: 'morning',
    label: '9:00 AM Sun (850 Lux)',
    shortLabel: '9:00 AM Sun',
    lux: 850,
    desc: 'Zero daytime burn waste — LDR locks relays OFF',
  },
  {
    id: 'monsoon',
    label: 'Monsoon Clouds (35 Lux)',
    shortLabel: 'Monsoon Clouds',
    lux: 35,
    desc: 'Heavy overcast drops below 40 Lux threshold',
  },
  {
    id: 'dusk',
    label: 'Dusk 6:30 PM (25 Lux)',
    shortLabel: 'Dusk 6:30 PM',
    lux: 25,
    desc: 'Instant auto-arm to 30% Eco-Dim standby',
  },
  {
    id: 'midnight',
    label: 'Midnight 2:00 AM (5 Lux)',
    shortLabel: 'Midnight 2:00 AM',
    lux: 5,
    desc: 'Deep night — 30% Eco-Dim until PIR detects traffic',
  },
];

export const ROLES = [
  {
    id: 'engineer',
    label: 'BESCOM Grid Engineer',
    badge: 'L3 GRID OPS',
    defaultId: 'BESCOM-KRP-042',
  },
  {
    id: 'supervisor',
    label: 'Ward Supervisor',
    badge: 'WARD 54 OPS',
    defaultId: 'BBMP-WRD54-11',
  },
  {
    id: 'jury',
    label: 'External Lab Jury',
    badge: 'VTU 1BIDTL158',
    defaultId: 'VTU-JURY-158',
  },
];

export const INITIAL_FAULT_TICKETS = [
  {
    id: 'FLT-2041',
    poleId: 'KRP-04',
    type: 'LDR Hood Obstruction Check',
    priority: 'Low',
    status: 'Resolved',
    assignedTo: 'R. Venkatesh (BESCOM)',
    reportedAt: 'Yesterday, 19:14',
    notes: 'Cleared dust buildup on opaque anti-glare hood; A0 lux reading calibrated.',
  },
  {
    id: 'FLT-2042',
    poleId: 'KRP-02',
    type: 'Relay Thermal Inspection',
    priority: 'Medium',
    status: 'Resolved',
    assignedTo: 'S. Kavitha (Field Tech)',
    reportedAt: 'Today, 06:40',
    notes: 'Verified D3 PWM MOSFET stage and 5s anti-flicker hold capacitor.',
  },
];

export const FAULT_TYPES = [
  'LED Driver Failure',
  'HC-SR501 PIR Sensor Timeout',
  'LDR Anti-Glare Hood Misalignment',
  'PWM D3 Dimmer Stage Fault',
  '230V AC Surge Trip',
];

export const TECHNICIANS = [
  'R. Venkatesh (BESCOM K.R. Puram)',
  'S. Kavitha (Virgonagar Unit)',
  'M. Arvind (SEACET Lab Team)',
  'K. Darshan (BBMP Electrical)',
];

/**
 * Compute realistic Arduino Uno Analog Pin A0 voltage (0.00V - 5.00V) and 10-bit ADC (0 - 1023)
 * from ambient sunlight in Lux (0 - 1000).
 * Using a voltage divider model where brighter Lux yields higher A0 voltage.
 */
export function computeLdrTelemetry(lux) {
  const clamped = Math.max(0, Math.min(1000, lux));
  // Nonlinear LDR response curve so 0-100 Lux has crisp sensitivity around the 40 Lux threshold
  const normalized = Math.pow(clamped / 1000, 0.45);
  const voltage = Number((0.18 + normalized * 4.72).toFixed(2));
  const adc = Math.round((voltage / 5) * 1023);
  return { voltage, adc, isDark: clamped <= LUX_THRESHOLD };
}

/**
 * Compute effective pole brightness (0, 30, or 100) and operating state.
 */
export function getPoleState({
  pole,
  lux,
  motionExpiresAt,
  manualOverride,
  hasFault,
  now,
}) {
  if (hasFault) {
    return {
      dutyCycle: 0,
      pwmValue: 0,
      pirHigh: false,
      remainingHoldSec: 0,
      mode: 'FAULT',
      wattDraw: 0,
    };
  }

  const isDark = lux <= LUX_THRESHOLD;
  const remainingMs = Math.max(0, (motionExpiresAt || 0) - now);
  const pirActive = remainingMs > 0;

  if (manualOverride === 'FORCE_100') {
    return {
      dutyCycle: 100,
      pwmValue: 255,
      pirHigh: pirActive,
      remainingHoldSec: Number((remainingMs / 1000).toFixed(1)),
      mode: 'MANUAL_100',
      wattDraw: pole.wattage,
    };
  }
  if (manualOverride === 'FORCE_30') {
    return {
      dutyCycle: 30,
      pwmValue: 77,
      pirHigh: pirActive,
      remainingHoldSec: Number((remainingMs / 1000).toFixed(1)),
      mode: 'MANUAL_30',
      wattDraw: Math.round(pole.wattage * 0.3),
    };
  }
  if (manualOverride === 'FORCE_OFF') {
    return {
      dutyCycle: 0,
      pwmValue: 0,
      pirHigh: pirActive,
      remainingHoldSec: Number((remainingMs / 1000).toFixed(1)),
      mode: 'MANUAL_OFF',
      wattDraw: 0,
    };
  }

  // Automatic Dual LDR + PIR Firmware Logic
  if (!isDark) {
    return {
      dutyCycle: 0,
      pwmValue: 0,
      pirHigh: false,
      remainingHoldSec: 0,
      mode: 'DAYLIGHT_OFF',
      wattDraw: 0,
    };
  }

  if (pirActive) {
    return {
      dutyCycle: 100,
      pwmValue: 255,
      pirHigh: true,
      remainingHoldSec: Number((remainingMs / 1000).toFixed(1)),
      mode: 'PIR_BOOST',
      wattDraw: pole.wattage,
    };
  }

  return {
    dutyCycle: 30,
    pwmValue: 77,
    pirHigh: false,
    remainingHoldSec: 0,
    mode: 'ECO_DIM',
    wattDraw: Math.round(pole.wattage * 0.3),
  };
}
