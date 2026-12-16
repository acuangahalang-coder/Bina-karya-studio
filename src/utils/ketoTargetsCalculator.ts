export interface KetoTargetsResult {
  calories: number;
  proteinG: number;
  netCarbsG: number;
  fatG: number;
  warning: string | null;
}

export function computeKetoTargets(
  calorieTarget: number,
  weightKg: number,
  netCarbLimitG: number
): KetoTargetsResult {
  const safeCal = Math.max(800, Math.min(8000, Math.round(calorieTarget)));
  const clampedNetCarb = Math.max(15, Math.min(50, Math.round(netCarbLimitG)));
  const minProtein = Math.max(55, Math.round(weightKg * 1.4));
  const proteinG = Math.min(Math.round((safeCal * 0.38) / 4), Math.max(minProtein, Math.round(weightKg * 1.6)));

  const proteinKcal = proteinG * 4;
  const carbKcal = clampedNetCarb * 4;
  const remainingKcalForFat = Math.max(200, safeCal - proteinKcal - carbKcal);
  const fatG = Math.round(remainingKcalForFat / 9);

  let warning: string | null = null;
  if (safeCal < 1200) {
    warning = 'Kalori harian di bawah 1,200 kcal terlalu rendah — pastikan pemantauan klinikal.';
  } else if (fatG < 40) {
    warning = 'Sasaran lemak agak rendah untuk mod Keto; pertimbang naikkan kalori atau laraskan protein.';
  }

  return {
    calories: safeCal,
    proteinG,
    netCarbsG: clampedNetCarb,
    fatG,
    warning,
  };
}
