export type ScreenTab = 'dashboard' | 'fasting' | 'add' | 'history' | 'discover' | 'profile';

export type MealType = 'Sarapan' | 'Makan Tengah Hari' | 'Makan Malam' | 'Snek';

export interface FoodItem {
  id: string;
  name: string;
  servingSize: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  sugarG: number;
  sodiumMg: number;
  saturatedFatG?: number;
  confidencePercent?: number;
  calculationNote?: string;
}

export interface MealLog {
  id: string;
  date: string; // yyyy-MM-dd
  mealType: MealType | string;
  foodName: string;
  servingSize: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  sugarG: number;
  sodiumMg: number;
  saturatedFatG: number;
  timestampMs: number;
}

export interface WaterLog {
  date: string; // yyyy-MM-dd
  glassesCount: number;
  targetGlasses: number;
}

export interface WeightLog {
  id: string;
  date: string;
  weightKg: number;
  timestampMs: number;
}

export interface ExerciseLog {
  id: string;
  date: string;
  name: string;
  durationMin: number;
  caloriesBurned: number;
  category: 'Kardio' | 'Kekuatan' | 'Yoga/Regangan' | 'Aktiviti Harian';
  timestampMs: number;
}

export interface UserProfile {
  id: number;
  name: string;
  age: number;
  gender: 'Lelaki' | 'Perempuan';
  heightCm: number;
  weightKg: number;
  activityLevel: 'Sedentari' | 'Ringan' | 'Sederhana' | 'Aktif' | 'Sangat Aktif';
  goal: 'Turun Berat' | 'Kekal Sihat' | 'Naik Otot';
  targetCalories: number;
  targetProteinG: number;
  targetCarbsG: number;
  targetFatG: number;
  bmr: number;
  tdee: number;
  isOnboarded: boolean;
}

export interface DailySummary {
  date: string;
  totalCalories: number;
  totalProteinG: number;
  totalCarbsG: number;
  totalFatG: number;
  totalFiberG: number;
  totalSugarG: number;
  totalSodiumMg: number;
}

export interface ClarificationOption {
  label: string;
  queryValue: string;
}

export interface ClarificationPrompt {
  question: string;
  options: ClarificationOption[];
}

export interface AgenticReasoningStep {
  stepTitle: string;
  detail: string;
  status: string;
}

export interface AnalysisResult {
  items: FoodItem[];
  dishSummary: string;
  healthScore: number;
  healthTip: string;
  alternatives: FoodItem[];
  clarification: ClarificationPrompt | null;
  isGeminiPowered: boolean;
  isWebGrounded: boolean;
  webSearchSummary?: string;
  confidenceNote?: string;
  agenticSteps: AgenticReasoningStep[];
}

// ---------- Fasting & Keto ----------

export type FastingLevel = 'PEMULA' | 'PERTENGAHAN' | 'LANJUTAN' | 'TEREXTENDED';

export type FastingPhase =
  | 'FED'
  | 'EARLY_FAST'
  | 'FAT_BURN'
  | 'KETOSIS'
  | 'AUTOPHAGY'
  | 'DEEP_AUTOPHAGY'
  | 'EXTENDED';

export type FastingSessionStatus = 'ACTIVE' | 'COMPLETED' | 'ENDED_EARLY';

export interface FastingProtocol {
  id: string;
  name: string;
  fastHours: number;
  eatHours: number;
  level: FastingLevel;
  summary: string;
  scienceBlurb: string;
  recommendedFor: string;
}

export interface FastingSession {
  id: string;
  protocolId: string;
  protocolName: string;
  targetHours: number;
  startAtMs: number;
  plannedEndAtMs: number;
  actualEndAtMs: number | null;
  status: FastingSessionStatus;
  moodRating: number | null; // 1..5
  note: string | null;
  stopReason: string | null; // "manual" | "symptoms" | "auto"
}

export interface FastingSettings {
  selectedProtocolId: string;
  customFastHours: number;
  dailyStartMinute: number; // 0..1439
  ketoMode: boolean;
  netCarbLimitG: number;
  weekly52Enabled: boolean;
  weekly52FastDayCalories: number; // 500 or 600
  weekly52Weekdays: number[]; // 1=Mon..7=Sun (JS Date getDay style or ISO; we store 1=Mon..7=Sun)
  notifyDailyStart: boolean;
  notifyPreEnd: boolean;
  preEndMinutes: number;
  notifyEnd: boolean;
  notifyWindowClosing: boolean;
  notifyWindowClosed: boolean;
  notifyMilestones: boolean;
  notifyHydration: boolean;
  hydrationEveryHours: number;
  notifyWeekly: boolean;
  quietStartMinute: number;
  quietEndMinute: number;
  allowCriticalInQuiet: boolean;
  useExactAlarms: boolean;
  safetyAcknowledged: boolean;
  riskFlags: string[];
  electrolyteSodiumDone: boolean;
  electrolytePotassiumDone: boolean;
  electrolyteMagnesiumDone: boolean;
  electrolyteDayKey: string;
}

