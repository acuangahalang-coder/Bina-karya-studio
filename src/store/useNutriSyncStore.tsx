import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DailySummary,
  ExerciseLog,
  FastingSession,
  FastingSettings,
  FastingSnapshot,
  FoodItem,
  MealLog,
  MealType,
  ScreenTab,
  StepDayState,
  StepPlacementMode,
  UserProfile,
  WaterLog,
  WeightLog,
} from '../types';
import {
  buildDefaultUserProfile,
  calculateTargetWater,
} from '../utils/profileCalculator';
import {
  buildFastingSnapshot,
  createDefaultFastingSettings,
  isProtocolLocked,
  resolveProtocol,
} from '../utils/fastingEngine';
import { computeKetoTargets } from '../utils/ketoTargetsCalculator';
import {
  loadStepsForDate,
  saveStepSettings,
  saveStepsForDate,
} from '../utils/stepTracker';

const STORAGE_KEYS = {
  PROFILE: 'nutrisync_profile_v1',
  MEALS: 'nutrisync_meals_v1',
  WATER: 'nutrisync_water_v1',
  WEIGHTS: 'nutrisync_weights_v1',
  EXERCISES: 'nutrisync_exercises_v1',
  FASTING_ACTIVE: 'nutrisync_fasting_active_v1',
  FASTING_HISTORY: 'nutrisync_fasting_history_v1',
  FASTING_SETTINGS: 'nutrisync_fasting_settings_v1',
  SEEDED: 'nutrisync_seeded_v1',
};

export function formatDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  return formatDateKey(dt);
}

export function formatDisplayDate(dateKey: string): string {
  const today = formatDateKey(new Date());
  const yesterday = shiftDateKey(today, -1);
  if (dateKey === today) return 'Hari Ini';
  if (dateKey === yesterday) return 'Semalam';
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const months = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogos', 'Sep', 'Okt', 'Nov', 'Dis'];
  const days = ['Ahd', 'Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab'];
  return `${days[dt.getDay()]}, ${d} ${months[m - 1]}`;
}

function safeLoad<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeSave<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage limits
  }
}

