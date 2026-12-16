import React, { useMemo, useState } from 'react';
import { BarChart3, Plus, Scale, Trash2, TrendingDown, X } from 'lucide-react';
import { formatDateKey, shiftDateKey, useNutriSync } from '../store/useNutriSyncStore';

export const HistoryScreen: React.FC = () => {
  const {
    profile,
    weights,
    addWeightLog,
    deleteWeightLog,
    getSummaryForDate,
    setSelectedDate,
    setActiveTab,
  } = useNutriSync();

  const [macroRange, setMacroRange] = useState<7 | 30>(7);
  const [showAddWeight, setShowAddWeight] = useState(false);
  const [weightInput, setWeightInput] = useState(String(profile.weightKg));

  const today = formatDateKey(new Date());

  const last7Days = useMemo(() => {
    const dayLabels = ['Ahd', 'Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab'];
    return Array.from({ length: 7 }).map((_, idx) => {
      const dateKey = shiftDateKey(today, -(6 - idx));
      const [y, m, d] = dateKey.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      const summary = getSummaryForDate(dateKey);
      return {
        dateKey,
        label: dayLabels[dt.getDay()],
        shortDate: `${d}/${m}`,
        summary,
      };
    });
  }, [today, getSummaryForDate]);

  const maxCal = useMemo(
    () => Math.max(profile.targetCalories, ...last7Days.map((d) => d.summary.totalCalories), 1000),
    [last7Days, profile.targetCalories]
  );

  const macroTotals = useMemo(() => {
    let p = 0;
    let c = 0;
    let f = 0;
    for (let i = 0; i < macroRange; i++) {
      const s = getSummaryForDate(shiftDateKey(today, -i));
      p += s.totalProteinG;
      c += s.totalCarbsG;
      f += s.totalFatG;
    }
    const totalKcal = p * 4 + c * 4 + f * 9;
    if (totalKcal <= 0) {
      return { pPct: 25, cPct: 50, fPct: 25, totalKcal: 0 };
    }
    const pPct = Math.round(((p * 4) / totalKcal) * 100);
    const cPct = Math.round(((c * 4) / totalKcal) * 100);
    const fPct = Math.max(0, 100 - pPct - cPct);
    return { pPct, cPct, fPct, totalKcal: Math.round(totalKcal) };
  }, [macroRange, today, getSummaryForDate]);

  const sortedWeights = useMemo(
    () => [...weights].sort((a, b) => a.timestampMs - b.timestampMs),
    [weights]
  );

  const latestWeight = sortedWeights[sortedWeights.length - 1]?.weightKg ?? profile.weightKg;
  const firstWeight = sortedWeights[0]?.weightKg ?? latestWeight;
  const weightDelta = Number((latestWeight - firstWeight).toFixed(1));

  // SVG weight chart coordinates
  const weightChartPoints = useMemo(() => {
    const pts = sortedWeights.slice(-10);
    if (pts.length === 0) return { poly: '', dots: [] as { x: number; y: number; kg: number; date: string }[] };
    const minW = Math.min(...pts.map((w) => w.weightKg)) - 1;
    const maxW = Math.max(...pts.map((w) => w.weightKg)) + 1;
    const span = Math.max(1, maxW - minW);
    const w = 320;
    const h = 110;
    const dots = pts.map((pt, idx) => {
      const x = pts.length === 1 ? w / 2 : 16 + (idx / (pts.length - 1)) * (w - 32);
      const y = h - 18 - ((pt.weightKg - minW) / span) * (h - 36);
      return { x, y, kg: pt.weightKg, date: pt.date };
    });
    return {
      poly: dots.map((d) => `${d.x},${d.y}`).join(' '),
      dots,
    };
  }, [sortedWeights]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">Kemajuan & Analitik</h1>
          <p className="text-xs text-slate-500">Jejak berat badan, trend kalori 7 hari & nisbah makro</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setWeightInput(String(latestWeight));
            setShowAddWeight(true);
          }}
          className="flex items-center gap-1.5 rounded-2xl bg-[#10B981] px-4 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-[#059669]"
        >
          <Plus className="h-4 w-4" />
          Log Berat
        </button>
      </div>

      {/* Weight Trend Card */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#ECFDF5] text-[#10B981]">
              <Scale className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-500">Berat Badan Terkini</div>
              <div className="tabular-nums text-2xl font-extrabold text-slate-900">
                {latestWeight} kg
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-extrabold text-[#059669]">
            <TrendingDown className="h-4 w-4" />
            <span>
              {weightDelta > 0 ? `+${weightDelta}` : weightDelta} kg keseluruhan
            </span>
          </div>
        </div>

        {weightChartPoints.dots.length > 0 && (
          <div className="mt-4 overflow-hidden rounded-2xl bg-slate-50 p-3">
            <svg viewBox="0 0 320 110" className="h-32 w-full">
              {weightChartPoints.dots.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={weightChartPoints.poly}
                />
              )}
              {weightChartPoints.dots.map((d, i) => (
                <g key={i}>
                  <circle cx={d.x} cy={d.y} r="4.5" fill="#FFFFFF" stroke="#059669" strokeWidth="2.5" />
                  <text
                    x={d.x}
                    y={d.y - 9}
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="700"
                    fill="#334155"
                  >
                    {d.kg}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        )}

        {sortedWeights.length > 0 && (
          <div className="mt-3 space-y-1.5">
            {[...sortedWeights].reverse().slice(0, 5).map((w) => (
              <div
                key={w.id}
                className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs"
              >
                <span className="font-semibold text-slate-600">{w.date}</span>
                <div className="flex items-center gap-3">
                  <span className="tabular-nums font-extrabold text-slate-900">{w.weightKg} kg</span>
                  {sortedWeights.length > 1 && (
                    <button
                      type="button"
                      onClick={() => deleteWeightLog(w.id)}
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 7-Day Calorie Bar Chart */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-[#FF5E3A]" />
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">Pengambilan Kalori 7 Hari</h2>
              <p className="text-[11px] text-slate-500">
                Ketuk mana-mana bar untuk melihat diari hari tersebut
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-slate-500">
            Sasaran: {profile.targetCalories} kcal
          </span>
        </div>

        <div className="relative grid h-44 grid-cols-7 items-end gap-2 pt-6">
          {last7Days.map((day) => {
            const pct = Math.min(100, Math.round((day.summary.totalCalories / maxCal) * 100));
            const over = day.summary.totalCalories > profile.targetCalories + 120;
            return (
              <button
                key={day.dateKey}
                type="button"
                onClick={() => {
                  setSelectedDate(day.dateKey);
                  setActiveTab('dashboard');
                }}
                className="group flex h-full flex-col items-center justify-end gap-1.5"
              >
                <span className="tabular-nums text-[10px] font-bold text-slate-500 group-hover:text-slate-900">
                  {day.summary.totalCalories > 0 ? day.summary.totalCalories : '-'}
                </span>
                <div className="flex h-28 w-full items-end rounded-xl bg-slate-100 p-1">
                  <div
                    className={`w-full rounded-lg transition-all ${
                      over ? 'bg-rose-500' : 'bg-[#10B981] group-hover:bg-[#059669]'
                    }`}
                    style={{ height: `${Math.max(4, pct)}%` }}
                  />
                </div>
                <span className="text-[11px] font-bold text-slate-700">{day.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Macro Distribution Card */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-slate-900">Taburan Makronutrien</h2>
          <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
            {([7, 30] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setMacroRange(r)}
                className={`rounded-lg px-3 py-1 transition ${
                  macroRange === r ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                }`}
              >
                {r} Hari
              </button>
            ))}
          </div>
        </div>

        <div className="flex h-4 w-full overflow-hidden rounded-full bg-slate-100">
          <div style={{ width: `${macroTotals.pPct}%` }} className="bg-[#F87171]" />
          <div style={{ width: `${macroTotals.cPct}%` }} className="bg-[#3B82F6]" />
          <div style={{ width: `${macroTotals.fPct}%` }} className="bg-[#F59E0B]" />
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
          <div className="rounded-2xl bg-[#FEF2F2] p-2.5">
            <div className="font-bold text-[#DC2626]">Protein</div>
            <div className="tabular-nums text-base font-extrabold text-slate-900">
              {macroTotals.pPct}%
            </div>
          </div>
          <div className="rounded-2xl bg-[#EFF6FF] p-2.5">
            <div className="font-bold text-[#2563EB]">Karbohidrat</div>
            <div className="tabular-nums text-base font-extrabold text-slate-900">
              {macroTotals.cPct}%
            </div>
          </div>
          <div className="rounded-2xl bg-[#FFFBEB] p-2.5">
            <div className="font-bold text-[#D97706]">Lemak</div>
            <div className="tabular-nums text-base font-extrabold text-slate-900">
              {macroTotals.fPct}%
            </div>
          </div>
        </div>
      </div>

      {/* 7-Day Daily Summary List */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="mb-3 text-sm font-extrabold text-slate-900">Ringkasan Harian (7 Hari)</h2>
        <div className="space-y-2">
          {[...last7Days].reverse().map((day) => (
            <button
              key={day.dateKey}
              type="button"
              onClick={() => {
                setSelectedDate(day.dateKey);
                setActiveTab('dashboard');
              }}
              className="flex w-full items-center justify-between rounded-2xl bg-slate-50 px-3.5 py-3 text-left transition hover:bg-slate-100"
            >
              <div>
                <div className="text-xs font-extrabold text-slate-900">
                  {day.label} ({day.shortDate})
                </div>
                <div className="text-[11px] text-slate-500">
                  P {Math.round(day.summary.totalProteinG)}g · K {Math.round(day.summary.totalCarbsG)}g · L{' '}
                  {Math.round(day.summary.totalFatG)}g
                </div>
              </div>
              <span className="tabular-nums text-sm font-extrabold text-[#059669]">
                {day.summary.totalCalories} kcal
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Log Weight Modal */}
      {showAddWeight && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const kg = parseFloat(weightInput);
              if (!Number.isFinite(kg) || kg < 25 || kg > 300) return;
              addWeightLog(kg);
              setShowAddWeight(false);
            }}
            className="w-full max-w-sm space-y-4 rounded-3xl bg-white p-6 text-slate-900 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">Catat Berat Badan</h3>
              <button
                type="button"
                onClick={() => setShowAddWeight(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Berat (kg)</label>
              <input
                type="number"
                step="0.1"
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-lg font-extrabold focus:border-[#10B981] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-2xl bg-[#10B981] py-3 text-sm font-extrabold text-white"
            >
              Simpan Berat
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
