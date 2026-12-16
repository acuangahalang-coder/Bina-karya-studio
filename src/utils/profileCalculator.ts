import { UserProfile } from '../types';

export interface MacroTargets {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export interface WaterTargets {
  ml: number;
  glasses: number;
  liters: string;
}

export function calculateBmr(
  weightKg: number,
  heightCm: number,
  age: number,
  gender: 'Lelaki' | 'Perempuan' | string
): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return gender === 'Lelaki' ? Math.round(base + 5) : Math.round(base - 161);
}

export function calculateHarrisBenedictBmr(
  weightKg: number,
  heightCm: number,
  age: number,
  gender: 'Lelaki' | 'Perempuan' | string
): number {
  if (gender === 'Lelaki') {
    return Math.round(88.362 + 13.397 * weightKg + 4.799 * heightCm - 5.677 * age);
  }
  return Math.round(447.593 + 9.247 * weightKg + 3.098 * heightCm - 4.33 * age);
}

export function getActivityMultiplier(activityLevel: string): number {
  switch (activityLevel) {
    case 'Sedentari':
      return 1.2;
    case 'Ringan':
      return 1.375;
    case 'Sederhana':
      return 1.55;
    case 'Aktif':
      return 1.725;
    case 'Sangat Aktif':
      return 1.9;
    default:
      return 1.55;
  }
}

export function calculateTdee(bmr: number, activityLevel: string): number {
  return Math.round(bmr * getActivityMultiplier(activityLevel));
}

export function calculateTargets(
  tdee: number,
  goal: string,
  gender: string,
  weightKg: number
): MacroTargets {
  const minCalories = gender === 'Lelaki' ? 1500 : 1200;
  let targetCalories = tdee;
  if (goal === 'Turun Berat') {
    targetCalories = Math.max(minCalories, Math.round(tdee * 0.8));
  } else if (goal === 'Naik Otot') {
    targetCalories = Math.round(tdee * 1.12);
  }

  let proteinMultiplier = 1.6;
  if (goal === 'Turun Berat') proteinMultiplier = 1.8;
  else if (goal === 'Naik Otot') proteinMultiplier = 2.0;

  const targetProteinG = Math.max(45, Math.round(weightKg * proteinMultiplier));
  const proteinCalories = targetProteinG * 4;

  const fatCalories = Math.round(targetCalories * 0.25);
  const targetFatG = Math.max(25, Math.round(fatCalories / 9));

  const remainingForCarbs = Math.max(200, targetCalories - proteinCalories - targetFatG * 9);
  const targetCarbsG = Math.round(remainingForCarbs / 4);

  return {
    calories: targetCalories,
    proteinG: targetProteinG,
    carbsG: targetCarbsG,
    fatG: targetFatG,
  };
}

export function calculateTargetWater(
  weightKg: number,
  age: number,
  gender: string,
  activityLevel: string
): WaterTargets {
  let baseMl = weightKg * 33;
  if (age >= 55) baseMl *= 0.94;
  if (gender === 'Lelaki') baseMl += 200;

  let activityAdd = 250;
  switch (activityLevel) {
    case 'Sedentari':
      activityAdd = 0;
      break;
    case 'Ringan':
      activityAdd = 250;
      break;
    case 'Sederhana':
      activityAdd = 450;
      break;
    case 'Aktif':
      activityAdd = 700;
      break;
    case 'Sangat Aktif':
      activityAdd = 950;
      break;
  }

  const totalMl = Math.min(4500, Math.max(1500, Math.round((baseMl + activityAdd) / 50) * 50));
  const glasses = Math.min(18, Math.max(6, Math.round(totalMl / 250)));
  return {
    ml: totalMl,
    glasses,
    liters: (totalMl / 1000).toFixed(2),
  };
}

export function buildDefaultUserProfile(): UserProfile {
  const weightKg = 70;
  const heightCm = 172;
  const age = 28;
  const gender: 'Lelaki' = 'Lelaki';
  const activityLevel: 'Sederhana' = 'Sederhana';
  const goal: 'Kekal Sihat' = 'Kekal Sihat';
  const bmr = calculateBmr(weightKg, heightCm, age, gender);
  const tdee = calculateTdee(bmr, activityLevel);
  const targets = calculateTargets(tdee, goal, gender, weightKg);

  return {
    id: 1,
    name: 'Alex',
    age,
    gender,
    heightCm,
    weightKg,
    activityLevel,
    goal,
    targetCalories: targets.calories,
    targetProteinG: targets.proteinG,
    targetCarbsG: targets.carbsG,
    targetFatG: targets.fatG,
    bmr,
    tdee,
    isOnboarded: true,
  };
}