function seedInitialData(): {
  profile: UserProfile;
  meals: MealLog[];
  waterLogs: Record<string, WaterLog>;
  weights: WeightLog[];
  exercises: ExerciseLog[];
  fastingHistory: FastingSession[];
} {
  const today = formatDateKey(new Date());
  const d1 = shiftDateKey(today, -1);
  const d2 = shiftDateKey(today, -2);
  const d3 = shiftDateKey(today, -3);
  const d4 = shiftDateKey(today, -4);
  const d5 = shiftDateKey(today, -5);
  const d6 = shiftDateKey(today, -6);

  const now = Date.now();
  const profile = buildDefaultUserProfile();

  const meals: MealLog[] = [
    {
      id: 'seed_m1',
      date: today,
      mealType: 'Sarapan',
      foodName: 'Oatmeal Kosong & Telur Rebus',
      servingSize: '1 mangkuk + 2 biji',
      calories: 350,
      proteinG: 20,
      carbsG: 34.1,
      fatG: 14.1,
      fiberG: 4.5,
      sugarG: 3.6,
      sodiumMg: 169,
      saturatedFatG: 4.1,
      timestampMs: now - 5 * 3600000,
    },
    {
      id: 'seed_m2',
      date: today,
      mealType: 'Makan Tengah Hari',
      foodName: 'Nasi Kerabu Ayam Bakar',
      servingSize: '1 pinggan (340g)',
      calories: 490,
      proteinG: 29,
      carbsG: 58,
      fatG: 15,
      fiberG: 4.5,
      sugarG: 4,
      sodiumMg: 640,
      saturatedFatG: 4,
      timestampMs: now - 2.5 * 3600000,
    },
    {
      id: 'seed_m3',
      date: today,
      mealType: 'Snek',
      foodName: 'Pisang Berangan & Greek Yogurt',
      servingSize: '1 biji + 1 cawan kecil',
      calories: 210,
      proteinG: 15.3,
      carbsG: 33,
      fatG: 2.9,
      fiberG: 3.1,
      sugarG: 19,
      sodiumMg: 66,
      saturatedFatG: 1.6,
      timestampMs: now - 1 * 3600000,
    },
    {
      id: 'seed_m4',
      date: d1,
      mealType: 'Sarapan',
      foodName: 'Capati + Kuah Dal & Teh O Kosong',
      servingSize: '1 keping + 1 gelas',
      calories: 197,
      proteinG: 6.5,
      carbsG: 33.5,
      fatG: 3.5,
      fiberG: 4,
      sugarG: 1.5,
      sodiumMg: 315,
      saturatedFatG: 0.8,
      timestampMs: now - 28 * 3600000,
    },
    {
      id: 'seed_m5',
      date: d1,
      mealType: 'Makan Tengah Hari',
      foodName: 'Nasi Ayam Kukus (Tanpa Kulit)',
      servingSize: '1 pinggan (330g)',
      calories: 460,
      proteinG: 31,
      carbsG: 60,
      fatG: 10,
      fiberG: 2,
      sugarG: 2,
      sodiumMg: 690,
      saturatedFatG: 2.5,
      timestampMs: now - 24 * 3600000,
    },
    {
      id: 'seed_m6',
      date: d1,
      mealType: 'Makan Malam',
      foodName: 'Ikan Salmon Bakar & Sayur Campur',
      servingSize: '1 set (300g)',
      calories: 415,
      proteinG: 34.5,
      carbsG: 10,
      fatG: 26,
      fiberG: 3.5,
      sugarG: 3,
      sodiumMg: 515,
      saturatedFatG: 5.2,
      timestampMs: now - 20 * 3600000,
    },
    {
      id: 'seed_m7',
      date: d2,
      mealType: 'Makan Tengah Hari',
      foodName: 'Nasi Lemak Biasa (Telur Rebus)',
      servingSize: '1 bungkus',
      calories: 390,
      proteinG: 12,
      carbsG: 52,
      fatG: 15,
      fiberG: 2.5,
      sugarG: 4,
      sodiumMg: 480,
      saturatedFatG: 6,
      timestampMs: now - 48 * 3600000,
    },
    {
      id: 'seed_m8',
      date: d2,
      mealType: 'Makan Malam',
      foodName: 'Dada Ayam Panggang & Brokoli',
      servingSize: '1 set',
      calories: 345,
      proteinG: 45,
      carbsG: 12,
      fatG: 11,
      fiberG: 4,
      sugarG: 2,
      sodiumMg: 340,
      saturatedFatG: 2.5,
      timestampMs: now - 44 * 3600000,
    },
    {
      id: 'seed_m9',
      date: d3,
      mealType: 'Makan Tengah Hari',
      foodName: 'Bihun Sup Ayam & Epal',
      servingSize: '1 set',
      calories: 405,
      proteinG: 19.5,
      carbsG: 69,
      fatG: 6.8,
      fiberG: 6.4,
      sugarG: 21,
      sodiumMg: 822,
      saturatedFatG: 1.6,
      timestampMs: now - 72 * 3600000,
    },
    {
      id: 'seed_m10',
      date: d4,
      mealType: 'Makan Tengah Hari',
      foodName: 'Asam Laksa Pulau Pinang',
      servingSize: '1 mangkuk',
      calories: 365,
      proteinG: 19,
      carbsG: 54,
      fatG: 7.5,
      fiberG: 3.5,
      sugarG: 5,
      sodiumMg: 980,
      saturatedFatG: 1.8,
      timestampMs: now - 96 * 3600000,
    },
    {
      id: 'seed_m11',
      date: d5,
      mealType: 'Makan Tengah Hari',
      foodName: 'Sate Ayam & Ketupat',
      servingSize: '5 cucuk',
      calories: 480,
      proteinG: 26,
      carbsG: 44,
      fatG: 22,
      fiberG: 3,
      sugarG: 7,
      sodiumMg: 540,
      saturatedFatG: 4.5,
      timestampMs: now - 120 * 3600000,
    },
    {
      id: 'seed_m12',
      date: d6,
      mealType: 'Makan Tengah Hari',
      foodName: 'Tom Yam Ayam & Nasi Putih',
      servingSize: '1 set',
      calories: 464,
      proteinG: 24.5,
      carbsG: 65,
      fatG: 10.5,
      fiberG: 2.8,
      sugarG: 4.2,
      sodiumMg: 1105,
      saturatedFatG: 2.6,
      timestampMs: now - 144 * 3600000,
    },
  ];

  const targetW = calculateTargetWater(
    profile.weightKg,
    profile.age,
    profile.gender,
    profile.activityLevel
  ).glasses;

  const waterLogs: Record<string, WaterLog> = {
    [today]: { date: today, glassesCount: 5, targetGlasses: targetW },
  };

  const weights: WeightLog[] = [
    { id: 'w1', date: shiftDateKey(today, -21), weightKg: 72.1, timestampMs: now - 21 * 86400000 },
    { id: 'w2', date: shiftDateKey(today, -14), weightKg: 71.4, timestampMs: now - 14 * 86400000 },
    { id: 'w3', date: shiftDateKey(today, -7), weightKg: 70.6, timestampMs: now - 7 * 86400000 },
    { id: 'w4', date: today, weightKg: 70.0, timestampMs: now },
  ];

  const exercises: ExerciseLog[] = [
    {
      id: 'ex1',
      date: today,
      name: 'Berjalan Pantas Pagi',
      durationMin: 25,
      caloriesBurned: 120,
      category: 'Kardio',
      timestampMs: now - 4 * 3600000,
    },
  ];

  const fastingHistory: FastingSession[] = [
    {
      id: 'f_seed_1',
      protocolId: 'if_16_8',
      protocolName: '16:8 Klasik',
      targetHours: 16,
      startAtMs: now - 42 * 3600000,
      plannedEndAtMs: now - 26 * 3600000,
      actualEndAtMs: now - 25.5 * 3600000,
      status: 'COMPLETED',
      moodRating: 5,
      note: 'Rasa segar & bertenaga',
      stopReason: 'auto',
    },
    {
      id: 'f_seed_2',
      protocolId: 'if_14_10',
      protocolName: '14:10 Ringan',
      targetHours: 14,
      startAtMs: now - 66 * 3600000,
      plannedEndAtMs: now - 52 * 3600000,
      actualEndAtMs: now - 51.8 * 3600000,
      status: 'COMPLETED',
      moodRating: 4,
      note: null,
      stopReason: 'manual',
    },
  ];

  return { profile, meals, waterLogs, weights, exercises, fastingHistory };
}

