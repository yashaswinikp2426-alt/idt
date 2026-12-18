import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Cpu,
  Download,
  EyeOff,
  Lightbulb,
  MapPin,
  ShieldCheck,
  Sun,
  Users,
} from 'lucide-react';

const FOUR_STEPS = [
  {
    step: '01',
    title: 'LDR Reads Sunlight (Pin A0)',
    desc: 'The Light Dependent Resistor measures ambient brightness continuously and sends an analog voltage (0–1023 ADC) to Arduino Pin A0.',
    badge: 'INPUT SENSOR',
    color: 'border-amber-500/35 bg-amber-500/10 text-amber-300',
  },
  {
    step: '02',
    title: 'Day vs. Dusk Threshold Check',
    desc: 'If LDR > 750 (Daylight), the street light stays OFF. If LDR < 400 (Dusk, Monsoon Clouds, or Night), darkness is confirmed.',
    badge: 'DECISION LOGIC',
    color: 'border-sky-500/35 bg-sky-500/10 text-sky-300',
  },
  {
    step: '03',
    title: 'Anti-Flicker Delay & LDR Hood',
    desc: 'An angled opaque hood blocks vehicle headlights, and a 3-second software delay prevents rapid ON/OFF flickering.',
    badge: 'SAFEGUARD',
    color: 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300',
  },
  {
    step: '04',
    title: '5V Relay Switches LED Lamp',
    desc: 'Arduino Digital Pin D2 energizes the 5V Relay (or Pin D3 PWM in Phase 2) to turn the street light ON automatically.',
    badge: 'OUTPUT LOAD',
    color: 'border-purple-500/35 bg-purple-500/10 text-purple-300',
  },
];

const TEST_CASES = [
  {
    id: 'TC-01',
    condition: '9:00 AM Bright Daylight',
    adc: 'LDR > 750 (850 Lux)',
    expected: 'LED Stays OFF (0W)',
    actual: 'LED OFF — 0% Waste',
    status: 'PASS',
  },
  {
    id: 'TC-02',
    condition: '6:30 PM Dusk / Sunset',
    adc: 'LDR < 400 (25 Lux)',
    expected: 'LED Turns ON (~1s)',
    actual: 'LED ON — Instant Switch',
    status: 'PASS',
  },
  {
    id: 'TC-03',
    condition: 'Monsoon Heavy Clouds',
    adc: 'LDR < 400 (35 Lux)',
    expected: 'Auto-ON in Overcast',
    actual: 'LED ON — Safe Visibility',
    status: 'PASS',
  },
  {
    id: 'TC-04',
    condition: 'Night (Covered Sensor)',
    adc: 'LDR < 150 (5 Lux)',
    expected: 'LED Stays ON Steadily',
    actual: 'LED ON — No Dropouts',
    status: 'PASS',
  },
  {
    id: 'TC-05',
    condition: 'Passing Car Headlight Glare',
    adc: 'Brief Spike > 600 (<2s)',
    expected: 'No Flicker (Hood + 3s Delay)',
    actual: 'LED Stayed ON Smoothly',
    status: 'PASS',
  },
];

const STAKEHOLDERS = [
  'Nagaraju (BESCOM AEE)',
  'Gurupadaswamy (Lineman)',
  'Madhav Rao (Pedestrian)',
  'Rajappa (Pedestrian)',
  'Shashidhar (Shopkeeper)',
  'Lokanna (Resident)',
  'Ashoka (Resident)',
  'Paramesha (Security Guard)',
  'Vanita (Company Worker)',
  'Jyoti (Pedestrian)',
];

