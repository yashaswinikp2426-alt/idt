import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Cpu,
  FlaskConical,
  GitBranch,
  Lightbulb,
  MapPin,
  Search,
  Users,
  Wrench,
} from 'lucide-react';
import { useLumina } from '../context/LuminaContext';
import {
  IDEATION_CONCEPTS,
  PROBLEM_TREE,
  PROJECT_ASSETS,
  PROJECT_INFO,
  PROTOTYPE_COMPONENTS,
  PROTOTYPE_REVISIONS,
  STAKEHOLDER_INTERVIEWS,
} from '../data/projectData';

const STAGES = [
  { id: 1, code: 'STAGE 01', label: 'Empathize', icon: Users },
  { id: 2, code: 'STAGE 02', label: 'Define', icon: GitBranch },
  { id: 3, code: 'STAGE 03', label: 'Ideate', icon: Lightbulb },
  { id: 4, code: 'STAGE 04', label: 'Prototype', icon: Wrench },
  { id: 5, code: 'STAGE 05', label: 'Testing & Validation', icon: FlaskConical },
];

export default function DesignThinkingModule() {
  const { testCycles } = useLumina();
  const [activeStage, setActiveStage] = useState(1);
  const [interviewCategory, setInterviewCategory] = useState('All');
  const [interviewQuery, setInterviewQuery] = useState('');
  const [revisionView, setRevisionView] = useState('after');

  const categories = useMemo(() => {
    const set = new Set(STAKEHOLDER_INTERVIEWS.map((i) => i.category));
    return ['All', ...Array.from(set)];
  }, []);

  const filteredInterviews = useMemo(() => {
    return STAKEHOLDER_INTERVIEWS.filter((item) => {
      const catMatch = interviewCategory === 'All' || item.category === interviewCategory;
      const q = interviewQuery.trim().toLowerCase();
      const qMatch =
        !q ||
        item.stakeholder.toLowerCase().includes(q) ||
        item.question.toLowerCase().includes(q) ||
        item.observation.toLowerCase().includes(q) ||
        item.challenge.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [interviewCategory, interviewQuery]);

  const logbookTests = useMemo(
    () => testCycles.filter((t) => t.source === 'LOGBOOK_RECORD'),
    [testCycles]
  );

  return (
    <div className="space-y-6">
      {/* Header & Stage Stepper */}
      <div className="navy-instrument rounded-2xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-mono text-sky-300">
              {PROJECT_INFO.courseCode} · {PROJECT_INFO.institution}
            </div>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
              Design Thinking Process Documentation
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Five-stage engineering methodology from field empathy at {PROJECT_INFO.fieldLocation} to validated Arduino + LDR + Relay prototype.
            </p>
          </div>
          <div className="text-xs font-mono text-slate-300 tabular-nums">
            Stage {activeStage} of 5
          </div>
        </div>

        {/* 5-Stage Interactive Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {STAGES.map((st) => {
            const Icon = st.icon;
            const active = activeStage === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setActiveStage(st.id)}
                className={`rounded-xl border p-3 text-left transition-all ${
                  st.id === 5 ? 'col-span-2 sm:col-span-1' : ''
                } ${
                  active
                    ? 'border-blue-400 bg-[#1D63ED] text-white shadow-[0_8px_20px_-6px_rgba(29,99,237,0.65)]'
                    : 'border-white/10 bg-[#061026] text-slate-300 hover:text-white hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className={active ? 'text-blue-100' : 'text-slate-400'}>{st.code}</span>
                  <Icon className={`h-4 w-4 ${active ? 'text-white' : 'text-slate-400'}`} />
                </div>
                <div className="mt-1 font-display text-sm font-semibold truncate">{st.label}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* STAGE 01: EMPATHIZE */}
      {activeStage === 1 && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 surface-card rounded-2xl p-6 space-y-4">
              <div className="text-xs font-mono text-blue-600 dark:text-sky-300 flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" />
                <span>STAGE 01 · FIELD EXPLORATION</span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold">
                Nandeshwara Layout &amp; Swatantra Nagar Field Visit
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Our team conducted on-ground field observations and structured interviews with 10 local stakeholders across Nandeshwara Layout and Swatantra Nagar to understand real-world street lighting failures, manual feeder delays, and pedestrian safety concerns.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="surface-subcard rounded-xl p-3.5">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Stakeholders Interviewed</div>
                  <div className="mt-1 font-mono text-xl font-bold tabular-nums">10</div>
                </div>
                <div className="surface-subcard rounded-xl p-3.5">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Primary Field Zones</div>
                  <div className="mt-1 font-mono text-sm font-semibold text-blue-600 dark:text-sky-300">
                    Nandeshwara &amp; Swatantra Nagar
                  </div>
                </div>
                <div className="surface-subcard rounded-xl p-3.5">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Key Finding</div>
                  <div className="mt-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
                    Daytime burn waste &amp; late dusk switching
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 surface-card rounded-2xl overflow-hidden relative min-h-[240px]">
              <img
                src={PROJECT_ASSETS.fieldVisit}
                alt="Field visit streetscape at Nandeshwara Layout and Swatantra Nagar at dusk"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050c1d]/95 via-[#050c1d]/45 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-xs">
                <div className="font-mono text-sky-300">FIELD PHOTOGRAPH · BENGALURU</div>
                <div className="mt-0.5 text-sm font-semibold text-white">
                  Nandeshwara Layout / Swatantra Nagar Dusk Audit
                </div>
                <p className="mt-1 text-slate-200">
                  Manual feeder switching leaves intersections unlit during early dusk and lit past 9:00 AM.
                </p>
              </div>
            </div>
          </div>

          {/* Filterable 10 Stakeholder Interviews */}
          <div className="surface-card rounded-2xl p-6 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold">
                  10 Stakeholder Interviews (Field Log)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  BESCOM personnel, residents, pedestrians, shopkeepers, and commuters
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={interviewQuery}
                    onChange={(e) => setInterviewQuery(e.target.value)}
                    placeholder="Search interviews..."
                    className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setInterviewCategory(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors border ${
                    interviewCategory === cat
                      ? 'bg-[#1D63ED] text-white border-[#1D63ED]'
                      : 'bg-slate-100 dark:bg-slate-900/80 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {filteredInterviews.length === 0 ? (
              <div className="surface-subcard rounded-xl p-6 text-center text-sm text-slate-500 dark:text-slate-400">
                No stakeholder interviews match your search filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredInterviews.map((item) => (
                  <div
                    key={item.id}
                    className="surface-subcard rounded-xl p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold text-blue-600 dark:text-sky-300">
                        {item.id}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {item.category} · {item.location}
                      </span>
                    </div>
                    <h4 className="font-display text-base font-bold">
                      {item.stakeholder}
                    </h4>
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      <strong className="text-slate-900 dark:text-slate-100">Question:</strong>{' '}
                      {item.question}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      <strong className="text-slate-900 dark:text-slate-100">Observation:</strong>{' '}
                      {item.observation}
                    </div>
                    <div className="text-xs text-amber-800 dark:text-amber-200 pt-1.5 border-t border-slate-200 dark:border-slate-800/80">
                      <strong>Challenge:</strong> {item.challenge}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* STAGE 02: DEFINE */}
      {activeStage === 2 && (
        <div className="space-y-6">
          <div className="surface-card rounded-2xl border-amber-300 dark:border-amber-500/40 bg-amber-50/60 dark:bg-amber-500/5 p-6">
            <div className="text-xs font-mono font-semibold text-amber-700 dark:text-amber-300">
              STAGE 02 · FORMAL PROBLEM STATEMENT
            </div>
            <h2 className="mt-2 font-display text-xl sm:text-2xl font-bold">
              “{PROBLEM_TREE.problemStatement}”
            </h2>
          </div>

          {/* Interactive Problem Tree Diagram */}
          <div className="surface-card rounded-2xl p-6 space-y-6">
            <div>
              <h3 className="font-display text-lg font-bold">Problem Tree Analysis</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Structured causal breakdown linking field root causes to municipal &amp; community effects
              </p>
            </div>

            {/* Effects (Branches) */}
            <div className="space-y-2">
              <div className="text-xs font-mono font-semibold text-rose-600 dark:text-rose-300">
                EFFECTS (CONSEQUENCES)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {PROBLEM_TREE.effects.map((eff, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-rose-200 dark:border-rose-500/35 bg-rose-50 dark:bg-rose-500/10 p-3.5 text-xs text-rose-950 dark:text-slate-200 leading-relaxed"
                  >
                    {eff}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-center">
              <div className="h-6 w-px bg-slate-300 dark:bg-slate-600" />
            </div>

            {/* Core Problem (Trunk) */}
            <div className="rounded-2xl border border-amber-300 dark:border-amber-400/50 bg-amber-50 dark:bg-amber-500/10 p-5 text-center max-w-3xl mx-auto">
              <div className="text-xs font-mono font-semibold text-amber-700 dark:text-amber-300">
                CORE PROBLEM
              </div>
              <div className="mt-1 font-display text-lg font-bold">
                {PROBLEM_TREE.coreProblem}
              </div>
            </div>

            <div className="flex justify-center">
              <div className="h-6 w-px bg-slate-300 dark:bg-slate-600" />
            </div>

            {/* Root Causes */}
            <div className="space-y-2">
              <div className="text-xs font-mono font-semibold text-blue-600 dark:text-sky-300">
                ROOT CAUSES
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {PROBLEM_TREE.rootCauses.map((rc, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-blue-200 dark:border-sky-500/35 bg-blue-50 dark:bg-sky-500/10 p-3.5 text-xs text-slate-800 dark:text-slate-200 leading-relaxed"
                  >
                    {rc}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* User Pain Points */}
          <div className="surface-card rounded-2xl p-6 space-y-3">
            <h3 className="font-display text-lg font-bold">Key User Pain Points</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {PROBLEM_TREE.userPainPoints.map((pt, idx) => (
                <div
                  key={idx}
                  className="surface-subcard rounded-xl p-4 text-sm text-slate-700 dark:text-slate-300"
                >
                  <span className="font-mono text-xs font-bold text-blue-600 dark:text-sky-300 mr-2">
                    0{idx + 1}.
                  </span>
                  {pt}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* STAGE 03: IDEATE */}
      {activeStage === 3 && (
        <div className="space-y-6">
          <div className="surface-card rounded-2xl border-emerald-300 dark:border-emerald-500/40 bg-emerald-50/70 dark:bg-emerald-500/10 p-6 space-y-2">
            <div className="text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-300">
              STAGE 03 · SELECTED PROTOTYPE ARCHITECTURE
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold">
              Idea #2 Selected: Arduino + LDR + 5V Relay
            </h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              Out of eleven brainstormed approaches, <strong>Arduino + LDR + 5V Relay</strong> was chosen for its optimal balance of <strong>simplicity</strong>, <strong>affordability</strong>, and <strong>readily available lab components</strong>, while permitting programmable thresholds (&lt;400 ON, &gt;750 OFF) and a 3-second stability delay to eliminate relay chatter.
            </p>
          </div>

          <div className="surface-card rounded-2xl p-6 space-y-4">
            <h3 className="font-display text-lg font-bold">
              All 11 Brainstormed Concepts &amp; Selection Matrix
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {IDEATION_CONCEPTS.map((idea) => (
                <div
                  key={idea.id}
                  className={`rounded-xl border p-4 space-y-2 transition-all ${
                    idea.selected
                      ? 'border-emerald-400 bg-emerald-50/80 dark:border-emerald-400/70 dark:bg-emerald-500/10 shadow-[0_4px_20px_-10px_rgba(16,185,129,0.35)]'
                      : 'surface-subcard'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-bold text-blue-600 dark:text-sky-300">
                      #{String(idea.id).padStart(2, '0')} · {idea.category}
                    </span>
                    <span className="font-mono text-slate-500 dark:text-slate-400">{idea.cost}</span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-display text-base font-bold">
                      {idea.title}
                    </h4>
                    {idea.selected && (
                      <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="h-4 w-4" />
                        Selected
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {idea.verdict}
                  </p>

                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800/80 flex flex-wrap items-center gap-4 text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>Simplicity: {idea.simplicity}/5</span>
                    <span>Affordability: {idea.affordability}/5</span>
                    <span>Availability: {idea.availability}/5</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* STAGE 04: PROTOTYPE */}
      {activeStage === 4 && (
        <div className="space-y-6">
          {/* Circuit Architecture + Components */}
          <div className="surface-card rounded-2xl p-6 space-y-5">
            <div>
              <div className="text-xs font-mono text-blue-600 dark:text-sky-300">
                STAGE 04 · HARDWARE BUILD
              </div>
              <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold">
                Prototype Architecture &amp; Physical Construction
              </h2>
            </div>

            {/* Block Circuit Diagram (Always Navy Instrument Panel) */}
            <div className="navy-instrument rounded-xl p-5">
              <div className="text-xs font-mono text-sky-300 mb-3">CIRCUIT SIGNAL FLOW</div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center text-center">
                <div className="rounded-xl border border-amber-400/35 bg-[#061026] p-3">
                  <div className="font-mono text-xs text-amber-300">INPUT STAGE</div>
                  <div className="font-display text-sm font-bold text-white mt-1">
                    LDR + 10kΩ Divider
                  </div>
                  <div className="text-[11px] font-mono text-slate-400 mt-0.5">Pin A0 (0–1023)</div>
                </div>
                <div className="rounded-xl border border-blue-400/35 bg-[#061026] p-3">
                  <div className="font-mono text-xs text-sky-300">CONTROLLER</div>
                  <div className="font-display text-sm font-bold text-white mt-1">
                    Arduino Uno Rev3
                  </div>
                  <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                    Hysteresis + 3s Timer
                  </div>
                </div>
                <div className="rounded-xl border border-indigo-400/35 bg-[#061026] p-3">
                  <div className="font-mono text-xs text-indigo-300">ACTUATOR</div>
                  <div className="font-display text-sm font-bold text-white mt-1">
                    5V Relay Module
                  </div>
                  <div className="text-[11px] font-mono text-slate-400 mt-0.5">Digital Pin D2</div>
                </div>
                <div className="rounded-xl border border-emerald-400/35 bg-[#061026] p-3">
                  <div className="font-mono text-xs text-emerald-300">OUTPUT LOAD</div>
                  <div className="font-display text-sm font-bold text-white mt-1">
                    Streetlight LED
                  </div>
                  <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                    Cardboard Pole Head
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {PROTOTYPE_COMPONENTS.map((comp) => (
                <div key={comp.name} className="surface-subcard rounded-xl p-4 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono text-blue-600 dark:text-sky-300">
                    <span>{comp.pin}</span>
                    <Cpu className="h-3.5 w-3.5" />
                  </div>
                  <h4 className="font-display text-sm font-bold">{comp.name}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {comp.role}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Prototype Photographs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="surface-card rounded-2xl overflow-hidden">
              <div className="h-56 overflow-hidden">
                <img
                  src={PROJECT_ASSETS.prototypeRig}
                  alt="Arduino Uno, LDR anti-glare hood, 5V relay, and cardboard streetlight pole"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-4 space-y-1">
                <div className="text-xs font-mono text-blue-600 dark:text-sky-300">
                  PROTOTYPE BUILD · RIG VIEW
                </div>
                <h4 className="font-display text-base font-bold">
                  Cardboard Pole, Base Box &amp; Angled LDR Hood
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Shows the Arduino Uno wired to the 5V relay module, angled black LDR hood, and scale cardboard streetlamp mounted on an enclosed base box.
                </p>
              </div>
            </div>

            <div className="surface-card rounded-2xl overflow-hidden">
              <div className="h-56 overflow-hidden">
                <img
                  src={PROJECT_ASSETS.prototypeBench}
                  alt="Prototype under bench calibration testing with multimeter"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-4 space-y-1">
                <div className="text-xs font-mono text-emerald-600 dark:text-emerald-300">
                  BENCH CALIBRATION · LAB VIEW
                </div>
                <h4 className="font-display text-base font-bold">
                  Enclosed Electronics Box &amp; Bench Verification
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Bench verification confirming clean relay switching, enclosed wiring protection, and stable LED illumination during dusk simulation.
                </p>
              </div>
            </div>
          </div>

          {/* Before & After Revisions */}
          <div className="surface-card rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold">
                  Before-and-After Engineering Revisions
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Iterative improvements driven by bench testing observations
                </p>
              </div>

              <div className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setRevisionView('before')}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium ${
                    revisionView === 'before'
                      ? 'bg-rose-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Before Revision
                </button>
                <button
                  type="button"
                  onClick={() => setRevisionView('after')}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium ${
                    revisionView === 'after'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  After Revision
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {PROTOTYPE_REVISIONS.map((rev) => (
                <div key={rev.id} className="surface-subcard rounded-xl p-4 space-y-2">
                  <div className="text-xs font-mono text-blue-600 dark:text-sky-300">{rev.id}</div>
                  <h4 className="font-display text-base font-bold">{rev.title}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {revisionView === 'before' ? rev.before : rev.after}
                  </p>
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800/80 text-[11px] font-mono text-emerald-700 dark:text-emerald-300">
                    Impact: {rev.impact}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* STAGE 05: TESTING & VALIDATION */}
      {activeStage === 5 && (
        <div className="space-y-6">
          <div className="surface-card rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-300">
                STAGE 05 · DOCUMENTED PROTOTYPE VALIDATION
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold">
                Testing Procedure &amp; Documented Logbook Results
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {logbookTests.length} documented lab logbook tests verified expected vs actual relay switching under bright daylight, dusk, night, transition hysteresis, and transient light spikes.
              </p>
            </div>
            <Link
              to="/testing-lab"
              className="inline-flex items-center gap-2 rounded-xl bg-[#1D63ED] hover:bg-blue-500 text-white font-semibold px-4 py-2.5 text-xs whitespace-nowrap shrink-0"
            >
              <FlaskConical className="h-4 w-4" />
              <span>Open Interactive Testing Lab</span>
            </Link>
          </div>

          <div className="surface-card rounded-2xl p-6 overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-mono">
                  <th className="py-3 pr-4">Test ID</th>
                  <th className="py-3 pr-4">Scenario &amp; Test Name</th>
                  <th className="py-3 pr-4 text-right">ADC Input</th>
                  <th className="py-3 pr-4">Hold</th>
                  <th className="py-3 pr-4">Expected</th>
                  <th className="py-3 pr-4">Actual</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/70">
                {logbookTests.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                    <td className="py-3 pr-4 font-mono font-semibold text-blue-600 dark:text-sky-300">
                      {t.id}
                    </td>
                    <td className="py-3 pr-4">
                      <div className="font-semibold">{t.name}</div>
                      <div className="text-slate-500 dark:text-slate-400">{t.notes}</div>
                    </td>
                    <td className="py-3 pr-4 text-right font-mono tabular-nums">{t.adcInput}</td>
                    <td className="py-3 pr-4 font-mono tabular-nums">{t.holdDurationSec}s</td>
                    <td className="py-3 pr-4 font-mono">{t.expectedOutput}</td>
                    <td className="py-3 pr-4 font-mono font-semibold">{t.actualOutput}</td>
                    <td className="py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                      {t.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Stage Footer Navigation */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          disabled={activeStage === 1}
          onClick={() => setActiveStage((s) => Math.max(1, s - 1))}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-blue-500 disabled:opacity-40"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Previous Stage</span>
        </button>

        <button
          type="button"
          disabled={activeStage === 5}
          onClick={() => setActiveStage((s) => Math.min(5, s + 1))}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1D63ED] hover:bg-blue-500 px-4 py-2 text-xs font-semibold text-white disabled:opacity-40"
        >
          <span>Next Stage</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
