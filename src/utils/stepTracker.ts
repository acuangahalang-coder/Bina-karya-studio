import { StepDayState, StepPlacementMode } from '../types';

const STEP_STORAGE_PREFIX = 'nutrisync_steps_';
const STEP_SETTINGS_KEY = 'nutrisync_step_settings';
export const DEFAULT_STEP_TARGET = 8000;

export function calculateStepCaloriesBurned(steps: number, weightKg: number): number {
  const factor = Math.min(1.8, Math.max(0.6, weightKg / 70));
  return Math.round(Math.max(0, steps) * 0.042 * factor);
}

export function calculateStepDistanceKm(steps: number): number {
  return Number((Math.max(0, steps) * 0.000762).toFixed(2));
}

export function getStepSettings(): {
  placementMode: StepPlacementMode;
  backgroundTrackingEnabled: boolean;
} {
  try {
    const raw = localStorage.getItem(STEP_SETTINGS_KEY);
    if (!raw) return { placementMode: 'HANDBAG', backgroundTrackingEnabled: true };
    return JSON.parse(raw);
  } catch {
    return { placementMode: 'HANDBAG', backgroundTrackingEnabled: true };
  }
}

export function saveStepSettings(
  placementMode: StepPlacementMode,
  backgroundTrackingEnabled: boolean
): void {
  try {
    localStorage.setItem(
      STEP_SETTINGS_KEY,
      JSON.stringify({ placementMode, backgroundTrackingEnabled })
    );
  } catch {
    // ignore
  }
}

export function loadStepsForDate(dateKey: string, weightKg: number): StepDayState {
  const settings = getStepSettings();
  let steps = 4280; // Realistic seeded default for today if unset
  try {
    const saved = localStorage.getItem(`${STEP_STORAGE_PREFIX}${dateKey}`);
    if (saved !== null) {
      steps = Math.max(0, parseInt(saved, 10) || 0);
    }
  } catch {
    // ignore
  }
  return {
    dateKey,
    steps,
    targetSteps: DEFAULT_STEP_TARGET,
    burnedKcal: calculateStepCaloriesBurned(steps, weightKg),
    distanceKm: calculateStepDistanceKm(steps),
    placementMode: settings.placementMode,
    backgroundTrackingEnabled: settings.backgroundTrackingEnabled,
  };
}

export function saveStepsForDate(dateKey: string, steps: number): void {
  try {
    localStorage.setItem(`${STEP_STORAGE_PREFIX}${dateKey}`, String(Math.max(0, steps)));
  } catch {
    // ignore
  }
}