export default function LabGuide({ onGoToOperations }) {
  const handleExportCsv = () => {
    const header = ['Test ID', 'Condition', 'LDR / Lux Reading', 'Expected Output', 'Observed Result', 'Status'];
    const rows = TEST_CASES.map((tc) => [
      tc.id,
      tc.condition,
      tc.adc,
      tc.expected,
      tc.actual,
      tc.status,
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'VTU_1BIDTL158_StreetLight_Test_Report.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-mono uppercase tracking-wider text-emerald-300">
            <BookOpen className="h-3.5 w-3.5" />
            VTU 1BIDTL158 • Design Thinking &amp; Prototype Guide
          </div>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            How It Works &amp; Lab Validation Report
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Clear visual breakdown of our Arduino + LDR physical prototype, Nandeshwara Layout field audit, and 15+ test cycle results.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 hover:bg-emerald-500/25 px-4 py-2.5 text-xs font-mono font-semibold text-emerald-200 transition-all"
          >
            <Download className="h-4 w-4" />
            Export Test Report (CSV)
          </button>
          <button
            type="button"
            onClick={onGoToOperations}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-semibold px-4 py-2.5 text-xs transition-all"
          >
            <span>Test Live Simulator</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Simple 4-Step Visual Flow */}
      <div className="glass-card rounded-3xl p-6">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-400 mb-4">
          <Cpu className="h-4 w-4" />
          Plain-English System Flow (Arduino Uno + LDR + 5V Relay)
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {FOUR_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-slate-800 bg-slate-950/75 p-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-lg font-bold text-white">Step {item.step}</span>
                  <span className={`rounded-full border px-2 py-0.5 text-[10px] font-mono ${item.color}`}>
                    {item.badge}
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-semibold text-white">{item.title}</h3>
                <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Empathize + Prototype Revisions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Field Visit Stakeholders */}
        <div className="lg:col-span-6 glass-card rounded-3xl p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
              <Users className="h-4 w-4" />
              Empathize: Field Visit (14/12/2026)
            </span>
            <span className="text-xs font-mono text-slate-400 flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-amber-400" />
              Nandeshwara Layout / Swatantra Nagar
            </span>
          </div>
          <h2 className="font-display text-lg font-bold text-white">
            10 Stakeholders Interviewed
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Field interviews confirmed daytime burn waste, delayed dusk switching, cloud-cover dark spots, and difficulty spotting fused bulbs.
          </p>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
            {STAKEHOLDERS.map((person, idx) => (
              <div
                key={person}
                className="rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs text-slate-200 flex items-center gap-2"
              >
                <span className="font-mono text-[10px] text-amber-400">
                  #{String(idx + 1).padStart(2, '0')}
                </span>
                <span>{person}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Prototype & Revisions Made */}
        <div className="lg:col-span-6 glass-card rounded-3xl p-6 space-y-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <Lightbulb className="h-4 w-4" />
              Prototype &amp; Revisions (Week 12–14)
            </span>
            <h2 className="mt-1 font-display text-lg font-bold text-white">
              Physical Model Improvements After Testing
            </h2>
          </div>

          <div className="space-y-3">
            <div className="rounded-2xl border border-amber-500/25 bg-amber-500/5 p-3.5 flex gap-3">
              <EyeOff className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-semibold text-white">
                  1. Added Angled Hood Over LDR Sensor
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  Solved feedback from the streetlamp LED itself and stray glare from vehicle headlights.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-3.5 flex gap-3">
              <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-semibold text-white">
                  2. Added 3-Second Anti-Flicker Delay in Arduino Code
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  Prevents rapid relay chatter when brief light flashes hit the sensor (scaled to 5s hold in the smart corridor twin).
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-sky-500/25 bg-sky-500/5 p-3.5 flex gap-3">
              <Sun className="h-5 w-5 text-sky-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-semibold text-white">
                  3. Enclosed Electronics in Base Box + 3D Lamp Head
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  Secured Arduino Uno, 5V relay, and jumper wiring cleanly inside a protective base enclosure.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* User Testing Report Table */}
      <div className="glass-card rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-emerald-400" />
            <h2 className="font-display text-lg font-bold text-white">
              Verified User Testing Report (15+ Cycles)
            </h2>
          </div>
          <span className="text-xs font-mono text-emerald-300">ALL 5 SCENARIOS PASSED</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] font-mono uppercase text-slate-400">
                <th className="py-2.5 pr-4">Test ID</th>
                <th className="py-2.5 pr-4">Condition</th>
                <th className="py-2.5 pr-4">LDR / Lux Reading</th>
                <th className="py-2.5 pr-4">Expected Output</th>
                <th className="py-2.5 pr-4">Observed Result</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {TEST_CASES.map((tc) => (
                <tr key={tc.id} className="hover:bg-white/[0.02]">
                  <td className="py-3 pr-4 font-mono text-amber-300 font-semibold">{tc.id}</td>
                  <td className="py-3 pr-4 text-white font-medium">{tc.condition}</td>
                  <td className="py-3 pr-4 font-mono text-slate-300">{tc.adc}</td>
                  <td className="py-3 pr-4 text-slate-300">{tc.expected}</td>
                  <td className="py-3 pr-4 text-slate-200">{tc.actual}</td>
                  <td className="py-3">
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-mono font-bold text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      {tc.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