export interface FastingStats {
  currentStreakDays: number;
  longestStreakDays: number;
  completedCount: number;
  totalFastedHours: number;
  averageHoursLast7: number;
  weeklyHoursByDay: { dayLabel: string; hours: number }[];
}

export interface EatingWindowState {
  isEatingWindow: boolean;
  windowStartMs: number;
  windowEndMs: number;
  remainingMs: number;
  nextFastStartMs: number;
}

export interface FastingSnapshot {
  isFasting: boolean;
  activeSession: FastingSession | null;
  activeProtocol: FastingProtocol;
  elapsedMs: number;
  remainingMs: number;
  progressFraction: number;
  currentPhase: FastingPhase;
  nextPhase: FastingPhase | null;
  msToNextPhase: number;
  eatingWindow: EatingWindowState;
  stats: FastingStats;
  settings: FastingSettings;
  isWeekly52LowDay: boolean;
  effectiveCalorieTarget: number;
}

// ---------- Recipes & Nutrition Calculator ----------

export type MealSlot = 'BREAKFAST' | 'LUNCH' | 'DINNER' | 'SNACK' | 'DRINK';

export type ChickenCutOption = 'BREAST' | 'THIGH' | 'SKIN_ON';
export type CoconutMilkOption = 'LIGHT' | 'REGULAR' | 'CREAM';
export type FryingOilOption = 'MINIMAL' | 'MODERATE' | 'DEEP_FRY';

export interface RecipeVariantChoice {
  chickenCut: ChickenCutOption;
  coconutMilk: CoconutMilkOption;
  fryingOil: FryingOilOption;
}

export interface MacroBreakdown {
  calories: number;
  proteinG: number;
  carbsG: number;
  fiberG: number;
  sugarG: number;
  fatG: number;
  saturatedFatG: number;
  sodiumMg: number;
}

export interface RecipeIngredientLine {
  ingredientId: string;
  amount: number;
  unit: string;
  displayLabel: string;
  notes?: string;
}

export interface RecipeComputedIngredient {
  displayLabel: string;
  grams: number;
  macro: MacroBreakdown;
  matched: boolean;
}

export interface RecipeComputationResult {
  totalBatch: MacroBreakdown;
  perServing: MacroBreakdown;
  servings: number;
  ingredients: RecipeComputedIngredient[];
  hasChickenVariant: boolean;
  hasCoconutMilkVariant: boolean;
  hasFryingOilVariant: boolean;
  warning: string | null;
}

export interface RecipeItem {
  id: string;
  title: string;
  description: string;
  category: string;
  prepTime: string;
  prepMinutes: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  sugarG: number;
  sodiumMg: number;
  saturatedFatG: number;
  emoji: string;
  ingredients: string[];
  structuredIngredients: RecipeIngredientLine[];
  servings: number;
  steps: string[];
  isKeto: boolean;
  breaksFast: boolean;
  mealSlots: MealSlot[];
}

export interface NutritionArticle {
  id: string;
  title: string;
  summary: string;
  category: string;
  readTime: string;
  iconEmoji: string;
  content: string;
}

// ---------- Label Scanner ----------

export type NutrientKey =
  | 'ENERGY'
  | 'PROTEIN'
  | 'CARBS'
  | 'FAT'
  | 'SATURATED_FAT'
  | 'SUGAR'
  | 'FIBER'
  | 'SODIUM';

export type Basis = 'PER_100' | 'PER_SERVING';

export type ParseConfidence = 'HIGH' | 'MEDIUM' | 'LOW';

export interface NutrientValue {
  value: number;
  unit: string;
  basis: Basis;
  sourceSnippet: string;
  wasConverted: boolean;
  originalText: string;
}

export interface NutritionLabelParseResult {
  productName: string | null;
  servingSizeValue: number | null;
  servingSizeUnit: string | null;
  servingsPerPackage: number | null;
  per100: Partial<Record<NutrientKey, NutrientValue>>;
  perServing: Partial<Record<NutrientKey, NutrientValue>>;
  rawOcrText: string;
  warnings: string[];
  confidence: ParseConfidence;
  usedLlmFallback: boolean;
}

export interface LearnedProduct {
  key: string;
  productName: string;
  servingSizeG: number;
  servingUnit: string;
  caloriesPer100: number;
  proteinPer100: number;
  carbsPer100: number;
  fatPer100: number;
  saturatedFatPer100: number | null;
  sugarPer100: number | null;
  fiberPer100: number | null;
  sodiumMgPer100: number | null;
  savedAtMs: number;
  correctionCount: number;
}

// ---------- Step Tracker ----------

export type StepPlacementMode = 'HANDBAG' | 'POCKET' | 'ULTRA';

export interface StepDayState {
  dateKey: string;
  steps: number;
  targetSteps: number;
  burnedKcal: number;
  distanceKm: number;
  placementMode: StepPlacementMode;
  backgroundTrackingEnabled: boolean;
}
