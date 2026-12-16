import React, { useMemo, useState } from 'react';
import {
  Bell,
  Bot,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Copy,
  Droplets,
  Dumbbell,
  Flame,
  Footprints,
  Pencil,
  Plus,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import { CalorieDonutCard } from '../components/CalorieDonutCard';
import { MealTypeSelector } from '../components/MealTypeSelector';
import { formatDisplayDate, shiftDateKey, useNutriSync } from '../store/useNutriSyncStore';
import { ExerciseLog, MealLog, StepPlacementMode } from '../types';
import { formatDurationHms } from '../utils/fastingEngine';
import { calculateTargetWater } from '../utils/profileCalculator';

const PLACEMENT_DESCRIPTIONS: Record<StepPlacementMode, string> = {
  HANDBAG:
    'Mod Beg Tangan: Mengesan hayunan lembut beg tangan & beg galas tanpa perlukan hentakan kaki yang kuat.',
  POCKET: 'Mod Poket: Sesuai bila telefon berada dalam poket seluar atau dipegang semasa berjalan.',
  ULTRA:
    'Mod Ultra: Kepekaan maksimum untuk pergerakan beg tebal, beg galas, atau kereta tolak (stroller).',
};

export const DashboardScreen: React.FC = () => {
  const {
    profile,
    selectedDate,
    setSelectedDate,
    setActiveTab,
    dayMeals,
    daySummary,
    waterLog,
    dayExercises,
    dayExerciseBurned,
    stepState,
    fastingSnapshot,
    addWaterGlass,
    removeWaterGlass,
    addExercise,
    deleteExercise,
    deleteMealLog,
    copyYesterdayMeals,
    updateProfile,
    addSteps,
    resetSteps,
    setStepPlacementMode,
    setBackgroundStepTracking,
    logFoodItem,
    showToast,
  } = useNutriSync();

  const [showNameModal, setShowNameModal] = useState(false);
  const [nameDraft, setNameDraft] = useState(profile.name);
  const [showHydrationModal, setShowHydrationModal] = useState(false);
  const [showExerciseModal, setShowExerciseModal] = useState(false);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [showAiCoachModal, setShowAiCoachModal] = useState(false);
  const [showFeaturedRecipeModal, setShowFeaturedRecipeModal] = useState(false);
  const [confirmDeleteMeal, setConfirmDeleteMeal] = useState<MealLog | null>(null);

  // Exercise form
  const [exName, setExName] = useState('Berjoging Ringan');
  const [exDuration, setExDuration] = useState('30');
  const [exCalories, setExCalories] = useState('220');
  const [exCategory, setExCategory] = useState<ExerciseLog['category']>('Kardio');

  // AI Q&A
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  // Notification permission
  const [notifPerm, setNotifPerm] = useState<string>(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );

  const totalBurned = dayExerciseBurned + stepState.burnedKcal;
  const effectiveCalorieTarget = fastingSnapshot.effectiveCalorieTarget;
  const waterInfo = useMemo(
    () =>
      calculateTargetWater(
        profile.weightKg,
        profile.age,
        profile.gender,
        profile.activityLevel
      ),
    [profile.weightKg, profile.age, profile.gender, profile.activityLevel]
  );

  const nutritionScore = useMemo(() => {
    if (daySummary.totalCalories === 0) return 75;
    const calRatio = daySummary.totalCalories / Math.max(1, effectiveCalorieTarget);
    const protRatio = Math.min(1, daySummary.totalProteinG / Math.max(1, profile.targetProteinG));
    let score = 68 + Math.round(protRatio * 20);
    if (calRatio >= 0.6 && calRatio <= 1.1) score += 10;
    else if (calRatio > 1.25) score -= 12;
    if (daySummary.totalSugarG > 40) score -= 8;
    return Math.max(35, Math.min(99, score));
  }, [daySummary, effectiveCalorieTarget, profile.targetProteinG]);

  const mealsByCategory = useMemo(() => {
    const groups: Record<string, MealLog[]> = {
      Sarapan: [],
      'Makan Tengah Hari': [],
      'Makan Malam': [],
      Snek: [],
    };
    for (const m of dayMeals) {
      if (groups[m.mealType]) groups[m.mealType].push(m);
      else groups['Snek'].push(m);
    }
    return groups;
  }, [dayMeals]);

  const sendWebNotification = async (title: string, body: string) => {
    if (typeof Notification !== 'undefined') {
      if (Notification.permission === 'default') {
        const res = await Notification.requestPermission();
        setNotifPerm(res);
      }
      if (Notification.permission === 'granted') {
        new Notification(title, { body, icon: '/images/ic_launcher_fg.jpg' });
      }
    }
    showToast(`${title}: ${body}`);
  };

  const handleAskAi = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = aiQuestion.trim();
    if (!q) return;
    setAiLoading(true);
    setAiAnswer(null);
    const contextSummary = `Pengguna ${profile.name} (${profile.goal}), kalori hari ini ${daySummary.totalCalories}/${effectiveCalorieTarget} kcal, Protein ${daySummary.totalProteinG}/${profile.targetProteinG}g, Air ${waterLog.glassesCount}/${waterLog.targetGlasses} gelas, Langkah ${stepState.steps}.`;

    try {
      const res = await fetch('/api/ask-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, contextSummary }),
      });
      if (res.ok) {
        const data = await res.json();
        setAiAnswer(data.answer);
      } else {
        setAiAnswer(
          `Berdasarkan log hari ini (${daySummary.totalCalories}/${effectiveCalorieTarget} kcal, Protein ${daySummary.totalProteinG}g), fokus pada sumber protein tanpa lemak (${profile.targetProteinG - Math.round(daySummary.totalProteinG)}g baki) dan kekal terhidrat.`
        );
      }
    } catch {
      setAiAnswer(
        `Tip Jurulatih Tempatan: Anda telah mengambil ${daySummary.totalCalories} kcal setakat ini. Pastikan minum ${Math.max(0, waterLog.targetGlasses - waterLog.glassesCount)} gelas air lagi dan pilih hidangan tinggi serat.`
      );
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Greeting & Date Navigator */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-[#1E2026] p-4 ring-1 ring-white/5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setNameDraft(profile.name);
              setShowNameModal(true);
            }}
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF5E3A] to-[#FFB800] text-lg font-extrabold text-white shadow-md transition hover:scale-105"
            title="Tukar Nama"
          >
            {profile.name.slice(0, 1).toUpperCase()}
          </button>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-base font-extrabold text-white sm:text-lg">
                Hai, {profile.name}
              </h1>
              <button
                type="button"
                onClick={() => {
                  setNameDraft(profile.name);
                  setShowNameModal(true);
                }}
                className="rounded-lg p-1 text-slate-400 hover:bg-[#262932] hover:text-white"
                aria-label="Ubah nama"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="text-xs text-slate-400">
              {profile.goal}
              {fastingSnapshot.settings.ketoMode ? ' · Mod Keto' : ''}
              {fastingSnapshot.isWeekly52LowDay
                ? ` · Hari 5:2 (${fastingSnapshot.effectiveCalorieTarget} kcal)`
                : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 rounded-2xl bg-[#262932] px-2 py-1.5">
          <button
            type="button"
            onClick={() => setSelectedDate(shiftDateKey(selectedDate, -1))}
            className="rounded-xl p-1.5 text-slate-300 transition hover:bg-[#323642] hover:text-white"
            aria-label="Hari sebelum"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-1.5 px-2 text-xs font-bold text-white">
            <Calendar className="h-3.5 w-3.5 text-[#FF5E3A]" />
            <span>{formatDisplayDate(selectedDate)}</span>
          </div>
          <button
            type="button"
            onClick={() => setSelectedDate(shiftDateKey(selectedDate, 1))}
            className="rounded-xl p-1.5 text-slate-300 transition hover:bg-[#323642] hover:text-white"
            aria-label="Hari seterusnya"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Live Fasting / Eating Window Banner */}
      <button
        type="button"
        onClick={() => setActiveTab('fasting')}
        className="flex w-full items-center justify-between gap-3 rounded-2xl border border-emerald-500/25 bg-[#1B2A26] px-4 py-3 text-left transition hover:border-emerald-400/50"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
            <Flame className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-extrabold text-emerald-300">
              {fastingSnapshot.isFasting
                ? `Sedang Berpuasa · ${fastingSnapshot.activeProtocol.name}`
                : `Tingkap Makan Aktif · ${fastingSnapshot.activeProtocol.name}`}
            </div>
            <div className="tabular-nums text-[11px] text-slate-300">
              {fastingSnapshot.isFasting
                ? `Berlalu ${formatDurationHms(fastingSnapshot.elapsedMs)} · Baki ${formatDurationHms(fastingSnapshot.remainingMs)}`
                : `Tingkap berbuka tamat dalam ${formatDurationHms(fastingSnapshot.eatingWindow.remainingMs)}`}
            </div>
          </div>
        </div>
        <span className="shrink-0 whitespace-nowrap text-xs font-bold text-emerald-400">
          Buka Puasa →
        </span>
      </button>

      {/* Main Calorie Donut */}
      <CalorieDonutCard
        targetCalories={effectiveCalorieTarget}
        consumedCalories={daySummary.totalCalories}
        burnedCalories={totalBurned}
        isWeekly52LowDay={fastingSnapshot.isWeekly52LowDay}
        onAddFoodClick={() => setActiveTab('add')}
      />

      {/* Dual Gradient Cards: Score & Hydration */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-3xl bg-gradient-to-br from-[#FF5E3A] to-[#FF8A3A] p-4 text-white shadow-lg">
          <div className="text-[11px] font-bold uppercase tracking-wider text-white/80">
            Skor Harian
          </div>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="tabular-nums text-3xl font-extrabold">{nutritionScore}</span>
            <span className="text-xs font-semibold text-white/80">/ 100</span>
          </div>
          <p className="mt-2 text-[11px] leading-snug text-white/90">
            {nutritionScore >= 80
              ? 'Imbangan makro & kalori berada di tahap cemerlang.'
              : 'Tambah protein & serat untuk lonjakkan skor anda.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowHydrationModal(true)}
          className="rounded-3xl bg-gradient-to-br from-[#0284C7] to-[#00B4D8] p-4 text-left text-white shadow-lg transition hover:brightness-105"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-white/80">
              Hidrasi Air
            </span>
            <Droplets className="h-4 w-4 text-white/90" />
          </div>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="tabular-nums text-3xl font-extrabold">{waterLog.glassesCount}</span>
            <span className="text-xs font-semibold text-white/80">
              / {waterLog.targetGlasses} gelas
            </span>
          </div>
          <p className="mt-2 text-[11px] leading-snug text-white/90">
            Sasaran {waterInfo.ml} ml · Ketuk untuk butiran
          </p>
        </button>
      </div>

      {/* Macro Progress Grid */}
      <div className="rounded-3xl bg-[#1E2026] p-4 ring-1 ring-white/5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-white">Pecahan Makronutrien</h3>
          <span className="text-[11px] text-slate-400">
            Serat {daySummary.totalFiberG}g · Gula {daySummary.totalSugarG}g
          </span>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[
            {
              label: 'Protein',
              current: daySummary.totalProteinG,
              target: profile.targetProteinG,
              bar: 'bg-[#F87171]',
              text: 'text-[#F87171]',
            },
            {
              label: fastingSnapshot.settings.ketoMode ? 'Karbo Bersih' : 'Karbohidrat',
              current: fastingSnapshot.settings.ketoMode
                ? Math.max(0, Number((daySummary.totalCarbsG - daySummary.totalFiberG).toFixed(1)))
                : daySummary.totalCarbsG,
              target: fastingSnapshot.settings.ketoMode
                ? fastingSnapshot.settings.netCarbLimitG
                : profile.targetCarbsG,
              bar: 'bg-[#3B82F6]',
              text: 'text-[#60A5FA]',
            },
            {
              label: 'Lemak',
              current: daySummary.totalFatG,
              target: profile.targetFatG,
              bar: 'bg-[#F59E0B]',
              text: 'text-[#FBBF24]',
            },
          ].map((macro) => {
            const pct = Math.min(100, Math.round((macro.current / Math.max(1, macro.target)) * 100));
            return (
              <div key={macro.label} className="rounded-2xl bg-[#262932] p-3">
                <div className={`text-[11px] font-bold ${macro.text}`}>{macro.label}</div>
                <div className="mt-1 tabular-nums text-sm font-extrabold text-white">
                  {Math.round(macro.current)}g{' '}
                  <span className="text-[11px] font-medium text-slate-400">
                    / {Math.round(macro.target)}g
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-700">
                  <div
                    className={`h-full rounded-full ${macro.bar} transition-all duration-500`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Step Tracker Card (Crisp White Contrast Card matching Android) */}
      <div className="rounded-3xl bg-white p-5 text-slate-900 shadow-lg">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#ECFDF5] text-[#10B981]">
              <Footprints className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">Penjejak Langkah Harian</h3>
              <p className="text-xs text-slate-500">
                Dikalibrasi berat {profile.weightKg} kg · +{stepState.burnedKcal} kcal dibakar
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className="tabular-nums text-xl font-extrabold text-[#059669]">
              {stepState.steps.toLocaleString()}
            </div>
            <div className="text-[11px] font-medium text-slate-500">
              / {stepState.targetSteps.toLocaleString()} langkah · {stepState.distanceKm} km
            </div>
          </div>
        </div>

        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-[#10B981] transition-all duration-500"
            style={{
              width: `${Math.min(100, Math.round((stepState.steps / stepState.targetSteps) * 100))}%`,
            }}
          />
        </div>

        {/* Placement Mode Selector */}
        <div className="mt-3 flex flex-wrap gap-2">
          {(
            [
              { id: 'HANDBAG', label: 'Beg Tangan' },
              { id: 'POCKET', label: 'Poket / Tangan' },
              { id: 'ULTRA', label: 'Ultra Sensitif' },
            ] as { id: StepPlacementMode; label: string }[]
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setStepPlacementMode(mode.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                stepState.placementMode === mode.id
                  ? 'bg-[#ECFDF5] text-[#059669] ring-1 ring-[#10B981]'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        <div className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-slate-600">
          {PLACEMENT_DESCRIPTIONS[stepState.placementMode]}
        </div>

        {/* Background toggle */}
        <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-100 px-3 py-2">
          <div>
            <div className="text-xs font-bold text-slate-800">Kekal Mengira di Latar Belakang</div>
            <div className="text-[10px] text-slate-500">
              Simpan anggaran langkah automatik sepanjang sesi harian
            </div>
          </div>
          <button
            type="button"
            onClick={() => setBackgroundStepTracking(!stepState.backgroundTrackingEnabled)}
            className={`relative h-6 w-11 rounded-full transition ${
              stepState.backgroundTrackingEnabled ? 'bg-[#10B981]' : 'bg-slate-300'
            }`}
            aria-label="Togol penjejakan latar belakang"
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
                stepState.backgroundTrackingEnabled ? 'left-5' : 'left-0.5'
              }`}
            />
          </button>
        </div>

        {/* Step Controls */}
        <div className="mt-3 grid grid-cols-4 gap-2">
          {[100, 500, 1000].map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => addSteps(amt)}
              className="rounded-xl border border-slate-200 bg-white py-2 text-xs font-extrabold text-[#059669] transition hover:bg-[#ECFDF5]"
            >
              +{amt.toLocaleString()}
            </button>
          ))}
          <button
            type="button"
            onClick={resetSteps}
            className="flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white py-2 text-xs font-bold text-slate-500 transition hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Workout & Exercise Section + Water Quick Tracker */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Workout Section */}
        <div className="overflow-hidden rounded-3xl bg-[#1E2026] ring-1 ring-white/5">
          <div className="relative h-32 w-full overflow-hidden">
            <img
              src="/images/img_workout_session.jpg"
              alt="Sesi Senaman"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1E2026] via-[#1E2026]/40 to-transparent" />
            <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-white">Senaman & Aktiviti</h3>
                <p className="text-[11px] text-slate-300">
                  +{dayExerciseBurned} kcal dibakar ({dayExercises.length} sesi)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowExerciseModal(true)}
                className="flex items-center gap-1 rounded-xl bg-[#FF5E3A] px-3 py-1.5 text-xs font-bold text-white shadow hover:bg-[#e85130]"
              >
                <Plus className="h-3.5 w-3.5" />
                Senaman
              </button>
            </div>
          </div>

          <div className="space-y-2 p-4">
            {dayExercises.length === 0 ? (
              <p className="text-xs text-slate-400">
                Belum ada senaman dicatat hari ini. Tambah aktiviti untuk tingkatkan bajet kalori anda.
              </p>
            ) : (
              dayExercises.map((ex) => (
                <div
                  key={ex.id}
                  className="flex items-center justify-between rounded-2xl bg-[#262932] px-3 py-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <Dumbbell className="h-4 w-4 text-[#FFB800]" />
                    <div>
                      <div className="text-xs font-bold text-white">{ex.name}</div>
                      <div className="text-[11px] text-slate-400">
                        {ex.category} · {ex.durationMin} min
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="tabular-nums text-xs font-extrabold text-[#FFB800]">
                      -{ex.caloriesBurned} kcal
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteExercise(ex.id)}
                      className="rounded-lg p-1 text-slate-400 hover:bg-slate-700 hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Water Tracker + Smart Notifications + Featured Recipe */}
        <div className="space-y-4">
          <div className="rounded-3xl bg-[#1E2026] p-4 ring-1 ring-white/5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-white">Kawalan Minum Air</h3>
                <p className="text-xs text-slate-400">
                  {waterLog.glassesCount * 250} ml daripada {waterLog.targetGlasses * 250} ml
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={removeWaterGlass}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#262932] text-sm font-extrabold text-white hover:bg-[#323642]"
                >
                  −
                </button>
                <span className="tabular-nums min-w-[2.5rem] text-center text-base font-extrabold text-[#38BDF8]">
                  {waterLog.glassesCount}
                </span>
                <button
                  type="button"
                  onClick={addWaterGlass}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0EA5E9] text-sm font-extrabold text-white hover:bg-[#0284C7]"
                >
                  +
                </button>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-8 gap-1.5">
              {Array.from({ length: waterLog.targetGlasses }).map((_, idx) => (
                <div
                  key={idx}
                  className={`h-2.5 rounded-full transition ${
                    idx < waterLog.glassesCount ? 'bg-[#38BDF8]' : 'bg-[#262932]'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Smart Notifications Card */}
          <button
            type="button"
            onClick={() => setShowNotificationModal(true)}
            className="flex w-full items-center gap-3.5 rounded-3xl bg-[#ECFDF5] p-4 text-left text-slate-900 shadow-sm transition hover:bg-[#D1FAE5]"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-[#10B981] shadow-sm">
              <Bell className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <div className="text-sm font-extrabold text-slate-900">
                Pusat Peringatan & Waktu Makan
              </div>
              <p className="text-xs text-slate-600">
                Peringatan sarapan, tengah hari, malam, hidrasi air & semakan baki kalori.
              </p>
            </div>
            <ChevronRight className="h-5 w-5 text-[#059669]" />
          </button>

          {/* AI Coach Card */}
          <div className="flex items-center justify-between gap-3 rounded-3xl bg-white p-4 text-slate-900 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-extrabold text-slate-900">Tanya Jurulatih AI</div>
                <p className="text-xs text-slate-500">
                  Cadangan makan malam & strategi makro ikut baki kalori anda.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowAiCoachModal(true)}
              className="shrink-0 whitespace-nowrap rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800"
            >
              Tanya AI
            </button>
          </div>
        </div>
      </div>

      {/* Featured Recipe Card */}
      <button
        type="button"
        onClick={() => setShowFeaturedRecipeModal(true)}
        className="flex w-full flex-col overflow-hidden rounded-3xl bg-[#1E2026] text-left ring-1 ring-white/5 transition hover:ring-[#FF5E3A]/40 sm:flex-row"
      >
        <img
          src="/images/img_featured_recipe_1791537943312.jpg"
          alt="Resipi Pilihan Hari Ini"
          className="h-40 w-full object-cover sm:h-auto sm:w-48"
        />
        <div className="flex flex-1 flex-col justify-center p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#FFB800]">
            Resipi Pilihan Hari Ini
          </div>
          <h3 className="mt-1 text-base font-extrabold text-white">
            Tauhu Kukus Sayuran & Telur Bijan
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            245 kcal · P 19g · K 12g · L 13g — Hidangan bajet rendah kalori dan cepat disiapkan dalam 12 minit.
          </p>
        </div>
      </button>

      {/* Categorized Food Diary */}
      <div className="rounded-3xl bg-white p-5 text-slate-900 shadow-lg">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Diari Makanan ({formatDisplayDate(selectedDate)})
            </h2>
            <p className="text-xs text-slate-500">
              {dayMeals.length} item · Jumlah {daySummary.totalCalories} kcal
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={copyYesterdayMeals}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
            >
              <Copy className="h-3.5 w-3.5" />
              Salin Semalam
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('add')}
              className="flex items-center gap-1 rounded-xl bg-[#10B981] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#059669]"
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {Object.entries(mealsByCategory).map(([category, list]) => {
            const catKcal = list.reduce((s, m) => s + m.calories, 0);
            return (
              <div key={category} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Utensils className="h-4 w-4 text-[#10B981]" />
                    <h3 className="text-xs font-extrabold uppercase tracking-wide text-slate-700">
                      {category}
                    </h3>
                  </div>
                  <span className="tabular-nums text-xs font-extrabold text-slate-800">
                    {catKcal} kcal
                  </span>
                </div>

                {list.length === 0 ? (
                  <p className="text-xs text-slate-400">Tiada rekod lagi</p>
                ) : (
                  <div className="space-y-2">
                    {list.map((meal) => (
                      <div
                        key={meal.id}
                        className="flex items-center justify-between gap-3 rounded-xl bg-white px-3 py-2.5 shadow-xs ring-1 ring-slate-100"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-bold text-slate-900">
                            {meal.foodName}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {meal.servingSize} · P {Math.round(meal.proteinG)}g · K{' '}
                            {Math.round(meal.carbsG)}g · L {Math.round(meal.fatG)}g
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="tabular-nums text-xs font-extrabold text-[#FF5E3A]">
                            {meal.calories} kcal
                          </span>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteMeal(meal)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            aria-label="Padam makanan"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Modals */}
      {showNameModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-5 text-slate-900 shadow-2xl">
            <h3 className="text-base font-extrabold">Ubah Nama Panggilan</h3>
            <input
              type="text"
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              className="mt-3 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold focus:border-[#10B981] focus:outline-none"
            />
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setShowNameModal(false)}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-600"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  updateProfile({ name: nameDraft.trim() || 'Pengguna' });
                  setShowNameModal(false);
                }}
                className="flex-1 rounded-xl bg-[#10B981] py-2.5 text-xs font-bold text-white"
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {showHydrationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 text-slate-900 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">Butiran Keperluan Hidrasi</h3>
              <button
                type="button"
                onClick={() => setShowHydrationModal(false)}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 rounded-2xl bg-sky-50 p-4 text-sky-900">
              <div className="tabular-nums text-2xl font-extrabold">
                {waterInfo.ml} ml ({waterInfo.glasses} gelas)
              </div>
              <p className="mt-1 text-xs">
                Dilaraskan untuk {profile.weightKg} kg · {profile.age} tahun · {profile.gender} ·{' '}
                {profile.activityLevel} ({waterInfo.liters} L/hari)
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between rounded-2xl border border-slate-200 p-4">
              <span className="text-sm font-bold">Kemajuan Hari Ini</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={removeWaterGlass}
                  className="h-9 w-9 rounded-xl bg-slate-100 font-bold"
                >
                  −
                </button>
                <span className="tabular-nums text-lg font-extrabold text-sky-600">
                  {waterLog.glassesCount} / {waterLog.targetGlasses}
                </span>
                <button
                  type="button"
                  onClick={addWaterGlass}
                  className="h-9 w-9 rounded-xl bg-sky-500 font-bold text-white"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showExerciseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addExercise({
                name: exName.trim() || 'Senaman',
                durationMin: Math.max(1, parseInt(exDuration, 10) || 20),
                caloriesBurned: Math.max(10, parseInt(exCalories, 10) || 120),
                category: exCategory,
              });
              setShowExerciseModal(false);
            }}
            className="w-full max-w-md space-y-4 rounded-3xl bg-white p-6 text-slate-900 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">Tambah Aktiviti Senaman</h3>
              <button
                type="button"
                onClick={() => setShowExerciseModal(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Nama Aktiviti</label>
              <input
                type="text"
                value={exName}
                onChange={(e) => setExName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Kategori</label>
              <div className="grid grid-cols-2 gap-2">
                {(['Kardio', 'Kekuatan', 'Yoga/Regangan', 'Aktiviti Harian'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setExCategory(cat)}
                    className={`rounded-xl border py-2 text-xs font-bold ${
                      exCategory === cat
                        ? 'border-[#10B981] bg-[#ECFDF5] text-[#059669]'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Tempoh (min)</label>
                <input
                  type="number"
                  value={exDuration}
                  onChange={(e) => setExDuration(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Kalori Dibakar</label>
                <input
                  type="number"
                  value={exCalories}
                  onChange={(e) => setExCalories(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-2xl bg-[#FF5E3A] py-3 text-sm font-extrabold text-white"
            >
              Simpan Senaman
            </button>
          </form>
        </div>
      )}

      {showNotificationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-h-[88vh] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-6 text-slate-900 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-[#10B981]" />
                <h3 className="text-base font-extrabold">Pusat Notifikasi & Jadual</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowNotificationModal(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-3 rounded-2xl bg-[#ECFDF5] p-3.5 text-xs text-slate-700">
              <div className="font-extrabold text-[#059669]">Jadual Peringatan NutriSync:</div>
              <ul className="mt-1.5 space-y-1">
                <li>08:00 AM — Waktu Sarapan & Mulakan Hari</li>
                <li>12:30 PM — Makan Tengah Hari & Semak Bajet Kalori</li>
                <li>03:30 PM — Peringatan Hidrasi {waterLog.targetGlasses} Gelas Air</li>
                <li>07:30 PM — Makan Malam & Semakan Sasaran Protein</li>
              </ul>
              {notifPerm === 'default' && typeof Notification !== 'undefined' && (
                <button
                  type="button"
                  onClick={async () => {
                    const p = await Notification.requestPermission();
                    setNotifPerm(p);
                  }}
                  className="mt-3 w-full rounded-xl bg-[#FF5E3A] py-2 font-bold text-white"
                >
                  Benarkan Notifikasi Pelayar
                </button>
              )}
            </div>

            <div className="mt-4 space-y-2">
              {[
                {
                  title: 'Peringatan Waktu Sarapan',
                  sub: 'Mengingatkan catat sarapan pagi (08:00)',
                  action: () =>
                    sendWebNotification(
                      'Masa untuk Sarapan!',
                      'Catat sarapan anda di NutriSync untuk kekalkan momentum.'
                    ),
                },
                {
                  title: 'Semakan Bajet Kalori Semasa',
                  sub: `Baki semasa: ${Math.max(0, effectiveCalorieTarget + totalBurned - daySummary.totalCalories)} kcal`,
                  action: () =>
                    sendWebNotification(
                      'Semakan Kalori NutriSync',
                      `Anda telah ambil ${daySummary.totalCalories} daripada ${effectiveCalorieTarget} kcal.`
                    ),
                },
                {
                  title: 'Peringatan Hidrasi Air',
                  sub: `Capai sasaran ${waterLog.targetGlasses} gelas (ikut profil)`,
                  action: () =>
                    sendWebNotification(
                      'Masa Minum Air!',
                      `Kemajuan semasa: ${waterLog.glassesCount}/${waterLog.targetGlasses} gelas.`
                    ),
                },
                {
                  title: 'Semakan Sasaran Protein',
                  sub: `Protein semasa: ${Math.round(daySummary.totalProteinG)}/${profile.targetProteinG}g`,
                  action: () =>
                    sendWebNotification(
                      'Semakan Protein',
                      `Baki protein harian: ${Math.max(0, profile.targetProteinG - Math.round(daySummary.totalProteinG))}g lagi.`
                    ),
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-slate-100 bg-slate-50 p-3"
                >
                  <div>
                    <div className="text-xs font-extrabold text-slate-900">{item.title}</div>
                    <div className="text-[11px] text-slate-500">{item.sub}</div>
                  </div>
                  <button
                    type="button"
                    onClick={item.action}
                    className="shrink-0 rounded-xl bg-[#10B981] px-3 py-1.5 text-xs font-bold text-white"
                  >
                    Uji
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {showAiCoachModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 text-slate-900 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-indigo-600" />
                <h3 className="text-base font-extrabold">Jurulatih Pemakanan AI</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAiCoachModal(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Tanya cadangan makan malam, penukaran makanan sihat, atau strategi kalori.
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {[
                'Apa cadangan makan malam bawah 400 kcal?',
                'Bagaimana cukupkan baki protein hari ini?',
                'Sesuai tak makan buah waktu malam?',
              ].map((presetQ) => (
                <button
                  key={presetQ}
                  type="button"
                  onClick={() => setAiQuestion(presetQ)}
                  className="rounded-xl bg-slate-100 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-200"
                >
                  {presetQ}
                </button>
              ))}
            </div>
            <form onSubmit={handleAskAi} className="mt-3 flex gap-2">
              <input
                type="text"
                value={aiQuestion}
                onChange={(e) => setAiQuestion(e.target.value)}
                placeholder="Taip soalan pemakanan anda..."
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={aiLoading}
                className="flex items-center justify-center rounded-xl bg-indigo-600 px-4 text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
            {aiLoading && <p className="mt-3 text-xs text-slate-500">Menjana jawapan...</p>}
            {aiAnswer && (
              <div className="mt-3 whitespace-pre-line rounded-2xl bg-indigo-50 p-3.5 text-xs leading-relaxed text-slate-800">
                {aiAnswer}
              </div>
            )}
          </div>
        </div>
      )}

      {showFeaturedRecipeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 text-slate-900 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">Tauhu Kukus Sayuran & Telur</h3>
              <button
                type="button"
                onClick={() => setShowFeaturedRecipeModal(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-600">
              150g Tauhu lembut, 1 biji telur, 80g sawi, 1 sdt kicap cair & 1/2 sdt minyak bijan.
              Kukus 8 minit sehingga gebu.
            </p>
            <div className="mt-3 rounded-2xl bg-[#ECFDF5] p-3 text-xs font-bold text-[#059669]">
              245 kcal · Protein 19g · Karbo 12g · Lemak 13g
            </div>
            <div className="mt-4">
              <MealTypeSelector
                selected="Makan Malam"
                onSelect={(mealType) => {
                  logFoodItem(
                    {
                      id: 'featured_tofu',
                      name: 'Tauhu Kukus Sayuran & Telur',
                      servingSize: '1 mangkuk (280g)',
                      calories: 245,
                      proteinG: 19,
                      carbsG: 12,
                      fatG: 13,
                      fiberG: 3.2,
                      sugarG: 2.5,
                      sodiumMg: 480,
                      saturatedFatG: 2.8,
                    },
                    mealType
                  );
                  setShowFeaturedRecipeModal(false);
                }}
              />
              <p className="mt-2 text-center text-[11px] text-slate-400">
                Pilih waktu makan untuk terus mencatat ke diari
              </p>
            </div>
          </div>
        </div>
      )}

      {confirmDeleteMeal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-5 text-slate-900 shadow-2xl">
            <h3 className="text-base font-extrabold">Padam Rekod Makanan?</h3>
            <p className="mt-1 text-xs text-slate-600">
              Adakah anda pasti mahu memadam "{confirmDeleteMeal.foodName}" ({confirmDeleteMeal.calories}{' '}
              kcal)?
            </p>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteMeal(null)}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-600"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteMealLog(confirmDeleteMeal.id);
                  setConfirmDeleteMeal(null);
                }}
                className="flex-1 rounded-xl bg-rose-600 py-2.5 text-xs font-bold text-white"
              >
                Padam
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