export interface ToastMessage {
  id: string;
  text: string;
}

interface NutriSyncContextValue {
  activeTab: ScreenTab;
  setActiveTab: (tab: ScreenTab) => void;
  selectedDate: string;
  setSelectedDate: (dateKey: string) => void;
  profile: UserProfile;
  meals: MealLog[];
  dayMeals: MealLog[];
  daySummary: DailySummary;
  waterLog: WaterLog;
  weights: WeightLog[];
  dayExercises: ExerciseLog[];
  dayExerciseBurned: number;
  stepState: StepDayState;
  fastingSnapshot: FastingSnapshot;
  fastingHistory: FastingSession[];
  toasts: ToastMessage[];
  showToast: (text: string) => void;
  dismissToast: (id: string) => void;
  getMealsForDate: (dateKey: string) => MealLog[];
  getSummaryForDate: (dateKey: string) => DailySummary;
  logFoodItem: (item: FoodItem, mealType: MealType | string, dateKey?: string) => void;
  deleteMealLog: (mealId: string) => void;
  copyYesterdayMeals: () => void;
  addWaterGlass: () => void;
  removeWaterGlass: () => void;
  addExercise: (ex: Omit<ExerciseLog, 'id' | 'date' | 'timestampMs'>) => void;
  deleteExercise: (id: string) => void;
  addWeightLog: (weightKg: number, dateKey?: string) => void;
  deleteWeightLog: (id: string) => void;
  updateProfile: (partial: Partial<UserProfile>) => void;
  updateMacroGoals: (calories: number, proteinG: number, carbsG: number, fatG: number) => void;
  completeOnboarding: (profile: UserProfile) => void;
  addSteps: (delta: number) => void;
  resetSteps: () => void;
  setStepPlacementMode: (mode: StepPlacementMode) => void;
  setBackgroundStepTracking: (enabled: boolean) => void;
  startFast: (startOffsetMs?: number) => void;
  endFast: (moodRating: number | null, stopReason: 'manual' | 'symptoms', note?: string) => void;
  extendFastOneHour: () => void;
  adjustFastStart: (newStartAtMs: number) => void;
  selectFastingProtocol: (protocolId: string, customHours?: number) => { ok: boolean; error?: string };
  updateFastingSettings: (next: FastingSettings) => void;
  applyKetoTargetsToProfile: (settingsDraft: FastingSettings) => void;
  toggleElectrolyte: (kind: 'sodium' | 'potassium' | 'magnesium') => void;
}

