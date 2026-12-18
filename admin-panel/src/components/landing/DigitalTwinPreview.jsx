import { useState } from 'react';
import {
  Activity,
  ShieldAlert,
  ShieldCheck,
  Footprints,
  Sparkles,
  Clock,
  Lock,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';

const MEAL_PRESETS = [
  {
    id: 'parboiled',
    label: 'Parboiled Rice & Lentils',
    tag: 'Patent 01 · RK4 + GLUT4',
    carbs: '65.0g Net Carbs',
    amylose: 'Amylose 0.25 · RS3 0.06',
    gPeak: 184.2,
    tPeak: 55,
    tStart: 35,
    excessGrams: 5.59,
    walkMins: 20,
    steps: 2200,
    status: 'PACING_REQUIRED',
    statusLabel: 'Haptic Pacing Scheduled',
    barrierMode: 'VITALS_GUARD',
    alert: null,
    // 10 points from t=0 to t=180 (every 20 min)
    curve: [96, 128, 168, 184, 166, 144, 126, 112, 103, 98],
    bluntedCurve: [96, 124, 138, 136, 128, 118, 110, 104, 100, 97],
  },
  {
    id: 'herb_lockout',
    label: 'White Rice + Bitter Melon',
    tag: 'Patent 02 · Commerce Barrier',
    carbs: '70.0g Net Carbs · GI 73',
    amylose: 'Momordica charantia × Glimepiride',
    gPeak: 214.5,
    tPeak: 48,
    tStart: 28,
    excessGrams: 9.41,
    walkMins: 33,
    steps: 3630,
    status: 'CRITICAL_LOCKOUT',
    statusLabel: 'Checkout Hard-Blocked',
    barrierMode: 'VITALS_GUARD',
    alert:
      'CRITICAL_LOCKOUT: Momordica charantia (Charantin) + active Sulfonylurea (Glimepiride) risks severe nocturnal hypoglycemia (< 50 mg/dL).',
    curve: [118, 158, 206, 214, 192, 165, 145, 132, 124, 120],
    bluntedCurve: [118, 128, 138, 136, 130, 124, 121, 119, 118, 118],
    swappedLabel: 'Whole Brown Rice + Steamed Green Beans',
    swappedPeak: 138.4,
  },
  {
    id: 'millet_bowl',
    label: 'High-Fiber Millet Bowl',
    tag: 'Safe Euglycemic Baseline',
    carbs: '42.0g Net Carbs · 11g Fiber',
    amylose: 'Amylose 0.34 · RS3 0.14',
    gPeak: 132.6,
    tPeak: 68,
    tStart: null,
    excessGrams: 0,
    walkMins: 0,
    steps: 0,
    status: 'SAFE_STABLE',
    statusLabel: 'Checkout Cleared · Euglycemic',
    barrierMode: 'VITALS_GUARD',
    alert: null,
    curve: [96, 108, 124, 133, 129, 121, 114, 107, 101, 97],
    bluntedCurve: [96, 108, 124, 133, 129, 121, 114, 107, 101, 97],
  },
];

function buildSvgPath(points, width, height, minVal = 70, maxVal = 230) {
  const stepX = width / (points.length - 1);
  return points
    .map((val, idx) => {
      const x = idx * stepX;
      const clamped = Math.max(minVal, Math.min(maxVal, val));
      const y = height - ((clamped - minVal) / (maxVal - minVal)) * height;
      return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
}

const DigitalTwinPreview = () => {
  const [selectedId, setSelectedId] = useState('parboiled');
  const [swapApplied, setSwapApplied] = useState(false);

  const preset = MEAL_PRESETS.find((m) => m.id === selectedId) || MEAL_PRESETS[0];
  const isSwapped = selectedId === 'herb_lockout' && swapApplied;

  const activePeak = isSwapped ? preset.swappedPeak : preset.gPeak;
  const activeStatus = isSwapped ? 'SAFE_STABLE' : preset.status;
  const activeCurve = isSwapped ? preset.bluntedCurve : preset.curve;

  const chartW = 420;
  const chartH = 148;
  const linePath = buildSvgPath(activeCurve, chartW, chartH);
  const bluntedPath = buildSvgPath(preset.bluntedCurve, chartW, chartH);

  // 140 mg/dL & 180 mg/dL threshold y-positions
  const y140 = chartH - ((140 - 70) / (230 - 70)) * chartH;
  const y180 = chartH - ((180 - 70) / (230 - 70)) * chartH;

  const handleSelect = (id) => {
    setSelectedId(id);
    setSwapApplied(false);
  };

  return (
    <div className="relative rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_20px_60px_-20px_rgba(15,23,42,0.12)] sm:p-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600 ring-1 ring-cyan-200/70">
            <Activity size={18} />
          </div>
          <div>
            <p className="text-[13px] font-bold tracking-tight text-slate-900">
              In-Silico 7-Compartment RK4 Simulator
            </p>
            <p className="font-mono text-[10.5px] text-slate-500">
              PATIENT TWIN · G0 96 mg/dL · S_I 0.935 · BMI 24.2
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider ${
            activeStatus === 'CRITICAL_LOCKOUT'
              ? 'border border-rose-200 bg-rose-50 text-rose-700'
              : activeStatus === 'PACING_REQUIRED'
              ? 'border border-amber-200 bg-amber-50 text-amber-700'
              : 'border border-emerald-200 bg-emerald-50 text-emerald-700'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              activeStatus === 'CRITICAL_LOCKOUT'
                ? 'bg-rose-500'
                : activeStatus === 'PACING_REQUIRED'
                ? 'bg-amber-500'
                : 'bg-emerald-500'
            }`}
          />
          {isSwapped ? 'Swap Cleared · Safe' : preset.statusLabel}
        </span>
      </div>

      {/* Meal Preset Tabs */}
      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
        {MEAL_PRESETS.map((m) => {
          const active = m.id === selectedId;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => handleSelect(m.id)}
              className={`rounded-xl border px-3 py-2 text-left transition-all ${
                active
                  ? 'border-cyan-500 bg-cyan-50/70 text-slate-900 shadow-2xs'
                  : 'border-slate-200 bg-slate-50/70 text-slate-600 hover:border-slate-300 hover:bg-white'
              }`}
            >
              <p className="truncate text-[11.5px] font-bold">{m.label}</p>
              <p className="mt-0.5 truncate font-mono text-[9.5px] text-slate-500">
                {m.carbs}
              </p>
            </button>
          );
        })}
      </div>

      {/* SVG 180-Min Trajectory Chart */}
      <div className="mt-4 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
        <div className="mb-2 flex items-center justify-between text-[11px]">
          <span className="font-semibold text-slate-700">
            180-Min Postprandial Plasma Glucose Forecast
          </span>
          <span className="font-mono text-[10px] text-slate-500">
            dt = 0.5 min · RK4 Solver
          </span>
        </div>

        <div className="relative w-full overflow-hidden">
          <svg
            viewBox={`0 0 ${chartW} ${chartH + 22}`}
            className="h-[172px] w-full overflow-visible"
            role="img"
            aria-label="180-minute postprandial glucose trajectory simulation chart"
          >
            <defs>
              <linearGradient id="biosyncCurveFill" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor={
                    activeStatus === 'CRITICAL_LOCKOUT'
                      ? '#f43f5e'
                      : activeStatus === 'PACING_REQUIRED'
                      ? '#0891b2'
                      : '#10b981'
                  }
                  stopOpacity="0.22"
                />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* 180 mg/dL Danger Line */}
            <line
              x1="0"
              y1={y180}
              x2={chartW}
              y2={y180}
              stroke="#fda4af"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <text x={chartW - 2} y={y180 - 4} textAnchor="end" className="fill-rose-500 font-mono text-[9px] font-semibold">
              180 mg/dL Barrier
            </text>

            {/* 140 mg/dL Euglycemic Limit */}
            <line
              x1="0"
              y1={y140}
              x2={chartW}
              y2={y140}
              stroke="#94a3b8"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <text x={chartW - 2} y={y140 - 4} textAnchor="end" className="fill-slate-500 font-mono text-[9px] font-semibold">
              140 mg/dL Euglycemic Limit
            </text>

            {/* Pre-Peak Pacing Window Shading (for Parboiled Rice) */}
            {selectedId === 'parboiled' && (
              <rect
                x={(35 / 180) * chartW}
                y="0"
                width={(20 / 180) * chartW}
                height={chartH}
                fill="rgba(6, 182, 212, 0.12)"
                rx="4"
              />
            )}

            {/* Area Fill */}
            <path
              d={`${linePath} L ${chartW} ${chartH} L 0 ${chartH} Z`}
              fill="url(#biosyncCurveFill)"
            />

            {/* Blunted / GLUT4 Stabilized Curve (dashed green when pacing) */}
            {selectedId === 'parboiled' && (
              <path
                d={bluntedPath}
                fill="none"
                stroke="#10b981"
                strokeWidth="2"
                strokeDasharray="5 4"
              />
            )}

            {/* Primary Forecast Curve */}
            <path
              d={linePath}
              fill="none"
              stroke={
                activeStatus === 'CRITICAL_LOCKOUT'
                  ? '#e11d48'
                  : activeStatus === 'PACING_REQUIRED'
                  ? '#0891b2'
                  : '#059669'
              }
              strokeWidth="2.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* X-axis ticks */}
            {[0, 30, 60, 90, 120, 150, 180].map((min) => {
              const x = (min / 180) * chartW;
              return (
                <text
                  key={min}
                  x={x}
                  y={chartH + 16}
                  textAnchor={min === 0 ? 'start' : min === 180 ? 'end' : 'middle'}
                  className="fill-slate-400 font-mono text-[9.5px]"
                >
                  {min}m
                </text>
              );
            })}
          </svg>
        </div>

        {/* Legend */}
        <div className="mt-1 flex flex-wrap items-center gap-4 text-[10.5px] text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <span
              className={`h-2 w-2 rounded-full ${
                activeStatus === 'CRITICAL_LOCKOUT'
                  ? 'bg-rose-500'
                  : activeStatus === 'PACING_REQUIRED'
                  ? 'bg-cyan-600'
                  : 'bg-emerald-600'
              }`}
            />
            {isSwapped ? 'Post-Swap Curve' : 'Projected Excursion'}
          </span>
          {selectedId === 'parboiled' && (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-3.5 border-t-2 border-dashed border-emerald-500" />
              GLUT4 Walk-Blunted Curve
            </span>
          )}
        </div>
      </div>

      {/* Interactive Pharmacovigilance Lockout Banner (Preset 2) */}
      {selectedId === 'herb_lockout' && (
        <div
          className={`mt-4 rounded-2xl border p-3.5 ${
            isSwapped
              ? 'border-emerald-200 bg-emerald-50/70'
              : 'border-rose-200 bg-rose-50/80'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              {isSwapped ? (
                <ShieldCheck size={18} className="mt-0.5 shrink-0 text-emerald-600" />
              ) : (
                <ShieldAlert size={18} className="mt-0.5 shrink-0 text-rose-600" />
              )}
              <div>
                <p
                  className={`text-[12px] font-bold ${
                    isSwapped ? 'text-emerald-800' : 'text-rose-800'
                  }`}
                >
                  {isSwapped
                    ? `Smart Swap Active: ${preset.swappedLabel}`
                    : 'Pre-Checkout Barrier Engaged (VITALS_GUARD)'}
                </p>
                <p
                  className={`mt-0.5 text-[11px] leading-relaxed ${
                    isSwapped ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {isSwapped
                    ? 'Contraindication cleared. Forecasted peak dropped from 214.5 to 138.4 mg/dL in 165 ms. Checkout unlocked.'
                    : preset.alert}
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSwapApplied((v) => !v)}
            className={`mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-[12px] font-bold transition ${
              isSwapped
                ? 'border border-emerald-300 bg-white text-emerald-700 hover:bg-emerald-50'
                : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            {isSwapped ? (
              <>
                <RefreshCw size={13} />
                Reset to Original Blocked Cart
              </>
            ) : (
              <>
                <Sparkles size={13} />
                Apply Clinically Optimized Smart Swap
              </>
            )}
          </button>
        </div>
      )}

      {/* Telemetry Output Grid */}
      <div className="mt-4 grid grid-cols-3 gap-2.5">
        <div className="rounded-xl border border-slate-200/80 bg-white p-3">
          <p className="font-mono text-[9.5px] font-semibold uppercase tracking-wider text-slate-400">
            Peak Glucose
          </p>
          <p
            className={`mt-1 font-mono text-[17px] font-extrabold tabular-nums ${
              activePeak >= 180
                ? 'text-rose-600'
                : activePeak > 140
                ? 'text-amber-600'
                : 'text-emerald-600'
            }`}
          >
            {activePeak.toFixed(1)}
            <span className="ml-1 text-[10px] font-semibold text-slate-400">mg/dL</span>
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-3">
          <p className="font-mono text-[9.5px] font-semibold uppercase tracking-wider text-slate-400">
            GLUT4 Pacing
          </p>
          <p className="mt-1 flex items-center gap-1 font-mono text-[16px] font-extrabold text-slate-900 tabular-nums">
            <Footprints size={14} className="text-cyan-600" />
            {isSwapped || preset.walkMins === 0 ? '0 min' : `${preset.walkMins} min`}
          </p>
          <p className="font-mono text-[9.5px] text-slate-500">
            {isSwapped || preset.steps === 0
              ? 'Euglycemic'
              : `${preset.steps.toLocaleString()} steps @ 110`}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-3">
          <p className="font-mono text-[9.5px] font-semibold uppercase tracking-wider text-slate-400">
            Watch Trigger
          </p>
          <p className="mt-1 flex items-center gap-1 font-mono text-[16px] font-extrabold text-slate-900 tabular-nums">
            {activeStatus === 'CRITICAL_LOCKOUT' ? (
              <>
                <Lock size={14} className="text-rose-600" />
                LOCKED
              </>
            ) : isSwapped || !preset.tStart ? (
              <>
                <CheckCircle2 size={14} className="text-emerald-600" />
                CLEAR
              </>
            ) : (
              <>
                <Clock size={14} className="text-cyan-600" />
                t={preset.tStart}m
              </>
            )}
          </p>
          <p className="font-mono text-[9.5px] text-slate-500">
            {activeStatus === 'CRITICAL_LOCKOUT'
              ? 'VITALS_GUARD'
              : isSwapped || !preset.tStart
              ? 'No intervention'
              : 't_peak − 20 min'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default DigitalTwinPreview;
