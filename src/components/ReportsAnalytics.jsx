import React, { useMemo, useState } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Download,
  FileDown,
  FileText,
  Printer,
} from 'lucide-react';
import { useLumina } from '../context/LuminaContext';
import {
  IDEATION_CONCEPTS,
  PROBLEM_TREE,
  PROJECT_ASSETS,
  PROJECT_INFO,
  PROTOTYPE_COMPONENTS,
  PROTOTYPE_REVISIONS,
} from '../data/projectData';
import { exportRowsToCsv } from '../utils/storage';

async function loadImageAsDataUrl(src) {
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = src;
    });
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || 800;
    canvas.height = img.naturalHeight || 600;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    return canvas.toDataURL('image/jpeg', 0.85);
  } catch {
    return null;
  }
}

export default function ReportsAnalytics() {
  const { testCycles, telemetryHistory, tickets, relayHistory, settings } = useLumina();
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [pdfMessage, setPdfMessage] = useState('');

  const testStats = useMemo(() => {
    const total = testCycles.length;
    const passed = testCycles.filter((t) => t.status === 'Pass').length;
    const logbookCount = testCycles.filter((t) => t.source === 'LOGBOOK_RECORD').length;
    const simCount = total - logbookCount;
    return { total, passed, failed: total - passed, logbookCount, simCount };
  }, [testCycles]);

  const telemetrySummary = useMemo(() => {
    const buckets = [
      { label: 'Night (<400)', count: 0 },
      { label: 'Transition (400-750)', count: 0 },
      { label: 'Daylight (>750)', count: 0 },
    ];
    telemetryHistory.forEach((t) => {
      if (t.adc < settings.nightThreshold) buckets[0].count += 1;
      else if (t.adc > settings.dayThreshold) buckets[2].count += 1;
      else buckets[1].count += 1;
    });
    return buckets;
  }, [settings.dayThreshold, settings.nightThreshold, telemetryHistory]);

  const handleExportTestsCsv = () => {
    exportRowsToCsv(
      'lumina_test_results.csv',
      ['Test ID', 'Name', 'Scenario', 'Provenance', 'ADC Input', 'Hold (s)', 'Expected', 'Actual', 'Status', 'Timestamp', 'Notes'],
      testCycles.map((t) => [
        t.id,
        t.name,
        t.scenario,
        t.source === 'LOGBOOK_RECORD' ? 'Logbook Record' : 'Software Simulation',
        t.adcInput,
        t.holdDurationSec,
        t.expectedOutput,
        t.actualOutput,
        t.status,
        t.timestamp,
        t.notes,
      ])
    );
  };

  const handleExportTelemetryCsv = () => {
    exportRowsToCsv(
      'lumina_sensor_telemetry_simulation.csv',
      ['Sample ID', 'Timestamp', 'ADC (0-1023)', 'Voltage (V)', 'Est. Lux', 'Relay State', 'Operating Mode', 'Est. Watts', 'Source'],
      telemetryHistory.map((t) => [
        t.id,
        t.timestamp,
        t.adc,
        t.voltage,
        t.luxEquiv,
        t.relayState,
        t.mode,
        t.estimatedWatts,
        'SIMULATION',
      ])
    );
  };

  const handleGeneratePdf = async () => {
    setGeneratingPdf(true);
    setPdfMessage('');
    try {
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageW = doc.internal.pageSize.getWidth();

      // Load prototype and field visit photos safely
      const [rigImgData, benchImgData, fieldImgData] = await Promise.all([
        loadImageAsDataUrl(PROJECT_ASSETS.prototypeRig),
        loadImageAsDataUrl(PROJECT_ASSETS.prototypeBench),
        loadImageAsDataUrl(PROJECT_ASSETS.fieldVisit),
      ]);

      const addHeaderFooter = (pageNum) => {
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text(
          'LUMINA GRID OS · Automatic Street Light System · VTU 1BIDTL158',
          14,
          10
        );
        doc.text(
          `S.E.A. College of Engineering & Technology, Bengaluru · Page ${pageNum}`,
          14,
          288
        );
      };

      // PAGE 1: Academic Cover & Table of Contents
      doc.setFillColor(10, 22, 48);
      doc.rect(0, 0, pageW, 52, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text('VISVESVARAYA TECHNOLOGICAL UNIVERSITY (VTU)', 14, 16);
      doc.setFontSize(14);
      doc.text('S.E.A. COLLEGE OF ENGINEERING & TECHNOLOGY, BENGALURU', 14, 24);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(125, 211, 252);
      doc.text('VTU Innovation & Design Thinking Lab (1BIDTL158) · Faculty Evaluation Report', 14, 34);
      doc.text(`Generated: ${new Date().toLocaleString('en-IN')}`, 14, 42);

      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.text('Automatic Street Light System', 14, 70);
      doc.setFontSize(13);
      doc.setTextColor(14, 116, 144);
      doc.text('LUMINA GRID OS — Smart. Sustainable. Automated.', 14, 79);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(51, 65, 85);
      doc.text(
        'An intelligent automatic street lighting system designed to reduce energy wastage through sensor-based automation. Primary prototype architecture: Arduino Uno -> LDR Sensor (A0) -> Relay (D2) -> LED.',
        14,
        90,
        { maxWidth: pageW - 28 }
      );

      // Table of Contents box
      doc.setDrawColor(203, 213, 225);
      doc.setFillColor(248, 250, 252);
      doc.roundedRect(14, 108, pageW - 28, 72, 3, 3, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(15, 23, 42);
      doc.text('Table of Contents', 20, 118);

      const tocEntries = [
        ['1. Project Information & Field Exploration (Empathize)', 'Page 2'],
        ['2. Problem Tree Diagram & Define Stage', 'Page 2'],
        ['3. Ideation Matrix (11 Brainstormed Concepts)', 'Page 3'],
        ['4. Prototype Architecture, Circuit Diagram & Photographs', 'Page 4'],
        ['5. Testing & Validation Results (Logbook + Simulation)', 'Page 5'],
        ['6. Sensor Telemetry, Fault History & Conclusion', 'Page 6'],
      ];
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      tocEntries.forEach(([title, pg], idx) => {
        const y = 128 + idx * 8.5;
        doc.text(title, 20, y);
        doc.text(pg, pageW - 20, y, { align: 'right' });
      });

      // Executive Metrics summary
      autoTable(doc, {
        startY: 192,
        head: [['Parameter', 'Documented Specification / Result']],
        body: [
          ['Prototype Architecture', PROJECT_INFO.prototypeArchitecture],
          ['Field Study Location', PROJECT_INFO.fieldLocation],
          ['Stakeholders Interviewed', '10 (BESCOM Personnel, Residents, Pedestrians, Shopkeepers)'],
          ['ADC Switching Thresholds', `Night/Dusk ON: < ${settings.nightThreshold} ADC | Day OFF: > ${settings.dayThreshold} ADC | Hysteresis: ${settings.nightThreshold}-${settings.dayThreshold}`],
          ['Stability Guard Delay', `${settings.stabilityDelaySec.toFixed(1)} seconds continuous hold`],
          ['Validation Record', `${testStats.passed}/${testStats.total} Passed (${testStats.logbookCount} Logbook, ${testStats.simCount} Software Sim)`],
        ],
        theme: 'grid',
        headStyles: { fillColor: [14, 116, 144] },
        styles: { fontSize: 9 },
      });
      addHeaderFooter(1);

      // PAGE 2: Empathize & Problem Tree Diagram
      doc.addPage();
      addHeaderFooter(2);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(15, 23, 42);
      doc.text('1. Field Exploration (Empathize) & 2. Problem Tree (Define)', 14, 22);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(51, 65, 85);
      doc.text(
        `Field Visit: ${PROJECT_INFO.fieldLocation}. Ten stakeholders were interviewed, identifying daytime burn waste, delayed dusk activation, monsoon overcast dark spots, and relay flicker.`,
        14,
        30,
        { maxWidth: pageW - 28 }
      );

      if (fieldImgData) {
        doc.addImage(fieldImgData, 'JPEG', 14, 42, 82, 56);
        doc.setFontSize(8);
        doc.text('Field Site: Nandeshwara Layout / Swatantra Nagar', 14, 103);
      }

      // Vector Problem Tree diagram
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      doc.text('Problem Tree Diagram', 102, 46);

      doc.setFillColor(254, 226, 226);
      doc.setDrawColor(239, 68, 68);
      doc.roundedRect(102, 50, 94, 16, 2, 2, 'FD');
      doc.setFontSize(8);
      doc.text('EFFECTS: High kWh wastage, shorter lamp life, dusk hazards', 105, 57, { maxWidth: 88 });

      doc.line(149, 66, 149, 72);

      doc.setFillColor(254, 243, 199);
      doc.setDrawColor(245, 158, 11);
      doc.roundedRect(102, 72, 94, 18, 2, 2, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.text('CORE PROBLEM: Streetlights stay ON during day / empty roads', 105, 79, { maxWidth: 88 });

      doc.line(149, 90, 149, 96);

      doc.setFillColor(224, 242, 254);
      doc.setDrawColor(14, 165, 233);
      doc.roundedRect(102, 96, 94, 18, 2, 2, 'FD');
      doc.setFont('helvetica', 'normal');
      doc.text('ROOT CAUSES: Manual switching, timer drift, no LDR + delay', 105, 103, { maxWidth: 88 });

      autoTable(doc, {
        startY: 122,
        head: [['Problem Tree Component', 'Documented Findings']],
        body: [
          ['Problem Statement', PROBLEM_TREE.problemStatement],
          ['Root Causes', PROBLEM_TREE.rootCauses.join(' · ')],
          ['Community & Grid Effects', PROBLEM_TREE.effects.join(' · ')],
          ['User Pain Points', PROBLEM_TREE.userPainPoints.join(' · ')],
        ],
        theme: 'grid',
        headStyles: { fillColor: [15, 23, 42] },
        styles: { fontSize: 8.5 },
      });

      // PAGE 3: Ideation Matrix (All 11 Ideas)
      doc.addPage();
      addHeaderFooter(3);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(15, 23, 42);
      doc.text('3. Ideation Matrix — Eleven Brainstormed Concepts', 14, 22);

      autoTable(doc, {
        startY: 28,
        head: [['#', 'Concept', 'Category', 'Cost', 'Evaluation Verdict']],
        body: IDEATION_CONCEPTS.map((c) => [
          c.id,
          c.selected ? `${c.title} (SELECTED)` : c.title,
          c.category,
          c.cost,
          c.verdict,
        ]),
        theme: 'striped',
        headStyles: { fillColor: [14, 116, 144] },
        styles: { fontSize: 8.5 },
      });

      // PAGE 4: Prototype Architecture, Circuit Diagram & Photos
      doc.addPage();
      addHeaderFooter(4);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(15, 23, 42);
      doc.text('4. Prototype Architecture, Circuit Diagram & Photographs', 14, 22);

      // Vector Circuit Block Diagram
      const boxes = [
        { x: 14, label: 'LDR Sensor (A0)', sub: '0-1023 ADC' },
        { x: 60, label: 'Arduino Uno', sub: 'Hysteresis + 3s' },
        { x: 106, label: '5V Relay (D2)', sub: 'Opto-Isolated' },
        { x: 152, label: 'LED Luminaire', sub: 'Cardboard Pole' },
      ];
      boxes.forEach((b, idx) => {
        doc.setFillColor(241, 245, 249);
        doc.setDrawColor(14, 116, 144);
        doc.roundedRect(b.x, 28, 38, 16, 2, 2, 'FD');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.text(b.label, b.x + 19, 35, { align: 'center' });
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.text(b.sub, b.x + 19, 41, { align: 'center' });
        if (idx < boxes.length - 1) {
          doc.line(b.x + 38, 36, b.x + 46, 36);
        }
      });

      if (rigImgData) {
        doc.addImage(rigImgData, 'JPEG', 14, 52, 86, 62);
        doc.setFontSize(8);
        doc.text('Fig 4.1: Arduino Uno, LDR Anti-Glare Hood & Cardboard Pole', 14, 119);
      }
      if (benchImgData) {
        doc.addImage(benchImgData, 'JPEG', 108, 52, 86, 62);
        doc.setFontSize(8);
        doc.text('Fig 4.2: Enclosed Base Box & Bench Calibration Test', 108, 119);
      }

      autoTable(doc, {
        startY: 126,
        head: [['Revision', 'Before', 'After (Implemented)']],
        body: PROTOTYPE_REVISIONS.map((r) => [r.title, r.before, r.after]),
        theme: 'grid',
        headStyles: { fillColor: [15, 23, 42] },
        styles: { fontSize: 8.5 },
      });

      // PAGE 5: Testing & Validation Table
      doc.addPage();
      addHeaderFooter(5);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(15, 23, 42);
      doc.text('5. Testing & Validation Results', 14, 22);

      autoTable(doc, {
        startY: 28,
        head: [['ID', 'Scenario', 'Provenance', 'ADC', 'Hold', 'Exp', 'Act', 'Status']],
        body: testCycles.slice(0, 20).map((t) => [
          t.id,
          t.scenario,
          t.source === 'LOGBOOK_RECORD' ? 'Logbook' : 'Simulation',
          t.adcInput,
          `${t.holdDurationSec}s`,
          t.expectedOutput,
          t.actualOutput,
          t.status,
        ]),
        theme: 'striped',
        headStyles: { fillColor: [16, 185, 129] },
        styles: { fontSize: 8 },
      });

      // PAGE 6: Telemetry, Fault History & Conclusion
      doc.addPage();
      addHeaderFooter(6);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(15, 23, 42);
      doc.text('6. Simulated Telemetry, Fault History & Conclusion', 14, 22);

      autoTable(doc, {
        startY: 28,
        head: [['Sample ID', 'Time', 'ADC', 'Voltage', 'Relay', 'Mode', 'Source']],
        body: telemetryHistory.slice(-10).map((t) => [
          t.id,
          t.timeLabel || t.timestamp.slice(11, 16),
          t.adc,
          `${t.voltage}V`,
          t.relayState,
          t.mode,
          'SIMULATION',
        ]),
        theme: 'grid',
        headStyles: { fillColor: [14, 116, 144] },
        styles: { fontSize: 8 },
      });

      const afterTelemetryY = doc.lastAutoTable.finalY + 10;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text('Conclusion', 14, afterTelemetryY);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(51, 65, 85);
      doc.text(
        'The Automatic Street Light System prototype built on Arduino Uno, LDR (A0), 5V Relay (D2), and an anti-glare optical hood successfully eliminates daytime electricity wastage and suppresses false switching under transient light spikes using a 400–750 ADC hysteresis band and 3-second stability delay. Future multi-pole smart-city expansions (PIR dimming and telemetry) provide a scalable path for municipal corridors.',
        14,
        afterTelemetryY + 7,
        { maxWidth: pageW - 28 }
      );

      doc.save('LUMINA_GRID_OS_VTU_1BIDTL158_Report.pdf');
      setPdfMessage('Formal academic PDF report downloaded.');
    } catch (err) {
      setPdfMessage(`PDF generation failed: ${err?.message || 'Unknown error'}`);
    } finally {
      setGeneratingPdf(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + Export Actions */}
      <div className="navy-instrument rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 print-surface">
        <div>
          <div className="text-xs font-mono text-sky-300">
            FACULTY EVALUATION DOSSIER · {PROJECT_INFO.courseCode}
          </div>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
            Reports &amp; Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            {PROJECT_INFO.institution} · {PROJECT_INFO.university}
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportTestsCsv}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#061026] hover:border-sky-400/60 px-3.5 py-2.5 text-xs font-medium text-slate-200 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5 text-sky-400" />
            <span>Export Test Results CSV</span>
          </button>

          <button
            type="button"
            onClick={handleExportTelemetryCsv}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#061026] hover:border-emerald-400/60 px-3.5 py-2.5 text-xs font-medium text-slate-200 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5 text-emerald-400" />
            <span>Export Telemetry CSV</span>
          </button>

          <button
            type="button"
            disabled={generatingPdf}
            onClick={handleGeneratePdf}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1D63ED] hover:bg-blue-500 disabled:opacity-50 text-white font-semibold px-4 py-2.5 text-xs whitespace-nowrap"
          >
            <FileDown className="h-4 w-4" />
            <span>{generatingPdf ? 'Building PDF...' : 'Generate PDF Project Report'}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#061026] hover:border-white/35 px-3.5 py-2.5 text-xs font-medium text-slate-200 whitespace-nowrap"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {pdfMessage && (
        <div className="no-print rounded-xl border border-emerald-300 bg-emerald-50 dark:border-emerald-500/35 dark:bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-800 dark:text-emerald-200">
          {pdfMessage}
        </div>
      )}

      {/* Academic Report Overview & Performance Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 surface-card rounded-2xl p-6 space-y-4 print-surface">
          <h2 className="font-display text-lg font-bold flex items-center gap-2">
            <FileText className="h-4 w-4 text-blue-600 dark:text-sky-400" />
            <span>Project &amp; Institution Summary</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="surface-subcard rounded-xl p-3">
              <div className="text-slate-500 dark:text-slate-400">Project Title</div>
              <div className="mt-1 font-semibold">{PROJECT_INFO.projectTitle}</div>
            </div>
            <div className="surface-subcard rounded-xl p-3">
              <div className="text-slate-500 dark:text-slate-400">Course &amp; University</div>
              <div className="mt-1 font-semibold text-blue-600 dark:text-sky-300">
                {PROJECT_INFO.courseCode}
              </div>
            </div>
            <div className="surface-subcard rounded-xl p-3">
              <div className="text-slate-500 dark:text-slate-400">Physical Prototype Chain</div>
              <div className="mt-1 font-mono">{PROJECT_INFO.prototypeArchitecture}</div>
            </div>
            <div className="surface-subcard rounded-xl p-3">
              <div className="text-slate-500 dark:text-slate-400">Validation Summary</div>
              <div className="mt-1 font-mono font-semibold text-emerald-600 dark:text-emerald-300 tabular-nums">
                {testStats.passed}/{testStats.total} Passed ({testStats.logbookCount} Logbook + {testStats.simCount} Sim)
              </div>
            </div>
          </div>

          <div className="surface-subcard rounded-xl p-4 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
            <div className="font-semibold text-slate-900 dark:text-white">
              Problem Statement (Stage 02 Define)
            </div>
            <p>{PROBLEM_TREE.problemStatement}</p>
          </div>
        </div>

        <div className="lg:col-span-5 navy-instrument rounded-2xl p-6 print-surface">
          <div className="text-xs font-mono text-sky-300">SIMULATED TELEMETRY DISTRIBUTION</div>
          <h2 className="mt-0.5 font-display text-lg font-bold text-white mb-3">
            Recorded ADC Samples by Zone
          </h2>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={telemetrySummary} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
                <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#07122b',
                    borderColor: 'rgba(56,189,248,0.35)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#fff',
                  }}
                />
                <Bar dataKey="count" name="Samples" fill="#38bdf8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Prototype Photos + BOM + Fault & Relay Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="surface-card rounded-2xl overflow-hidden print-surface">
          <img
            src={PROJECT_ASSETS.fieldVisit}
            alt="Field visit survey at Nandeshwara Layout and Swatantra Nagar"
            referrerPolicy="no-referrer"
            className="h-44 w-full object-cover"
          />
          <div className="p-4 text-xs">
            <div className="font-mono font-semibold text-blue-600 dark:text-sky-300">
              STAGE 01 · FIELD VISIT
            </div>
            <div className="mt-1 font-semibold">Nandeshwara Layout / Swatantra Nagar</div>
          </div>
        </div>

        <div className="surface-card rounded-2xl overflow-hidden print-surface">
          <img
            src={PROJECT_ASSETS.prototypeRig}
            alt="Arduino Uno prototype rig with LDR hood and 5V relay"
            referrerPolicy="no-referrer"
            className="h-44 w-full object-cover"
          />
          <div className="p-4 text-xs">
            <div className="font-mono font-semibold text-emerald-600 dark:text-emerald-300">
              STAGE 04 · PROTOTYPE BUILD
            </div>
            <div className="mt-1 font-semibold">Arduino + LDR Hood + Relay + Pole</div>
          </div>
        </div>

        <div className="surface-card rounded-2xl overflow-hidden print-surface">
          <img
            src={PROJECT_ASSETS.prototypeBench}
            alt="Bench testing with multimeter and enclosed electronics base box"
            referrerPolicy="no-referrer"
            className="h-44 w-full object-cover"
          />
          <div className="p-4 text-xs">
            <div className="font-mono font-semibold text-amber-600 dark:text-amber-300">
              STAGE 05 · BENCH VALIDATION
            </div>
            <div className="mt-1 font-semibold">Base Box &amp; Multimeter Calibration</div>
          </div>
        </div>
      </div>

      {/* Components, Ideation Summary & Fault History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="surface-card rounded-2xl p-6 space-y-3 print-surface">
          <h3 className="font-display text-base font-bold">Prototype Components &amp; Revisions</h3>
          <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
            {PROTOTYPE_COMPONENTS.map((c) => (
              <li
                key={c.name}
                className="flex justify-between gap-2 border-b border-slate-200 dark:border-slate-800/70 pb-1.5"
              >
                <span className="font-medium text-slate-900 dark:text-white">{c.name}</span>
                <span className="font-mono text-blue-600 dark:text-sky-300 shrink-0">{c.pin}</span>
              </li>
            ))}
          </ul>
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800/80 space-y-1.5">
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              KEY REVISIONS
            </div>
            {PROTOTYPE_REVISIONS.map((rev) => (
              <div key={rev.id} className="text-xs text-slate-600 dark:text-slate-300">
                <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-300 mr-1.5">
                  {rev.id}:
                </span>
                <strong className="text-slate-900 dark:text-white">{rev.title}</strong> — {rev.impact}
              </div>
            ))}
          </div>
        </div>

        <div className="surface-card rounded-2xl p-6 space-y-3 print-surface">
          <h3 className="font-display text-base font-bold">
            Relay Switches &amp; Conceptual Fault History
          </h3>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {relayHistory.length} relay transitions logged · {tickets.length} fault tickets tracked
          </div>
          <div className="space-y-2 max-h-48 overflow-y-auto text-xs">
            {tickets.map((t) => (
              <div
                key={t.id}
                className="surface-subcard rounded-xl p-3 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="font-mono font-semibold">
                    {t.id} · {t.poleId} — {t.type}
                  </div>
                  <div className="text-slate-500 dark:text-slate-400">{t.notes}</div>
                </div>
                <span className="font-mono font-semibold text-blue-600 dark:text-sky-300 shrink-0">
                  {t.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
