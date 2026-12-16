import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Droplets,
  Flame,
  Lock,
  Plus,
  Settings,
  ShieldAlert,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { ALL_COMBINED_RECIPES } from '../data/ketoRecipePack';
import { HEALTHY_RECIPES } from '../data/discoverData';
import { useNutriSync } from '../store/useNutriSyncStore';
import { FastingPhase, FastingSettings, RecipeItem } from '../types';
import { getFastingCoachAdvice } from '../utils/fastingCoach';
import {
  FASTING_RISK_OPTIONS,
  formatDurationHms,
  formatMinuteOfDay,
  isProtocolLocked,
  PHASE_META,
  PRESET_PROTOCOLS,
} from '../utils/fastingEngine';
import { breakFastSuggestions, fastingSafeItems, suggestForBudget } from '../utils/ketoRecipeQuery';
import { computeKetoTargets } from '../utils/ketoTargetsCalculator';

const PHASE_ORDER: FastingPhase[] = [
  'FED',
  'EARLY_FAST',
  'FAT_BURN',
  'KETOSIS',
  'AUTOPHAGY',
  'DEEP_AUTOPHAGY',
  'EXTENDED',
];

export const FastingScreen: React.FC = () => {
  const {
    profile,
    daySummary,
    fastingSnapshot,
    fastingHistory,
    startFast,
    endFast,
    extendFastOneHour,
    adjustFastStart,
    selectFastingProtocol,
    updateFastingSettings,
    applyKetoTargetsToProfile,
    toggleElectrolyte,
    setActiveTab,
    logFoodItem,
  } = useNutriSync();

  const [showProtocolModal, setShowProtocolModal] = useState(false);
  const [customHoursDraft, setCustomHoursDraft] = useState(
    fastingSnapshot.settings.customFastHours
  );
  const [protocolError, setProtocolError] = useState<string | null>(null);

  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [settingsDraft, setSettingsDraft] = useState<FastingSettings>(fastingSnapshot.settings);

  const [showAdjustStartModal, setShowAdjustStartModal] = useState(false);
  const [adjustMinutesAgo, setAdjustMinutesAgo] = useState(60);

  const [showEndRatingModal, setShowEndRatingModal] = useState(false);
  const [endRating, setEndRating] = useState(5);
  const [endNote, setEndNote] = useState('');

  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [showPhasesAccordion, setShowPhasesAccordion] = useState(false);

  const coach = useMemo(() => getFastingCoachAdvice(fastingSnapshot), [fastingSnapshot]);
  const allRecipes = useMemo(() => ALL_COMBINED_RECIPES(HEALTHY_RECIPES), []);

  const remainingCalories = Math.max(
    0,
    fastingSnapshot.effectiveCalorieTarget - daySummary.totalCalories
  );
  const remainingNetCarbs = Math.max(
    0,
    fastingSnapshot.settings.netCarbLimitG -
      Math.max(0, daySummary.totalCarbsG - daySummary.totalFiberG)
  );

  const suggestedRecipes: RecipeItem[] = useMemo(() => {
    if (fastingSnapshot.isFasting) {
      return fastingSafeItems(allRecipes);
    }
    const windowMin = Math.floor(fastingSnapshot.eatingWindow.remainingMs / 60000);
    const list = suggestForBudget(allRecipes, remainingCalories, remainingNetCarbs, windowMin);
    return list.length > 0
      ? list
      : breakFastSuggestions(allRecipes, fastingSnapshot.activeProtocol.fastHours);
  }, [
    allRecipes,
    fastingSnapshot.isFasting,
    fastingSnapshot.eatingWindow.remainingMs,
    fastingSnapshot.activeProtocol.fastHours,
    remainingCalories,
    remainingNetCarbs,
  ]);

  const size = 210;
  const stroke = 14;
  const radius = (size - stroke) / 2;
  const circ = 2 * Math.PI * radius;
  const dashOffset = circ * (1 - fastingSnapshot.progressFraction);

  const ketoPreview = useMemo(
    () =>
      computeKetoTargets(
        profile.targetCalories,
        profile.weightKg,
        settingsDraft.netCarbLimitG
      ),
    [profile.targetCalories, profile.weightKg, settingsDraft.netCarbLimitG]
  );

  const formatTimeShort = (ms: number) => {
    const dt = new Date(ms);
    return `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">Puasa Berselang & Keto</h1>
          <p className="text-xs text-slate-500">
            Protokol aktif: {fastingSnapshot.activeProtocol.name} ({fastingSnapshot.activeProtocol.summary})
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setProtocolError(null);
              setCustomHoursDraft(fastingSnapshot.settings.customFastHours);
              setShowProtocolModal(true);
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            Tukar Protokol
          </button>
          <button
            type="button"
            onClick={() => {
              setSettingsDraft(fastingSnapshot.settings);
              setShowSettingsModal(true);
            }}
            className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <Settings className="h-4 w-4 text-[#059669]" />
            Tetapan
          </button>
        </div>
      </div>

      {/* Hero Countdown Card */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col items-center gap-6 md:flex-row md:justify-around">
          {/* SVG Ring */}
          <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
            <svg width={size} height={size} className="-rotate-90">
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="#E2E8F0"
                strokeWidth={stroke}
              />
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={fastingSnapshot.isFasting ? '#10B981' : '#0EA5E9'}
                strokeWidth={stroke}
                strokeLinecap="round"
                strokeDasharray={circ}
                strokeDashoffset={fastingSnapshot.isFasting ? dashOffset : circ * 0.25}
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {fastingSnapshot.isFasting ? 'Masa Berpuasa' : 'Tingkap Makan'}
              </span>
              <span className="tabular-nums mt-1 text-3xl font-extrabold text-slate-900">
                {fastingSnapshot.isFasting
                  ? formatDurationHms(fastingSnapshot.elapsedMs)
                  : formatDurationHms(fastingSnapshot.eatingWindow.remainingMs)}
              </span>
              <span className="tabular-nums mt-1 text-xs font-semibold text-[#059669]">
                {fastingSnapshot.isFasting
                  ? `Baki ${formatDurationHms(fastingSnapshot.remainingMs)}`
                  : `Puasa seterusnya ${formatTimeShort(fastingSnapshot.eatingWindow.nextFastStartMs)}`}
              </span>
            </div>
          </div>

          {/* Phase & Actions */}
          <div className="w-full max-w-sm space-y-3">
            <div className="rounded-2xl bg-[#ECFDF5] p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#059669]">
                  {fastingSnapshot.isFasting
                    ? PHASE_META[fastingSnapshot.currentPhase].title
                    : 'Sedia Untuk Sesi Seterusnya'}
                </span>
                <span className="text-[11px] font-bold text-[#059669]">
                  {fastingSnapshot.isFasting
                    ? PHASE_META[fastingSnapshot.currentPhase].rangeLabel
                    : `${fastingSnapshot.activeProtocol.fastHours}j : ${fastingSnapshot.activeProtocol.eatHours}j`}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-700">
                {fastingSnapshot.isFasting
                  ? PHASE_META[fastingSnapshot.currentPhase].scienceNote
                  : fastingSnapshot.activeProtocol.scienceBlurb}
              </p>
              {fastingSnapshot.isFasting && fastingSnapshot.nextPhase && (
                <p className="tabular-nums mt-2 text-[11px] font-bold text-emerald-700">
                  Fasa seterusnya ({PHASE_META[fastingSnapshot.nextPhase].title}) dalam{' '}
                  {formatDurationHms(fastingSnapshot.msToNextPhase)}
                </p>
              )}
            </div>

            {fastingSnapshot.activeSession && (
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl bg-slate-50 px-3 py-2">
                  <span className="block text-[10px] text-slate-500">Mula</span>
                  <span className="tabular-nums font-bold text-slate-900">
                    {formatTimeShort(fastingSnapshot.activeSession.startAtMs)}
                  </span>
                </div>
                <div className="rounded-xl bg-slate-50 px-3 py-2">
                  <span className="block text-[10px] text-slate-500">Sasaran Tamat</span>
                  <span className="tabular-nums font-bold text-slate-900">
                    {formatTimeShort(fastingSnapshot.activeSession.plannedEndAtMs)}
                  </span>
                </div>
              </div>
            )}

            {!fastingSnapshot.isFasting ? (
              <button
                type="button"
                onClick={() => startFast(0)}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#10B981] py-3.5 text-sm font-extrabold text-white shadow-md transition hover:bg-[#059669]"
              >
                <Flame className="h-4 w-4" />
                Mula Puasa Sekarang ({fastingSnapshot.activeProtocol.fastHours}j)
              </button>
            ) : (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEndRating(5);
                      setEndNote('');
                      setShowEndRatingModal(true);
                    }}
                    className="rounded-2xl bg-[#059669] py-3 text-xs font-extrabold text-white hover:bg-[#047857]"
                  >
                    Tamatkan Puasa
                  </button>
                  <button
                    type="button"
                    onClick={extendFastOneHour}
                    className="rounded-2xl border border-slate-200 bg-white py-3 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    +1 Jam
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAdjustMinutesAgo(60);
                      setShowAdjustStartModal(true);
                    }}
                    className="flex items-center justify-center gap-1 rounded-xl bg-slate-100 py-2 text-[11px] font-bold text-slate-700 hover:bg-slate-200"
                  >
                    <Clock className="h-3.5 w-3.5" />
                    Ubah Waktu Mula
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowEmergencyModal(true)}
                    className="flex items-center justify-center gap-1 rounded-xl bg-rose-50 py-2 text-[11px] font-bold text-rose-700 hover:bg-rose-100"
                  >
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Henti Kecemasan
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 24h Day Window Bar */}
        <div className="mt-5 border-t border-slate-100 pt-4">
          <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold text-slate-500">
            <span>Kitaran 24 Jam Harian</span>
            <span>
              Mula harian: {formatMinuteOfDay(fastingSnapshot.settings.dailyStartMinute)} · Puasa{' '}
              {fastingSnapshot.activeProtocol.fastHours}j / Makan{' '}
              {fastingSnapshot.activeProtocol.eatHours}j
            </span>
          </div>
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="bg-[#10B981]"
              style={{
                width: `${Math.min(100, Math.round((fastingSnapshot.activeProtocol.fastHours / 24) * 100))}%`,
              }}
            />
            <div className="flex-1 bg-sky-400" />
          </div>
          <div className="mt-1.5 flex justify-between text-[10px] font-semibold text-slate-500">
            <span>Zon Puasa ({fastingSnapshot.activeProtocol.fastHours}j)</span>
            <span>Zon Makan ({fastingSnapshot.activeProtocol.eatHours}j)</span>
          </div>
        </div>
      </div>

      {/* Coach + Electrolytes Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#059669]">
            <Sparkles className="h-4 w-4" />
            Jurulatih Puasa Pintar
          </div>
          <h3 className="mt-1.5 text-sm font-extrabold text-slate-900">{coach.headline}</h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">{coach.body}</p>
          <div className="mt-3 rounded-2xl bg-[#ECFDF5] p-3 text-xs text-[#059669]">
            <span className="font-bold">Tindakan: </span>
            {coach.actionTip}
          </div>
          <p className="mt-2 text-[11px] text-slate-500">{coach.symptomNote}</p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-extrabold text-sky-700">
              <Droplets className="h-4 w-4" />
              Hidrasi & Elektrolit Harian
            </div>
            <span className="text-[11px] font-bold text-slate-400">0 kcal</span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Penting untuk elakkan lesu, sakit kepala dan kekejangan semasa puasa atau Keto.
          </p>
          <div className="mt-3 space-y-2">
            {[
              {
                key: 'sodium' as const,
                label: 'Natrium (Secubit Garam Bukit)',
                done: fastingSnapshot.settings.electrolyteSodiumDone,
              },
              {
                key: 'potassium' as const,
                label: 'Kalium (Sayur Hijau / Avokado)',
                done: fastingSnapshot.settings.electrolytePotassiumDone,
              },
              {
                key: 'magnesium' as const,
                label: 'Magnesium (Badam / Suplemen)',
                done: fastingSnapshot.settings.electrolyteMagnesiumDone,
              },
            ].map((el) => (
              <button
                key={el.key}
                type="button"
                onClick={() => toggleElectrolyte(el.key)}
                className={`flex w-full items-center justify-between rounded-2xl border px-3.5 py-2.5 text-xs font-bold transition ${
                  el.done
                    ? 'border-[#10B981] bg-[#ECFDF5] text-[#059669]'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                <span>{el.label}</span>
                {el.done && <Check className="h-4 w-4 text-[#10B981]" />}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 7-Day Fasting Stats */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">Statistik Puasa 7 Hari</h2>
            <p className="text-xs text-slate-500">
              Purata {fastingSnapshot.stats.averageHoursLast7}j/hari · Streak{' '}
              {fastingSnapshot.stats.currentStreakDays} hari · Selesai{' '}
              {fastingSnapshot.stats.completedCount} sesi
            </p>
          </div>
          <span className="tabular-nums rounded-xl bg-[#ECFDF5] px-3 py-1 text-xs font-extrabold text-[#059669]">
            Jumlah {fastingSnapshot.stats.totalFastedHours} jam
          </span>
        </div>

        <div className="grid h-32 grid-cols-7 items-end gap-2">
          {fastingSnapshot.stats.weeklyHoursByDay.map((d, i) => {
            const pct = Math.min(100, Math.round((d.hours / 24) * 100));
            return (
              <div key={i} className="flex h-full flex-col items-center justify-end gap-1">
                <span className="tabular-nums text-[10px] font-bold text-slate-500">
                  {d.hours > 0 ? `${d.hours}j` : '-'}
                </span>
                <div className="flex h-20 w-full items-end rounded-xl bg-slate-100 p-1">
                  <div
                    className="w-full rounded-lg bg-[#10B981]"
                    style={{ height: `${Math.max(4, pct)}%` }}
                  />
                </div>
                <span className="text-[11px] font-bold text-slate-600">{d.dayLabel}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Metabolic Phases Accordion */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
        <button
          type="button"
          onClick={() => setShowPhasesAccordion((v) => !v)}
          className="flex w-full items-center justify-between text-left"
        >
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">Fasa Metabolik Badan (0 – 36j+)</h2>
            <p className="text-xs text-slate-500">
              Ketahui perubahan insulin, lemak & autofagi mengikut jam puasa
            </p>
          </div>
          {showPhasesAccordion ? (
            <ChevronUp className="h-5 w-5 text-slate-500" />
          ) : (
            <ChevronDown className="h-5 w-5 text-slate-500" />
          )}
        </button>

        {showPhasesAccordion && (
          <div className="mt-4 space-y-2">
            {PHASE_ORDER.map((ph) => {
              const meta = PHASE_META[ph];
              const active = fastingSnapshot.isFasting && fastingSnapshot.currentPhase === ph;
              return (
                <div
                  key={ph}
                  className={`rounded-2xl border p-3.5 ${
                    active ? 'border-[#10B981] bg-[#ECFDF5]' : 'border-slate-100 bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-extrabold">
                    <span className={active ? 'text-[#059669]' : 'text-slate-900'}>
                      {meta.title} {active ? '(Aktif Sekarang)' : ''}
                    </span>
                    <span className="text-slate-500">{meta.rangeLabel}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{meta.scienceNote}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Keto & Fasting Recipe Strip */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-slate-900">
            {fastingSnapshot.isFasting
              ? 'Minuman Bebas Puasa (0 kcal)'
              : 'Cadangan Hidangan Keto & Buka Puasa'}
          </h2>
          <button
            type="button"
            onClick={() => setActiveTab('discover')}
            className="text-xs font-bold text-[#059669] hover:underline"
          >
            Lihat Semua →
          </button>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
          {suggestedRecipes.map((rec) => (
            <div
              key={rec.id}
              className="flex w-56 shrink-0 flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-3.5"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-2xl">{rec.emoji}</span>
                  <span className="tabular-nums text-xs font-extrabold text-[#FF5E3A]">
                    {rec.calories} kcal
                  </span>
                </div>
                <h3 className="mt-2 line-clamp-2 text-xs font-extrabold text-slate-900">
                  {rec.title}
                </h3>
                <p className="mt-1 text-[11px] text-slate-500">
                  P {Math.round(rec.proteinG)}g · NC{' '}
                  {Math.max(0, Math.round(rec.carbsG - rec.fiberG))}g · {rec.prepTime}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  logFoodItem(
                    {
                      id: `fast_rec_${rec.id}`,
                      name: rec.title,
                      servingSize: '1 hidangan',
                      calories: rec.calories,
                      proteinG: rec.proteinG,
                      carbsG: rec.carbsG,
                      fatG: rec.fatG,
                      fiberG: rec.fiberG,
                      sugarG: rec.sugarG,
                      sodiumMg: rec.sodiumMg,
                      saturatedFatG: rec.saturatedFatG,
                    },
                    'Snek'
                  )
                }
                className="mt-3 flex w-full items-center justify-center gap-1 rounded-xl bg-[#10B981] py-2 text-xs font-bold text-white hover:bg-[#059669]"
              >
                <Plus className="h-3.5 w-3.5" />
                Catat
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Fasting History */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="mb-3 text-sm font-extrabold text-slate-900">Sejarah Sesi Puasa</h2>
        {fastingHistory.length === 0 ? (
          <p className="text-xs text-slate-500">Belum ada rekod puasa selesai lagi.</p>
        ) : (
          <div className="space-y-2">
            {fastingHistory.slice(0, 8).map((s) => {
              const durHrs = ((s.actualEndAtMs ?? s.startAtMs) - s.startAtMs) / 3600000;
              return (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-2xl bg-slate-50 px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <div className="font-extrabold text-slate-900">
                      {s.protocolName} · {durHrs.toFixed(1)} jam
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {new Date(s.startAtMs).toLocaleDateString('ms-MY')} ·{' '}
                      {s.status === 'COMPLETED' ? 'Selesai Penuh' : 'Tamat Awal'}
                    </div>
                  </div>
                  {s.moodRating && (
                    <div className="flex items-center gap-1 font-bold text-amber-500">
                      <Star className="h-3.5 w-3.5 fill-amber-400" />
                      <span>{s.moodRating}/5</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Protocol Picker Modal */}
      {showProtocolModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 text-slate-900 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">Pilih Protokol Puasa</h3>
              <button
                type="button"
                onClick={() => setShowProtocolModal(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {protocolError && (
              <div className="mt-3 flex items-start gap-2 rounded-2xl bg-amber-50 p-3 text-xs font-semibold text-amber-800">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{protocolError}</span>
              </div>
            )}

            <div className="mt-4 space-y-2">
              {PRESET_PROTOCOLS.map((proto) => {
                const lock = isProtocolLocked(
                  proto,
                  fastingSnapshot.stats.completedCount,
                  fastingSnapshot.settings.safetyAcknowledged,
                  fastingSnapshot.settings.riskFlags
                );
                const selected = fastingSnapshot.settings.selectedProtocolId === proto.id;
                return (
                  <button
                    key={proto.id}
                    type="button"
                    onClick={() => {
                      const res = selectFastingProtocol(
                        proto.id,
                        proto.id === 'custom' ? customHoursDraft : undefined
                      );
                      if (!res.ok) {
                        setProtocolError(res.error || 'Protokol dikunci.');
                      } else {
                        setShowProtocolModal(false);
                      }
                    }}
                    className={`flex w-full items-start justify-between gap-3 rounded-2xl border p-3.5 text-left transition ${
                      selected
                        ? 'border-[#10B981] bg-[#ECFDF5]'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                        <span>{proto.name}</span>
                        <span className="text-[11px] font-bold text-[#059669]">
                          · {proto.level}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600">{proto.scienceBlurb}</p>
                      {lock.locked && lock.reason && (
                        <p className="mt-1 text-[11px] font-semibold text-amber-700">
                          {lock.reason}
                        </p>
                      )}
                    </div>
                    {lock.locked ? (
                      <Lock className="h-4 w-4 shrink-0 text-amber-600" />
                    ) : selected ? (
                      <Check className="h-4 w-4 shrink-0 text-[#10B981]" />
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 rounded-2xl bg-slate-50 p-4">
              <div className="flex justify-between text-xs font-bold">
                <span>Tempoh Tersuai (6–36 jam)</span>
                <span className="tabular-nums text-[#059669]">{customHoursDraft} jam</span>
              </div>
              <input
                type="range"
                min={6}
                max={36}
                value={customHoursDraft}
                onChange={(e) => setCustomHoursDraft(parseInt(e.target.value, 10))}
                className="mt-2 w-full accent-[#10B981]"
              />
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 text-slate-900 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">Tetapan Puasa, Keto & 5:2</h3>
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs">
              <div>
                <label className="mb-1 block font-bold text-slate-700">
                  Waktu Mula Puasa Harian (cth: 20:00)
                </label>
                <input
                  type="time"
                  value={formatMinuteOfDay(settingsDraft.dailyStartMinute)}
                  onChange={(e) => {
                    const [h, m] = e.target.value.split(':').map(Number);
                    if (Number.isFinite(h) && Number.isFinite(m)) {
                      setSettingsDraft((s) => ({ ...s, dailyStartMinute: h * 60 + m }));
                    }
                  }}
                  className="rounded-xl border border-slate-200 px-3 py-2 font-bold"
                />
              </div>

              {/* Keto Integration */}
              <div className="rounded-2xl border border-slate-200 p-3.5 space-y-2.5">
                <label className="flex items-center justify-between font-bold text-slate-900">
                  <span>Aktifkan Mod Keto (Had Karbo Bersih)</span>
                  <input
                    type="checkbox"
                    checked={settingsDraft.ketoMode}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({ ...s, ketoMode: e.target.checked }))
                    }
                    className="h-4 w-4 accent-[#10B981]"
                  />
                </label>
                {settingsDraft.ketoMode && (
                  <>
                    <div className="flex justify-between font-semibold text-[#059669]">
                      <span>Had Karbo Bersih Harian</span>
                      <span className="tabular-nums">{Math.round(settingsDraft.netCarbLimitG)}g</span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={50}
                      value={settingsDraft.netCarbLimitG}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({
                          ...s,
                          netCarbLimitG: parseInt(e.target.value, 10),
                        }))
                      }
                      className="w-full accent-[#10B981]"
                    />
                    <div className="rounded-xl bg-[#ECFDF5] p-2.5 font-bold text-[#059669]">
                      Pratonton ({ketoPreview.calories} kcal): P {ketoPreview.proteinG}g · NC{' '}
                      {ketoPreview.netCarbsG}g · L {ketoPreview.fatG}g
                    </div>
                    <button
                      type="button"
                      onClick={() => applyKetoTargetsToProfile(settingsDraft)}
                      className="w-full rounded-xl bg-[#10B981] py-2 font-bold text-white"
                    >
                      Gunakan Sasaran Keto di Profil
                    </button>
                  </>
                )}
              </div>

              {/* Weekly 5:2 Mode */}
              <div className="rounded-2xl border border-slate-200 p-3.5 space-y-2.5">
                <label className="flex items-center justify-between font-bold text-slate-900">
                  <span>Pelan Mingguan 5:2 (2 Hari Kalori Rendah)</span>
                  <input
                    type="checkbox"
                    checked={settingsDraft.weekly52Enabled}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({ ...s, weekly52Enabled: e.target.checked }))
                    }
                    className="h-4 w-4 accent-[#10B981]"
                  />
                </label>
                {settingsDraft.weekly52Enabled && (
                  <>
                    <div className="flex items-center gap-2">
                      <span>Kalori hari rendah:</span>
                      {[500, 600].map((cal) => (
                        <button
                          key={cal}
                          type="button"
                          onClick={() =>
                            setSettingsDraft((s) => ({ ...s, weekly52FastDayCalories: cal }))
                          }
                          className={`rounded-lg px-2.5 py-1 font-bold ${
                            settingsDraft.weekly52FastDayCalories === cal
                              ? 'bg-[#10B981] text-white'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {cal} kcal
                        </button>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { d: 1, l: 'Isn' },
                        { d: 2, l: 'Sel' },
                        { d: 3, l: 'Rab' },
                        { d: 4, l: 'Kha' },
                        { d: 5, l: 'Jum' },
                        { d: 6, l: 'Sab' },
                        { d: 7, l: 'Ahd' },
                      ].map((wd) => {
                        const active = settingsDraft.weekly52Weekdays.includes(wd.d);
                        return (
                          <button
                            key={wd.d}
                            type="button"
                            onClick={() => {
                              setSettingsDraft((s) => {
                                const has = s.weekly52Weekdays.includes(wd.d);
                                if (has && s.weekly52Weekdays.length <= 1) return s;
                                return {
                                  ...s,
                                  weekly52Weekdays: has
                                    ? s.weekly52Weekdays.filter((x) => x !== wd.d)
                                    : [...s.weekly52Weekdays, wd.d],
                                };
                              });
                            }}
                            className={`rounded-lg px-2.5 py-1 font-bold ${
                              active
                                ? 'bg-[#10B981] text-white'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {wd.l}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>

              {/* Safety Screening */}
              <div className="rounded-2xl border border-slate-200 p-3.5 space-y-2">
                <div className="font-extrabold text-slate-900">Saringan Keselamatan Perubatan</div>
                {FASTING_RISK_OPTIONS.map((opt) => {
                  const checked = settingsDraft.riskFlags.includes(opt.key);
                  return (
                    <label key={opt.key} className="flex items-center gap-2 text-slate-700">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          setSettingsDraft((s) => ({
                            ...s,
                            riskFlags: e.target.checked
                              ? [...s.riskFlags, opt.key]
                              : s.riskFlags.filter((k) => k !== opt.key),
                          }));
                        }}
                        className="h-4 w-4 accent-[#10B981]"
                      />
                      <span>{opt.label}</span>
                    </label>
                  );
                })}
                <label className="flex items-center gap-2 pt-1 font-bold text-[#059669]">
                  <input
                    type="checkbox"
                    checked={settingsDraft.safetyAcknowledged}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({ ...s, safetyAcknowledged: e.target.checked }))
                    }
                    className="h-4 w-4 accent-[#10B981]"
                  />
                  <span>Saya sahkan memahami panduan keselamatan IF</span>
                </label>
              </div>
            </div>

            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                className="flex-1 rounded-2xl border border-slate-200 py-3 text-xs font-bold text-slate-600"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  updateFastingSettings(settingsDraft);
                  setShowSettingsModal(false);
                }}
                className="flex-1 rounded-2xl bg-[#10B981] py-3 text-xs font-extrabold text-white"
              >
                Simpan Tetapan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Adjust Start Modal */}
      {showAdjustStartModal && fastingSnapshot.activeSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-sm space-y-4 rounded-3xl bg-white p-6 text-slate-900 shadow-2xl">
            <h3 className="text-base font-extrabold">Ubah Waktu Mula Puasa</h3>
            <p className="text-xs text-slate-500">
              Anjakkan waktu mula ke belakang sekiranya anda sudah mula berpuasa lebih awal.
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[30, 60, 120, 180, 240, 360].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setAdjustMinutesAgo(mins)}
                  className={`rounded-xl py-2 text-xs font-bold ${
                    adjustMinutesAgo === mins
                      ? 'bg-[#10B981] text-white'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {mins >= 60 ? `${mins / 60}j lalu` : `${mins}m lalu`}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowAdjustStartModal(false)}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-xs font-bold"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  adjustFastStart(Date.now() - adjustMinutesAgo * 60000);
                  setShowAdjustStartModal(false);
                }}
                className="flex-1 rounded-xl bg-[#10B981] py-2.5 text-xs font-bold text-white"
              >
                Gunakan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* End Fast Rating Modal */}
      {showEndRatingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-sm space-y-4 rounded-3xl bg-white p-6 text-slate-900 shadow-2xl">
            <h3 className="text-base font-extrabold">Tamatkan Sesi Puasa</h3>
            <p className="text-xs text-slate-600">Bagaimanakah perasaan anda sepanjang sesi ini?</p>
            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setEndRating(r)}
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                    r <= endRating
                      ? 'border-amber-400 bg-amber-50 text-amber-500'
                      : 'border-slate-200 text-slate-300'
                  }`}
                >
                  <Star className={`h-5 w-5 ${r <= endRating ? 'fill-amber-400' : ''}`} />
                </button>
              ))}
            </div>
            <input
              type="text"
              value={endNote}
              onChange={(e) => setEndNote(e.target.value)}
              placeholder="Catatan ringkas (pilihan)..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowEndRatingModal(false)}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-xs font-bold"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  endFast(endRating, 'manual', endNote);
                  setShowEndRatingModal(false);
                }}
                className="flex-1 rounded-xl bg-[#059669] py-2.5 text-xs font-bold text-white"
              >
                Simpan & Tamat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Emergency Stop Modal */}
      {showEmergencyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-sm space-y-4 rounded-3xl bg-white p-6 text-slate-900 shadow-2xl">
            <div className="flex items-center gap-2 text-rose-600">
              <ShieldAlert className="h-5 w-5" />
              <h3 className="text-base font-extrabold">Henti Puasa Atas Sebab Gejala</h3>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              Kesihatan dan keselamatan sentiasa diutamakan. Jika anda berasa pening teruk, loya,
              menggigil, atau lemah melampau, hentikan puasa sekarang dan ambil air serta makanan ringan.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowEmergencyModal(false)}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-xs font-bold"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  endFast(null, 'symptoms', 'Henti kecemasan kerana gejala');
                  setShowEmergencyModal(false);
                }}
                className="flex-1 rounded-xl bg-rose-600 py-2.5 text-xs font-bold text-white"
              >
                Henti Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
