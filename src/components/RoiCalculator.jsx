import React, { useMemo, useState } from 'react';
import {
  Calculator,
  CheckCircle2,
  Clock,
  IndianRupee,
  Leaf,
  TrendingUp,
  Wrench,
  Zap,
} from 'lucide-react';

const PRESETS = [
  { label: 'SEACET Campus Loop', poles: 25, wattage: 80, tariff: 8 },
  { label: 'K.R. Puram Pilot (Benchmark)', poles: 100, wattage: 120, tariff: 8 },
  { label: 'NH-75 Arterial Corridor', poles: 500, wattage: 150, tariff: 9 },
];

const BOM_ITEMS = [
  { part: 'HC-SR501 Dual-Element PIR Module', cost: 85 },
  { part: 'GL5528 LDR + Opaque Anti-Glare Hood', cost: 35 },
  { part: 'MOSFET / Triac PWM Dimming Stage', cost: 110 },
  { part: 'Microcontroller Node Share & PCB', cost: 145 },
  { part: 'IP65 Weatherproof Junction & Wiring', cost: 60 },
];

function formatInr(amount) {
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(2)} Lakhs`;
  }
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export default function RoiCalculator() {
  const [poles, setPoles] = useState(100);
  const [wattage, setWattage] = useState(120);
  const [tariff, setTariff] = useState(8);

  const metrics = useMemo(() => {
    const hoursPerNight = 12;
    const manualDailyKwh = (poles * wattage * hoursPerNight) / 1000;
    const ldrOnlyDailyKwh = manualDailyKwh * 0.75; // 25% savings
    const luminaDailyKwh = manualDailyKwh * 0.35; // ~65% savings
    const dailySavedKwh = manualDailyKwh - luminaDailyKwh;
    const annualSavedKwh = dailySavedKwh * 365;
    const annualSavingsInr = annualSavedKwh * tariff;
    const retrofitCostPerPole = 435;
    const totalCapex = poles * retrofitCostPerPole;
    const paybackDays = Math.max(1, Math.round((totalCapex / annualSavingsInr) * 365));
    const paybackMonths = (paybackDays / 30.4).toFixed(1);
    const fiveYearNetSavings = annualSavingsInr * 5 - totalCapex;
    const co2TonnesPerYear = (annualSavedKwh * 0.82) / 1000;

    return {
      manualDailyKwh,
      ldrOnlyDailyKwh,
      luminaDailyKwh,
      dailySavedKwh,
      annualSavedKwh,
      annualSavingsInr,
      totalCapex,
      paybackDays,
      paybackMonths,
      fiveYearNetSavings,
      co2TonnesPerYear,
    };
  }, [poles, wattage, tariff]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="navy-instrument rounded-2xl p-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/35 bg-sky-500/15 px-3 py-1 text-[11px] font-mono uppercase tracking-wider text-sky-300">
            <Calculator className="h-3.5 w-3.5" />
            Techno-Economic Retrofit Model
          </div>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            BESCOM Corridor ROI &amp; Payback Calculator
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Model deployment economics at <span className="font-mono text-amber-300">₹435/pole</span> retrofit cost across urban arterial corridors.
          </p>
        </div>

        {/* Presets */}
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => {
            const active =
              poles === preset.poles &&
              wattage === preset.wattage &&
              tariff === preset.tariff;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setPoles(preset.poles);
                  setWattage(preset.wattage);
                  setTariff(preset.tariff);
                }}
                className={`rounded-xl px-3 py-2 text-xs font-mono border transition-all ${
                  active
                    ? 'border-blue-400 bg-[#1D63ED] text-white'
                    : 'border-white/15 bg-[#061026] text-slate-300 hover:border-white/35'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Sliders + Live Output Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input Parameters Card */}
        <div className="lg:col-span-5 surface-card rounded-3xl p-6 space-y-6">
          <div>
            <h2 className="font-display text-lg font-bold">Corridor Parameters</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Adjust scale, luminaire wattage, and BESCOM energy tariff.
            </p>
          </div>

          {/* Slider 1: Number of Poles */}
          <div className="surface-subcard rounded-2xl p-4">
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="roi-poles" className="text-xs font-mono uppercase text-slate-600 dark:text-slate-300">
                Number of Street Poles
              </label>
              <span className="font-mono text-lg font-bold text-amber-600 dark:text-amber-300 tabular-nums">
                {poles} Poles
              </span>
            </div>
            <input
              id="roi-poles"
              type="range"
              min={10}
              max={500}
              step={5}
              value={poles}
              onChange={(e) => setPoles(Number(e.target.value))}
              className="w-full lumina-slider"
            />
            <div className="mt-1.5 flex justify-between text-[11px] font-mono text-slate-500">
              <span>10 Poles</span>
              <span>250 Poles</span>
              <span>500 Poles</span>
            </div>
          </div>

          {/* Slider 2: Lamp Wattage */}
          <div className="surface-subcard rounded-2xl p-4">
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="roi-wattage" className="text-xs font-mono uppercase text-slate-600 dark:text-slate-300">
                Lamp Wattage (Per Pole)
              </label>
              <span className="font-mono text-lg font-bold text-emerald-600 dark:text-emerald-300 tabular-nums">
                {wattage} W
              </span>
            </div>
            <input
              id="roi-wattage"
              type="range"
              min={40}
              max={250}
              step={10}
              value={wattage}
              onChange={(e) => setWattage(Number(e.target.value))}
              className="w-full lumina-slider"
            />
            <div className="mt-1.5 flex justify-between text-[11px] font-mono text-slate-500">
              <span>40W LED</span>
              <span>120W Highway</span>
              <span>250W Mast</span>
            </div>
          </div>

          {/* Slider 3: Electricity Tariff */}
          <div className="surface-subcard rounded-2xl p-4">
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="roi-tariff" className="text-xs font-mono uppercase text-slate-600 dark:text-slate-300">
                Electricity Tariff
              </label>
              <span className="font-mono text-lg font-bold text-blue-600 dark:text-sky-300 tabular-nums">
                ₹{tariff} / kWh
              </span>
            </div>
            <input
              id="roi-tariff"
              type="range"
              min={5}
              max={12}
              step={0.5}
              value={tariff}
              onChange={(e) => setTariff(Number(e.target.value))}
              className="w-full lumina-slider"
            />
            <div className="mt-1.5 flex justify-between text-[11px] font-mono text-slate-500">
              <span>₹5 / kWh</span>
              <span>₹8 / kWh</span>
              <span>₹12 / kWh</span>
            </div>
          </div>
        </div>

        {/* Live Output & Financial Projections */}
        <div className="lg:col-span-7 space-y-6">
          {/* 4 Live Computed Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="surface-card rounded-2xl border-emerald-300 dark:border-emerald-500/35 p-5">
              <div className="flex items-center justify-between text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-300">
                <span>ANNUAL ELECTRICITY SAVINGS</span>
                <IndianRupee className="h-4 w-4" />
              </div>
              <div className="mt-2 font-display text-3xl font-bold tabular-nums">
                {formatInr(metrics.annualSavingsInr)}
                <span className="text-sm font-normal text-emerald-600 dark:text-emerald-300"> / yr</span>
              </div>
              <div className="mt-1.5 text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                {Math.round(metrics.annualSavedKwh).toLocaleString('en-IN')} kWh saved annually
              </div>
            </div>

            <div className="surface-card rounded-2xl border-amber-300 dark:border-amber-500/35 p-5">
              <div className="flex items-center justify-between text-xs font-mono font-semibold text-amber-700 dark:text-amber-300">
                <span>RETROFIT CAPEX &amp; PAYBACK</span>
                <Clock className="h-4 w-4" />
              </div>
              <div className="mt-2 font-display text-3xl font-bold tabular-nums">
                {metrics.paybackMonths} Months
              </div>
              <div className="mt-1.5 text-xs font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                Capex: {formatInr(metrics.totalCapex)} (~{metrics.paybackDays} days breakeven)
              </div>
            </div>

            <div className="surface-card rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs font-mono font-semibold text-blue-600 dark:text-sky-300">
                <span>5-YEAR NET ROI GAIN</span>
                <TrendingUp className="h-4 w-4" />
              </div>
              <div className="mt-2 font-display text-3xl font-bold tabular-nums">
                {formatInr(metrics.fiveYearNetSavings)}
              </div>
              <div className="mt-1.5 text-xs font-mono text-slate-500 dark:text-slate-400">
                After deducting ₹435/pole hardware cost
              </div>
            </div>

            <div className="surface-card rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-300">
                <span>ANNUAL CO₂ REDUCTION</span>
                <Leaf className="h-4 w-4" />
              </div>
              <div className="mt-2 font-display text-3xl font-bold tabular-nums">
                {metrics.co2TonnesPerYear.toFixed(1)} Tonnes
              </div>
              <div className="mt-1.5 text-xs font-mono text-slate-500 dark:text-slate-400">
                CEA India Grid factor (0.82 kg CO₂/kWh)
              </div>
            </div>
          </div>

          {/* Daily Load Comparison + BOM Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Daily Energy Breakdown */}
            <div className="surface-card rounded-2xl p-5">
              <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase text-amber-700 dark:text-amber-300 mb-3">
                <Zap className="h-4 w-4" />
                Daily Energy Profile (12h Night)
              </div>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span className="text-slate-600 dark:text-slate-300">Manual Switching</span>
                    <span className="text-rose-600 dark:text-rose-300 font-semibold tabular-nums">
                      {metrics.manualDailyKwh.toFixed(1)} kWh
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-900 overflow-hidden">
                    <div className="h-full w-full bg-rose-500 rounded-full" />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span className="text-slate-600 dark:text-slate-300">LDR-Only Dusk-Dawn</span>
                    <span className="text-amber-600 dark:text-amber-300 font-semibold tabular-nums">
                      {metrics.ldrOnlyDailyKwh.toFixed(1)} kWh
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-900 overflow-hidden">
                    <div className="h-full w-3/4 bg-amber-500 rounded-full" />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span className="font-semibold">LUMINA Dual LDR+PIR</span>
                    <span className="text-emerald-600 dark:text-emerald-300 font-bold tabular-nums">
                      {metrics.luminaDailyKwh.toFixed(1)} kWh
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-900 overflow-hidden">
                    <div className="h-full w-[35%] bg-emerald-500 rounded-full" />
                  </div>
                </div>
              </div>
            </div>

            {/* Hardware BOM per Pole */}
            <div className="surface-card rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs font-mono font-semibold uppercase text-emerald-700 dark:text-emerald-300 mb-3">
                <span className="flex items-center gap-1.5">
                  <Wrench className="h-3.5 w-3.5" />
                  Hardware BOM / Pole
                </span>
                <span className="font-bold text-slate-900 dark:text-white">₹435 Total</span>
              </div>
              <ul className="space-y-2">
                {BOM_ITEMS.map((item) => (
                  <li
                    key={item.part}
                    className="flex items-center justify-between gap-2 text-xs border-b border-slate-200 dark:border-slate-800/70 pb-1.5 last:border-none last:pb-0"
                  >
                    <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                      <CheckCircle2 className="h-3 w-3 text-emerald-500 shrink-0" />
                      {item.part}
                    </span>
                    <span className="font-mono font-semibold text-amber-700 dark:text-amber-300 shrink-0">
                      ₹{item.cost}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