const NutriSyncContext = createContext<NutriSyncContextValue | null>(null);

export const NutriSyncProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = useMemo(() => {
    const alreadySeeded = safeLoad<boolean>(STORAGE_KEYS.SEEDED, false);
    if (!alreadySeeded) {
      const seeded = seedInitialData();
      safeSave(STORAGE_KEYS.PROFILE, seeded.profile);
      safeSave(STORAGE_KEYS.MEALS, seeded.meals);
      safeSave(STORAGE_KEYS.WATER, seeded.waterLogs);
      safeSave(STORAGE_KEYS.WEIGHTS, seeded.weights);
      safeSave(STORAGE_KEYS.EXERCISES, seeded.exercises);
      safeSave(STORAGE_KEYS.FASTING_HISTORY, seeded.fastingHistory);
      safeSave(STORAGE_KEYS.SEEDED, true);
      return seeded;
    }
    return {
      profile: safeLoad<UserProfile>(STORAGE_KEYS.PROFILE, buildDefaultUserProfile()),
      meals: safeLoad<MealLog[]>(STORAGE_KEYS.MEALS, []),
      waterLogs: safeLoad<Record<string, WaterLog>>(STORAGE_KEYS.WATER, {}),
      weights: safeLoad<WeightLog[]>(STORAGE_KEYS.WEIGHTS, []),
      exercises: safeLoad<ExerciseLog[]>(STORAGE_KEYS.EXERCISES, []),
      fastingHistory: safeLoad<FastingSession[]>(STORAGE_KEYS.FASTING_HISTORY, []),
    };
  }, []);

  const [activeTab, setActiveTab] = useState<ScreenTab>('dashboard');
  const [selectedDate, setSelectedDate] = useState<string>(() => formatDateKey(new Date()));
  const [profile, setProfile] = useState<UserProfile>(initial.profile);
  const [meals, setMeals] = useState<MealLog[]>(initial.meals);
  const [waterLogs, setWaterLogs] = useState<Record<string, WaterLog>>(initial.waterLogs);
  const [weights, setWeights] = useState<WeightLog[]>(initial.weights);
  const [exercises, setExercises] = useState<ExerciseLog[]>(initial.exercises);
  const [activeFast, setActiveFast] = useState<FastingSession | null>(() =>
    safeLoad<FastingSession | null>(STORAGE_KEYS.FASTING_ACTIVE, null)
  );
  const [fastingHistory, setFastingHistory] = useState<FastingSession[]>(initial.fastingHistory);
  const [fastingSettings, setFastingSettings] = useState<FastingSettings>(() =>
    safeLoad<FastingSettings>(STORAGE_KEYS.FASTING_SETTINGS, createDefaultFastingSettings())
  );
  const [stepVersion, setStepVersion] = useState(0);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((text: string) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Persist changes
  useEffect(() => safeSave(STORAGE_KEYS.PROFILE, profile), [profile]);
  useEffect(() => safeSave(STORAGE_KEYS.MEALS, meals), [meals]);
  useEffect(() => safeSave(STORAGE_KEYS.WATER, waterLogs), [waterLogs]);
  useEffect(() => safeSave(STORAGE_KEYS.WEIGHTS, weights), [weights]);
  useEffect(() => safeSave(STORAGE_KEYS.EXERCISES, exercises), [exercises]);
  useEffect(() => safeSave(STORAGE_KEYS.FASTING_ACTIVE, activeFast), [activeFast]);
  useEffect(() => safeSave(STORAGE_KEYS.FASTING_HISTORY, fastingHistory), [fastingHistory]);
  useEffect(() => safeSave(STORAGE_KEYS.FASTING_SETTINGS, fastingSettings), [fastingSettings]);

  // 1-second fasting ticker & auto-complete
  useEffect(() => {
    const timer = setInterval(() => {
      const currentNow = Date.now();
      setNowMs(currentNow);
      if (activeFast && activeFast.status === 'ACTIVE' && currentNow >= activeFast.plannedEndAtMs) {
        const completed: FastingSession = {
          ...activeFast,
          actualEndAtMs: activeFast.plannedEndAtMs,
          status: 'COMPLETED',
          stopReason: 'auto',
          moodRating: 5,
        };
        setActiveFast(null);
        setFastingHistory((prev) => [completed, ...prev]);
        showToast(`Tahniah! Sesi puasa ${completed.protocolName} (${completed.targetHours}j) telah selesai!`);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [activeFast, showToast]);

  const getMealsForDate = useCallback(
    (dateKey: string) => meals.filter((m) => m.date === dateKey).sort((a, b) => b.timestampMs - a.timestampMs),
    [meals]
  );

  const getSummaryForDate = useCallback(
    (dateKey: string): DailySummary => {
      const dayList = meals.filter((m) => m.date === dateKey);
      return dayList.reduce<DailySummary>(
        (acc, m) => ({
          date: dateKey,
          totalCalories: acc.totalCalories + m.calories,
          totalProteinG: Number((acc.totalProteinG + m.proteinG).toFixed(1)),
          totalCarbsG: Number((acc.totalCarbsG + m.carbsG).toFixed(1)),
          totalFatG: Number((acc.totalFatG + m.fatG).toFixed(1)),
          totalFiberG: Number((acc.totalFiberG + m.fiberG).toFixed(1)),
          totalSugarG: Number((acc.totalSugarG + m.sugarG).toFixed(1)),
          totalSodiumMg: acc.totalSodiumMg + m.sodiumMg,
        }),
        {
          date: dateKey,
          totalCalories: 0,
          totalProteinG: 0,
          totalCarbsG: 0,
          totalFatG: 0,
          totalFiberG: 0,
          totalSugarG: 0,
          totalSodiumMg: 0,
        }
      );
    },
    [meals]
  );

  const dayMeals = useMemo(() => getMealsForDate(selectedDate), [getMealsForDate, selectedDate]);
  const daySummary = useMemo(() => getSummaryForDate(selectedDate), [getSummaryForDate, selectedDate]);

  const targetWaterGlasses = useMemo(
    () =>
      calculateTargetWater(
        profile.weightKg,
        profile.age,
        profile.gender,
        profile.activityLevel
      ).glasses,
    [profile.weightKg, profile.age, profile.gender, profile.activityLevel]
  );

  const waterLog: WaterLog = useMemo(() => {
    const existing = waterLogs[selectedDate];
    return existing
      ? { ...existing, targetGlasses: targetWaterGlasses }
      : { date: selectedDate, glassesCount: 0, targetGlasses: targetWaterGlasses };
  }, [waterLogs, selectedDate, targetWaterGlasses]);

  const dayExercises = useMemo(
    () => exercises.filter((e) => e.date === selectedDate),
    [exercises, selectedDate]
  );

  const dayExerciseBurned = useMemo(
    () => dayExercises.reduce((s, e) => s + e.caloriesBurned, 0),
    [dayExercises]
  );

  const stepState = useMemo(() => {
    void stepVersion;
    return loadStepsForDate(selectedDate, profile.weightKg);
  }, [selectedDate, profile.weightKg, stepVersion]);

  const fastingSnapshot = useMemo(() => {
    // Reset daily electrolyte checklist when date rolls over
    const todayKey = formatDateKey(new Date(nowMs));
    const normalizedSettings =
      fastingSettings.electrolyteDayKey === todayKey
        ? fastingSettings
        : {
            ...fastingSettings,
            electrolyteSodiumDone: false,
            electrolytePotassiumDone: false,
            electrolyteMagnesiumDone: false,
            electrolyteDayKey: todayKey,
          };
    return buildFastingSnapshot(activeFast, fastingHistory, normalizedSettings, profile, nowMs);
  }, [activeFast, fastingHistory, fastingSettings, profile, nowMs]);

  const logFoodItem = useCallback(
    (item: FoodItem, mealType: MealType | string, dateKey = selectedDate) => {
      const entry: MealLog = {
        id: `meal_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        date: dateKey,
        mealType,
        foodName: item.name,
        servingSize: item.servingSize,
        calories: Math.round(item.calories),
        proteinG: Number(item.proteinG.toFixed(1)),
        carbsG: Number(item.carbsG.toFixed(1)),
        fatG: Number(item.fatG.toFixed(1)),
        fiberG: Number((item.fiberG ?? 0).toFixed(1)),
        sugarG: Number((item.sugarG ?? 0).toFixed(1)),
        sodiumMg: Math.round(item.sodiumMg ?? 0),
        saturatedFatG: Number((item.saturatedFatG ?? 0).toFixed(1)),
        timestampMs: Date.now(),
      };
      setMeals((prev) => [entry, ...prev]);
      showToast(`"${item.name}" (${entry.calories} kcal) dicatat ke ${mealType}.`);
    },
    [selectedDate, showToast]
  );

  const deleteMealLog = useCallback(
    (mealId: string) => {
      setMeals((prev) => prev.filter((m) => m.id !== mealId));
      showToast('Rekod makanan dipadam.');
    },
    [showToast]
  );

  const copyYesterdayMeals = useCallback(() => {
    const yesterdayKey = shiftDateKey(selectedDate, -1);
    const yesterdayMeals = meals.filter((m) => m.date === yesterdayKey);
    if (yesterdayMeals.length === 0) {
      showToast('Tiada rekod makanan semalam untuk disalin.');
      return;
    }
    const now = Date.now();
    const cloned = yesterdayMeals.map((m, idx) => ({
      ...m,
      id: `meal_copy_${now}_${idx}`,
      date: selectedDate,
      timestampMs: now + idx,
    }));
    setMeals((prev) => [...cloned, ...prev]);
    showToast(`${cloned.length} makanan daripada semalam disalin.`);
  }, [meals, selectedDate, showToast]);

  const addWaterGlass = useCallback(() => {
    setWaterLogs((prev) => {
      const current = prev[selectedDate]?.glassesCount ?? 0;
      const next = Math.min(24, current + 1);
      return {
        ...prev,
        [selectedDate]: { date: selectedDate, glassesCount: next, targetGlasses: targetWaterGlasses },
      };
    });
  }, [selectedDate, targetWaterGlasses]);

  const removeWaterGlass = useCallback(() => {
    setWaterLogs((prev) => {
      const current = prev[selectedDate]?.glassesCount ?? 0;
      const next = Math.max(0, current - 1);
      return {
        ...prev,
        [selectedDate]: { date: selectedDate, glassesCount: next, targetGlasses: targetWaterGlasses },
      };
    });
  }, [selectedDate, targetWaterGlasses]);

  const addExercise = useCallback(
    (ex: Omit<ExerciseLog, 'id' | 'date' | 'timestampMs'>) => {
      const entry: ExerciseLog = {
        ...ex,
        id: `ex_${Date.now()}`,
        date: selectedDate,
        timestampMs: Date.now(),
      };
      setExercises((prev) => [entry, ...prev]);
      showToast(`Senaman "${ex.name}" (-${ex.caloriesBurned} kcal) direkodkan.`);
    },
    [selectedDate, showToast]
  );

  const deleteExercise = useCallback((id: string) => {
    setExercises((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const addWeightLog = useCallback(
    (weightKg: number, dateKey = formatDateKey(new Date())) => {
      const entry: WeightLog = {
        id: `wt_${Date.now()}`,
        date: dateKey,
        weightKg: Number(weightKg.toFixed(1)),
        timestampMs: Date.now(),
      };
      setWeights((prev) => [...prev, entry]);
      setProfile((prev) => ({ ...prev, weightKg: entry.weightKg }));
      showToast(`Berat terkini ${entry.weightKg} kg disimpan.`);
    },
    [showToast]
  );

  const deleteWeightLog = useCallback((id: string) => {
    setWeights((prev) => prev.filter((w) => w.id !== id));
  }, []);

  const updateProfile = useCallback(
    (partial: Partial<UserProfile>) => {
      setProfile((prev) => ({ ...prev, ...partial }));
      showToast('Profil dikemas kini.');
    },
    [showToast]
  );

  const updateMacroGoals = useCallback(
    (calories: number, proteinG: number, carbsG: number, fatG: number) => {
      setProfile((prev) => ({
        ...prev,
        targetCalories: calories,
        targetProteinG: proteinG,
        targetCarbsG: carbsG,
        targetFatG: fatG,
      }));
      showToast('Sasaran kalori & makronutrien harian disimpan.');
    },
    [showToast]
  );

  const completeOnboarding = useCallback(
    (newProfile: UserProfile) => {
      setProfile({ ...newProfile, isOnboarded: true });
      addWeightLog(newProfile.weightKg);
      showToast(`Selamat datang ke NutriSync, ${newProfile.name}!`);
    },
    [addWeightLog, showToast]
  );

  const addSteps = useCallback(
    (delta: number) => {
      const cur = loadStepsForDate(selectedDate, profile.weightKg);
      saveStepsForDate(selectedDate, cur.steps + delta);
      setStepVersion((v) => v + 1);
    },
    [selectedDate, profile.weightKg]
  );

  const resetSteps = useCallback(() => {
    saveStepsForDate(selectedDate, 0);
    setStepVersion((v) => v + 1);
    showToast('Kaunter langkah hari ini diset semula.');
  }, [selectedDate, showToast]);

  const setStepPlacementMode = useCallback(
    (mode: StepPlacementMode) => {
      const cur = loadStepsForDate(selectedDate, profile.weightKg);
      saveStepSettings(mode, cur.backgroundTrackingEnabled);
      setStepVersion((v) => v + 1);
    },
    [selectedDate, profile.weightKg]
  );

  const setBackgroundStepTracking = useCallback(
    (enabled: boolean) => {
      const cur = loadStepsForDate(selectedDate, profile.weightKg);
      saveStepSettings(cur.placementMode, enabled);
      setStepVersion((v) => v + 1);
    },
    [selectedDate, profile.weightKg]
  );

  const startFast = useCallback(
    (startOffsetMs = 0) => {
      const protocol = resolveProtocol(fastingSettings);
      const startAt = Date.now() - startOffsetMs;
      const session: FastingSession = {
        id: `fast_${Date.now()}`,
        protocolId: protocol.id,
        protocolName: protocol.name,
        targetHours: protocol.fastHours,
        startAtMs: startAt,
        plannedEndAtMs: startAt + protocol.fastHours * 3600000,
        actualEndAtMs: null,
        status: 'ACTIVE',
        moodRating: null,
        note: null,
        stopReason: null,
      };
      setActiveFast(session);
      showToast(`Puasa ${protocol.name} (${protocol.fastHours}j) bermula!`);
    },
    [fastingSettings, showToast]
  );

  const endFast = useCallback(
    (moodRating: number | null, stopReason: 'manual' | 'symptoms', note?: string) => {
      if (!activeFast) return;
      const now = Date.now();
      const elapsedHrs = (now - activeFast.startAtMs) / 3600000;
      const isComplete = stopReason !== 'symptoms' && elapsedHrs >= activeFast.targetHours * 0.9;
      const closed: FastingSession = {
        ...activeFast,
        actualEndAtMs: now,
        status: isComplete ? 'COMPLETED' : 'ENDED_EARLY',
        moodRating,
        note: note || null,
        stopReason,
      };
      setActiveFast(null);
      setFastingHistory((prev) => [closed, ...prev]);
      showToast(
        stopReason === 'symptoms'
          ? 'Puasa dihentikan demi keselamatan anda. Minum air dan rehat.'
          : isComplete
          ? `Puasa ${closed.protocolName} selesai! Tahniah!`
          : `Sesi puasa disimpan (${elapsedHrs.toFixed(1)} jam).`
      );
    },
    [activeFast, showToast]
  );

  const extendFastOneHour = useCallback(() => {
    if (!activeFast) return;
    setActiveFast({
      ...activeFast,
      targetHours: activeFast.targetHours + 1,
      plannedEndAtMs: activeFast.plannedEndAtMs + 3600000,
    });
    showToast('Sasaran puasa ditambah +1 jam.');
  }, [activeFast, showToast]);

  const adjustFastStart = useCallback(
    (newStartAtMs: number) => {
      if (!activeFast) return;
      const safeStart = Math.min(Date.now() - 60000, newStartAtMs);
      setActiveFast({
        ...activeFast,
        startAtMs: safeStart,
        plannedEndAtMs: safeStart + activeFast.targetHours * 3600000,
      });
      showToast('Masa mula puasa dikemas kini.');
    },
    [activeFast, showToast]
  );

  const selectFastingProtocol = useCallback(
    (protocolId: string, customHours?: number): { ok: boolean; error?: string } => {
      const nextSettings: FastingSettings = {
        ...fastingSettings,
        selectedProtocolId: protocolId,
        customFastHours: customHours ?? fastingSettings.customFastHours,
      };
      const proto = resolveProtocol(nextSettings, protocolId);
      const completedCount = fastingHistory.filter((s) => s.status === 'COMPLETED').length;
      const lock = isProtocolLocked(
        proto,
        completedCount,
        fastingSettings.safetyAcknowledged,
        fastingSettings.riskFlags
      );
      if (lock.locked) {
        return { ok: false, error: lock.reason || 'Protokol dikunci.' };
      }
      setFastingSettings(nextSettings);
      if (activeFast) {
        setActiveFast({
          ...activeFast,
          protocolId: proto.id,
          protocolName: proto.name,
          targetHours: proto.fastHours,
          plannedEndAtMs: activeFast.startAtMs + proto.fastHours * 3600000,
        });
      }
      showToast(`Protokol puasa ditukar ke ${proto.name}.`);
      return { ok: true };
    },
    [fastingSettings, fastingHistory, activeFast, showToast]
  );

  const updateFastingSettings = useCallback(
    (next: FastingSettings) => {
      setFastingSettings(next);
      showToast('Tetapan Puasa & Peringatan disimpan.');
    },
    [showToast]
  );

  const applyKetoTargetsToProfile = useCallback(
    (settingsDraft: FastingSettings) => {
      const keto = computeKetoTargets(
        profile.targetCalories,
        profile.weightKg,
        settingsDraft.netCarbLimitG
      );
      setFastingSettings({ ...settingsDraft, ketoMode: true });
      setProfile((prev) => ({
        ...prev,
        targetCalories: keto.calories,
        targetProteinG: keto.proteinG,
        targetCarbsG: keto.netCarbsG,
        targetFatG: keto.fatG,
      }));
      showToast(
        `Sasaran Keto diguna: P ${keto.proteinG}g · NC ${keto.netCarbsG}g · L ${keto.fatG}g`
      );
    },
    [profile.targetCalories, profile.weightKg, showToast]
  );

  const toggleElectrolyte = useCallback((kind: 'sodium' | 'potassium' | 'magnesium') => {
    const todayKey = formatDateKey(new Date());
    setFastingSettings((prev) => {
      const base =
        prev.electrolyteDayKey === todayKey
          ? prev
          : {
              ...prev,
              electrolyteSodiumDone: false,
              electrolytePotassiumDone: false,
              electrolyteMagnesiumDone: false,
              electrolyteDayKey: todayKey,
            };
      if (kind === 'sodium') return { ...base, electrolyteSodiumDone: !base.electrolyteSodiumDone };
      if (kind === 'potassium') return { ...base, electrolytePotassiumDone: !base.electrolytePotassiumDone };
      return { ...base, electrolyteMagnesiumDone: !base.electrolyteMagnesiumDone };
    });
  }, []);

  const value: NutriSyncContextValue = {
    activeTab,
    setActiveTab,
    selectedDate,
    setSelectedDate,
    profile,
    meals,
    dayMeals,
    daySummary,
    waterLog,
    weights,
    dayExercises,
    dayExerciseBurned,
    stepState,
    fastingSnapshot,
    fastingHistory,
    toasts,
    showToast,
    dismissToast,
    getMealsForDate,
    getSummaryForDate,
    logFoodItem,
    deleteMealLog,
    copyYesterdayMeals,
    addWaterGlass,
    removeWaterGlass,
    addExercise,
    deleteExercise,
    addWeightLog,
    deleteWeightLog,
    updateProfile,
    updateMacroGoals,
    completeOnboarding,
    addSteps,
    resetSteps,
    setStepPlacementMode,
    setBackgroundStepTracking,
    startFast,
    endFast,
    extendFastOneHour,
    adjustFastStart,
    selectFastingProtocol,
    updateFastingSettings,
    applyKetoTargetsToProfile,
    toggleElectrolyte,
  };

  return <NutriSyncContext.Provider value={value}>{children}</NutriSyncContext.Provider>;
};

export function useNutriSync(): NutriSyncContextValue {
  const ctx = useContext(NutriSyncContext);
  if (!ctx) throw new Error('useNutriSync must be used inside NutriSyncProvider');
  return ctx;
}
