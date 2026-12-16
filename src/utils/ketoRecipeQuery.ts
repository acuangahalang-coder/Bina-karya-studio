import { RecipeItem } from '../types';

export function netCarbs(recipe: RecipeItem): number {
  return Math.max(0, recipe.carbsG - recipe.fiberG);
}

export function fastingSafeItems(all: RecipeItem[]): RecipeItem[] {
  return all.filter((r) => !r.breaksFast);
}

export function breakFastSuggestions(all: RecipeItem[], fastHours: number): RecipeItem[] {
  const ketoCandidates = all.filter((r) => r.breaksFast && r.isKeto);
  if (fastHours >= 18) {
    // Prefer gentle soups/eggs first after extended fasts
    return [...ketoCandidates].sort((a, b) => a.calories - b.calories).slice(0, 5);
  }
  return ketoCandidates.slice(0, 5);
}

export function suggestForBudget(
  all: RecipeItem[],
  remainingCalories: number,
  remainingNetCarbs: number,
  windowLeftMinutes: number
): RecipeItem[] {
  const candidates = all.filter((r) => {
    if (!r.breaksFast) return false;
    const fitsCal = r.calories <= Math.max(350, remainingCalories + 80);
    const fitsNc = netCarbs(r) <= Math.max(15, remainingNetCarbs + 5);
    const fitsTime = windowLeftMinutes > 0 && windowLeftMinutes < 45 ? r.prepMinutes <= 15 : true;
    return fitsCal && fitsNc && fitsTime;
  });

  if (candidates.length > 0) {
    return candidates
      .sort((a, b) => Number(b.isKeto) - Number(a.isKeto) || a.calories - b.calories)
      .slice(0, 5);
  }
  return all.filter((r) => r.breaksFast).slice(0, 4);
}
