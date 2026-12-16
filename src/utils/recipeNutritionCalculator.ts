import {
  ChickenCutOption,
  CoconutMilkOption,
  FoodItem,
  FryingOilOption,
  MacroBreakdown,
  RecipeComputationResult,
  RecipeComputedIngredient,
  RecipeIngredientLine,
  RecipeItem,
  RecipeVariantChoice,
} from '../types';

interface IngredientNutritionPer100g {
  id: string;
  label: string;
  aliases: string[];
  kcalPer100g: number;
  proteinPer100g: number;
  carbsPer100g: number;
  fiberPer100g: number;
  sugarPer100g: number;
  fatPer100g: number;
  satFatPer100g: number;
  sodiumMgPer100g: number;
  densityGPerMl?: number;
  unitToGrams?: Record<string, number>;
}

const INGREDIENT_CATALOG: IngredientNutritionPer100g[] = [
  {
    id: 'chicken_breast',
    label: 'Dada Ayam (Tanpa Kulit)',
    aliases: ['dada ayam', 'chicken breast', 'isi ayam'],
    kcalPer100g: 165,
    proteinPer100g: 31,
    carbsPer100g: 0,
    fiberPer100g: 0,
    sugarPer100g: 0,
    fatPer100g: 3.6,
    satFatPer100g: 1.0,
    sodiumMgPer100g: 74,
  },
  {
    id: 'chicken_thigh',
    label: 'Paha Ayam (Tanpa Kulit)',
    aliases: ['paha ayam', 'chicken thigh', 'ayam'],
    kcalPer100g: 195,
    proteinPer100g: 25,
    carbsPer100g: 0,
    fiberPer100g: 0,
    sugarPer100g: 0,
    fatPer100g: 10.2,
    satFatPer100g: 2.8,
    sodiumMgPer100g: 84,
  },
  {
    id: 'chicken_skin_on',
    label: 'Ayam Berkulit',
    aliases: ['ayam berkulit', 'chicken skin'],
    kcalPer100g: 239,
    proteinPer100g: 24,
    carbsPer100g: 0,
    fiberPer100g: 0,
    sugarPer100g: 0,
    fatPer100g: 15.8,
    satFatPer100g: 4.5,
    sodiumMgPer100g: 82,
  },
  {
    id: 'salmon',
    label: 'Ikan Salmon',
    aliases: ['salmon', 'ikan salmon'],
    kcalPer100g: 206,
    proteinPer100g: 20.4,
    carbsPer100g: 0,
    fiberPer100g: 0,
    sugarPer100g: 0,
    fatPer100g: 13.4,
    satFatPer100g: 3.0,
    sodiumMgPer100g: 59,
  },
  {
    id: 'white_fish',
    label: 'Ikan Siakap / Putih',
    aliases: ['ikan siakap', 'siakap', 'ikan putih', 'ikan', 'kembung'],
    kcalPer100g: 118,
    proteinPer100g: 22.5,
    carbsPer100g: 0,
    fiberPer100g: 0,
    sugarPer100g: 0,
    fatPer100g: 2.8,
    satFatPer100g: 0.7,
    sodiumMgPer100g: 75,
  },
  {
    id: 'egg',
    label: 'Telur Ayam',
    aliases: ['telur', 'egg', 'biji telur'],
    kcalPer100g: 143,
    proteinPer100g: 12.6,
    carbsPer100g: 0.7,
    fiberPer100g: 0,
    sugarPer100g: 0.4,
    fatPer100g: 9.5,
    satFatPer100g: 3.1,
    sodiumMgPer100g: 142,
    unitToGrams: { biji: 50, pcs: 50 },
  },
  {
    id: 'tofu',
    label: 'Tauhu Putih',
    aliases: ['tauhu', 'tofu'],
    kcalPer100g: 82,
    proteinPer100g: 8.8,
    carbsPer100g: 1.9,
    fiberPer100g: 0.9,
    sugarPer100g: 0.6,
    fatPer100g: 4.5,
    satFatPer100g: 0.7,
    sodiumMgPer100g: 12,
  },
  {
    id: 'cooked_rice',
    label: 'Nasi Kukus',
    aliases: ['nasi', 'rice', 'beras'],
    kcalPer100g: 130,
    proteinPer100g: 2.7,
    carbsPer100g: 28.2,
    fiberPer100g: 0.4,
    sugarPer100g: 0.1,
    fatPer100g: 0.3,
    satFatPer100g: 0.1,
    sodiumMgPer100g: 2,
  },
  {
    id: 'rolled_oats',
    label: 'Rolled Oats',
    aliases: ['oat', 'oats', 'rolled oats'],
    kcalPer100g: 379,
    proteinPer100g: 13.2,
    carbsPer100g: 67.7,
    fiberPer100g: 10.1,
    sugarPer100g: 1.0,
    fatPer100g: 6.5,
    satFatPer100g: 1.1,
    sodiumMgPer100g: 6,
  },
  {
    id: 'cauliflower',
    label: 'Kubis Bunga',
    aliases: ['kubis bunga', 'cauliflower'],
    kcalPer100g: 25,
    proteinPer100g: 1.9,
    carbsPer100g: 5.0,
    fiberPer100g: 2.0,
    sugarPer100g: 1.9,
    fatPer100g: 0.3,
    satFatPer100g: 0.1,
    sodiumMgPer100g: 30,
  },
  {
    id: 'broccoli',
    label: 'Brokoli',
    aliases: ['brokoli', 'broccoli'],
    kcalPer100g: 34,
    proteinPer100g: 2.8,
    carbsPer100g: 6.6,
    fiberPer100g: 2.6,
    sugarPer100g: 1.7,
    fatPer100g: 0.4,
    satFatPer100g: 0.1,
    sodiumMgPer100g: 33,
  },
  {
    id: 'spinach',
    label: 'Bayam / Sawi',
    aliases: ['bayam', 'sawi', 'spinach'],
    kcalPer100g: 23,
    proteinPer100g: 2.9,
    carbsPer100g: 3.6,
    fiberPer100g: 2.2,
    sugarPer100g: 0.4,
    fatPer100g: 0.4,
    satFatPer100g: 0.1,
    sodiumMgPer100g: 79,
  },
  {
    id: 'mixed_vegetables',
    label: 'Sayur Campur / Ulam',
    aliases: ['sayur', 'ulam', 'vegetables', 'kobis'],
    kcalPer100g: 32,
    proteinPer100g: 2.0,
    carbsPer100g: 6.2,
    fiberPer100g: 2.8,
    sugarPer100g: 2.2,
    fatPer100g: 0.3,
    satFatPer100g: 0.1,
    sodiumMgPer100g: 25,
  },
  {
    id: 'avocado',
    label: 'Avokado',
    aliases: ['avokado', 'avocado'],
    kcalPer100g: 160,
    proteinPer100g: 2.0,
    carbsPer100g: 8.5,
    fiberPer100g: 6.7,
    sugarPer100g: 0.7,
    fatPer100g: 14.7,
    satFatPer100g: 2.1,
    sodiumMgPer100g: 7,
  },
  {
    id: 'banana',
    label: 'Pisang',
    aliases: ['pisang', 'banana'],
    kcalPer100g: 89,
    proteinPer100g: 1.1,
    carbsPer100g: 22.8,
    fiberPer100g: 2.6,
    sugarPer100g: 12.2,
    fatPer100g: 0.3,
    satFatPer100g: 0.1,
    sodiumMgPer100g: 1,
    unitToGrams: { biji: 100 },
  },
  {
    id: 'apple',
    label: 'Epal',
    aliases: ['epal', 'apple'],
    kcalPer100g: 52,
    proteinPer100g: 0.3,
    carbsPer100g: 13.8,
    fiberPer100g: 2.4,
    sugarPer100g: 10.4,
    fatPer100g: 0.2,
    satFatPer100g: 0,
    sodiumMgPer100g: 1,
    unitToGrams: { biji: 150 },
  },
  {
    id: 'olive_oil',
    label: 'Minyak Zaitun / Masak',
    aliases: ['minyak zaitun', 'minyak masak', 'minyak', 'olive oil', 'oil'],
    kcalPer100g: 884,
    proteinPer100g: 0,
    carbsPer100g: 0,
    fiberPer100g: 0,
    sugarPer100g: 0,
    fatPer100g: 100,
    satFatPer100g: 13.8,
    sodiumMgPer100g: 2,
    densityGPerMl: 0.92,
    unitToGrams: { tbsp: 13.5, sudu: 13.5, tsp: 4.5 },
  },
  {
    id: 'sesame_oil',
    label: 'Minyak Bijan',
    aliases: ['minyak bijan', 'sesame oil'],
    kcalPer100g: 884,
    proteinPer100g: 0,
    carbsPer100g: 0,
    fiberPer100g: 0,
    sugarPer100g: 0,
    fatPer100g: 100,
    satFatPer100g: 14.2,
    sodiumMgPer100g: 0,
    unitToGrams: { tbsp: 13.5, tsp: 4.5 },
  },
  {
    id: 'coconut_milk',
    label: 'Santan Kelapa',
    aliases: ['santan', 'coconut milk'],
    kcalPer100g: 185,
    proteinPer100g: 2.0,
    carbsPer100g: 3.3,
    fiberPer100g: 0,
    sugarPer100g: 2.0,
    fatPer100g: 18.5,
    satFatPer100g: 16.5,
    sodiumMgPer100g: 15,
    densityGPerMl: 1.0,
  },
  {
    id: 'coconut_grated',
    label: 'Kelapa Parut',
    aliases: ['kelapa', 'kelapa goreng'],
    kcalPer100g: 354,
    proteinPer100g: 3.3,
    carbsPer100g: 15.2,
    fiberPer100g: 9.0,
    sugarPer100g: 6.2,
    fatPer100g: 33.5,
    satFatPer100g: 29.7,
    sodiumMgPer100g: 20,
  },
  {
    id: 'honey',
    label: 'Madu Asli',
    aliases: ['madu', 'honey'],
    kcalPer100g: 304,
    proteinPer100g: 0.3,
    carbsPer100g: 82.4,
    fiberPer100g: 0.2,
    sugarPer100g: 82.1,
    fatPer100g: 0,
    satFatPer100g: 0,
    sodiumMgPer100g: 4,
    unitToGrams: { tbsp: 21, sudu: 21, tsp: 7 },
  },
  {
    id: 'low_fat_milk',
    label: 'Susu Rendah Lemak',
    aliases: ['susu', 'milk'],
    kcalPer100g: 42,
    proteinPer100g: 3.4,
    carbsPer100g: 5.0,
    fiberPer100g: 0,
    sugarPer100g: 5.0,
    fatPer100g: 1.0,
    satFatPer100g: 0.6,
    sodiumMgPer100g: 44,
    densityGPerMl: 1.03,
  },
  {
    id: 'greek_yogurt',
    label: 'Yogurt Greek Asli',
    aliases: ['yogurt', 'greek yogurt'],
    kcalPer100g: 73,
    proteinPer100g: 9.9,
    carbsPer100g: 3.9,
    fiberPer100g: 0,
    sugarPer100g: 3.6,
    fatPer100g: 1.9,
    satFatPer100g: 1.2,
    sodiumMgPer100g: 45,
  },
  {
    id: 'chia_seeds',
    label: 'Biji Chia',
    aliases: ['chia', 'biji chia'],
    kcalPer100g: 486,
    proteinPer100g: 16.5,
    carbsPer100g: 42.1,
    fiberPer100g: 34.4,
    sugarPer100g: 0,
    fatPer100g: 30.7,
    satFatPer100g: 3.3,
    sodiumMgPer100g: 16,
    unitToGrams: { tbsp: 12, sudu: 12, tsp: 4 },
  },
  {
    id: 'almonds',
    label: 'Kacang Badam',
    aliases: ['badam', 'almond', 'almonds'],
    kcalPer100g: 579,
    proteinPer100g: 21.2,
    carbsPer100g: 21.6,
    fiberPer100g: 12.5,
    sugarPer100g: 4.4,
    fatPer100g: 49.9,
    satFatPer100g: 3.8,
    sodiumMgPer100g: 1,
  },
  {
    id: 'whey_protein',
    label: 'Serbuk Whey Protein',
    aliases: ['whey', 'protein powder'],
    kcalPer100g: 390,
    proteinPer100g: 80,
    carbsPer100g: 8,
    fiberPer100g: 1.5,
    sugarPer100g: 4,
    fatPer100g: 4,
    satFatPer100g: 2,
    sodiumMgPer100g: 320,
    unitToGrams: { scoop: 30, skop: 30 },
  },
  {
    id: 'coconut_water',
    label: 'Air Kelapa',
    aliases: ['air kelapa', 'coconut water'],
    kcalPer100g: 19,
    proteinPer100g: 0.7,
    carbsPer100g: 3.7,
    fiberPer100g: 1.1,
    sugarPer100g: 2.6,
    fatPer100g: 0.2,
    satFatPer100g: 0.2,
    sodiumMgPer100g: 45,
  },
  {
    id: 'lemon_juice',
    label: 'Jus Lemon / Limau',
    aliases: ['lemon', 'limau'],
    kcalPer100g: 22,
    proteinPer100g: 0.4,
    carbsPer100g: 6.9,
    fiberPer100g: 0.3,
    sugarPer100g: 2.5,
    fatPer100g: 0.2,
    satFatPer100g: 0,
    sodiumMgPer100g: 1,
  },
  {
    id: 'garlic',
    label: 'Bawang Putih',
    aliases: ['bawang putih', 'garlic'],
    kcalPer100g: 149,
    proteinPer100g: 6.4,
    carbsPer100g: 33.1,
    fiberPer100g: 2.1,
    sugarPer100g: 1.0,
    fatPer100g: 0.5,
    satFatPer100g: 0.1,
    sodiumMgPer100g: 17,
  },
  {
    id: 'soy_sauce',
    label: 'Kicap Cair',
    aliases: ['kicap', 'soy sauce'],
    kcalPer100g: 53,
    proteinPer100g: 8.1,
    carbsPer100g: 4.9,
    fiberPer100g: 0.8,
    sugarPer100g: 0.4,
    fatPer100g: 0.6,
    satFatPer100g: 0.1,
    sodiumMgPer100g: 5490,
  },
  {
    id: 'fish_sauce',
    label: 'Sos Ikan / Budu',
    aliases: ['sos ikan', 'budu', 'fish sauce'],
    kcalPer100g: 35,
    proteinPer100g: 5.1,
    carbsPer100g: 3.6,
    fiberPer100g: 0,
    sugarPer100g: 3.6,
    fatPer100g: 0,
    satFatPer100g: 0,
    sodiumMgPer100g: 7850,
  },
  {
    id: 'salt',
    label: 'Garam Bukit / Laut',
    aliases: ['garam', 'salt'],
    kcalPer100g: 0,
    proteinPer100g: 0,
    carbsPer100g: 0,
    fiberPer100g: 0,
    sugarPer100g: 0,
    fatPer100g: 0,
    satFatPer100g: 0,
    sodiumMgPer100g: 38758,
  },
  {
    id: 'black_coffee',
    label: 'Kopi Hitam Kosong',
    aliases: ['kopi', 'coffee'],
    kcalPer100g: 2,
    proteinPer100g: 0.1,
    carbsPer100g: 0.2,
    fiberPer100g: 0,
    sugarPer100g: 0,
    fatPer100g: 0,
    satFatPer100g: 0,
    sodiumMgPer100g: 2,
  },
  {
    id: 'green_tea',
    label: 'Teh Hijau Kosong',
    aliases: ['teh hijau', 'green tea', 'matcha'],
    kcalPer100g: 1,
    proteinPer100g: 0.1,
    carbsPer100g: 0.1,
    fiberPer100g: 0,
    sugarPer100g: 0,
    fatPer100g: 0,
    satFatPer100g: 0,
    sodiumMgPer100g: 1,
  },
];

// Normalize egg entry sodiumMgPer100g
const NORMALIZED_CATALOG = INGREDIENT_CATALOG.map((item) => ({
  ...item,
  sodiumMgPer100g: item.sodiumMgPer100g ?? 142,
}));

export function formatDecimal(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function scaleMacro(macro: MacroBreakdown, multiplier: number): MacroBreakdown {
  const safe = Math.max(0.1, multiplier);
  return {
    calories: Math.round(macro.calories * safe),
    proteinG: Number((macro.proteinG * safe).toFixed(1)),
    carbsG: Number((macro.carbsG * safe).toFixed(1)),
    fiberG: Number((macro.fiberG * safe).toFixed(1)),
    sugarG: Number((macro.sugarG * safe).toFixed(1)),
    fatG: Number((macro.fatG * safe).toFixed(1)),
    saturatedFatG: Number((macro.saturatedFatG * safe).toFixed(1)),
    sodiumMg: Math.round(macro.sodiumMg * safe),
  };
}

export function splitMacroByServings(total: MacroBreakdown, servings: number): MacroBreakdown {
  return scaleMacro(total, 1 / Math.max(1, servings));
}

function unitToGrams(item: IngredientNutritionPer100g, amount: number, unit: string): number {
  const u = unit.trim().toLowerCase();
  if (u === 'g' || u === 'gram') return amount;
  if (u === 'kg') return amount * 1000;
  if (u === 'ml') return amount * (item.densityGPerMl ?? 1);
  if (u === 'l') return amount * 1000 * (item.densityGPerMl ?? 1);
  if (item.unitToGrams?.[u]) return amount * item.unitToGrams[u];
  if (u === 'tbsp' || u === 'sudu' || u === 'sudu besar') return amount * 15;
  if (u === 'tsp' || u === 'sudu kecil' || u === 'sudu teh') return amount * 5;
  if (u === 'cawan' || u === 'cup') return amount * 240;
  return amount * 50;
}

function applyVariant(
  ingredientId: string,
  base: IngredientNutritionPer100g,
  variants: RecipeVariantChoice
): IngredientNutritionPer100g {
  if (ingredientId === 'chicken_breast' || ingredientId === 'chicken_thigh') {
    const targetId =
      variants.chickenCut === 'BREAST'
        ? 'chicken_breast'
        : variants.chickenCut === 'THIGH'
        ? 'chicken_thigh'
        : 'chicken_skin_on';
    return NORMALIZED_CATALOG.find((c) => c.id === targetId) ?? base;
  }
  if (ingredientId === 'coconut_milk') {
    const mult =
      variants.coconutMilk === 'LIGHT' ? 0.65 : variants.coconutMilk === 'CREAM' ? 1.45 : 1.0;
    return {
      ...base,
      kcalPer100g: Math.round(base.kcalPer100g * mult),
      fatPer100g: base.fatPer100g * mult,
      satFatPer100g: base.satFatPer100g * mult,
    };
  }
  return base;
}

export function computeRecipeNutrition(
  recipe: RecipeItem,
  variants: RecipeVariantChoice = { chickenCut: 'BREAST', coconutMilk: 'REGULAR', fryingOil: 'MINIMAL' },
  customServings = recipe.servings
): RecipeComputationResult {
  const lines = recipe.structuredIngredients ?? [];
  if (lines.length === 0) {
    const fallbackTotal: MacroBreakdown = {
      calories: recipe.calories * recipe.servings,
      proteinG: recipe.proteinG * recipe.servings,
      carbsG: recipe.carbsG * recipe.servings,
      fiberG: recipe.fiberG * recipe.servings,
      sugarG: recipe.sugarG * recipe.servings,
      fatG: recipe.fatG * recipe.servings,
      saturatedFatG: recipe.saturatedFatG * recipe.servings,
      sodiumMg: recipe.sodiumMg * recipe.servings,
    };
    return {
      totalBatch: fallbackTotal,
      perServing: splitMacroByServings(fallbackTotal, customServings),
      servings: customServings,
      ingredients: [],
      hasChickenVariant: false,
      hasCoconutMilkVariant: false,
      hasFryingOilVariant: false,
      warning: null,
    };
  }

  let hasChickenVariant = false;
  let hasCoconutMilkVariant = false;
  let hasFryingOilVariant = false;

  const computedIngredients: RecipeComputedIngredient[] = lines.map((line: RecipeIngredientLine) => {
    const rawCatalog = NORMALIZED_CATALOG.find((c) => c.id === line.ingredientId);
    if (!rawCatalog) {
      return {
        displayLabel: line.displayLabel,
        grams: 0,
        matched: false,
        macro: {
          calories: 0,
          proteinG: 0,
          carbsG: 0,
          fiberG: 0,
          sugarG: 0,
          fatG: 0,
          saturatedFatG: 0,
          sodiumMg: 0,
        },
      };
    }

    if (line.ingredientId === 'chicken_breast' || line.ingredientId === 'chicken_thigh') {
      hasChickenVariant = true;
    }
    if (line.ingredientId === 'coconut_milk') {
      hasCoconutMilkVariant = true;
    }
    if (line.ingredientId === 'olive_oil' || line.ingredientId === 'sesame_oil') {
      hasFryingOilVariant = true;
    }

    const effective = applyVariant(line.ingredientId, rawCatalog, variants);
    let grams = unitToGrams(effective, line.amount, line.unit);
    if (line.ingredientId === 'olive_oil') {
      const oilMult =
        variants.fryingOil === 'MINIMAL' ? 1.0 : variants.fryingOil === 'MODERATE' ? 1.8 : 3.2;
      grams *= oilMult;
    }
    const factor = grams / 100;
    const proteinG = effective.proteinPer100g * factor;
    const carbsG = effective.carbsPer100g * factor;
    const fatG = effective.fatPer100g * factor;
    const fiberG = effective.fiberPer100g * factor;
    const sugarG = effective.sugarPer100g * factor;
    const saturatedFatG = effective.satFatPer100g * factor;
    const sodiumMg = effective.sodiumMgPer100g * factor;
    const calories = Math.round(effective.kcalPer100g * factor);

    return {
      displayLabel: line.displayLabel,
      grams: Math.round(grams),
      matched: true,
      macro: {
        calories,
        proteinG: Number(proteinG.toFixed(1)),
        carbsG: Number(carbsG.toFixed(1)),
        fiberG: Number(fiberG.toFixed(1)),
        sugarG: Number(sugarG.toFixed(1)),
        fatG: Number(fatG.toFixed(1)),
        saturatedFatG: Number(saturatedFatG.toFixed(1)),
        sodiumMg: Math.round(sodiumMg),
      },
    };
  });

  const totalBatch = computedIngredients.reduce<MacroBreakdown>(
    (acc, item) => ({
      calories: acc.calories + item.macro.calories,
      proteinG: Number((acc.proteinG + item.macro.proteinG).toFixed(1)),
      carbsG: Number((acc.carbsG + item.macro.carbsG).toFixed(1)),
      fiberG: Number((acc.fiberG + item.macro.fiberG).toFixed(1)),
      sugarG: Number((acc.sugarG + item.macro.sugarG).toFixed(1)),
      fatG: Number((acc.fatG + item.macro.fatG).toFixed(1)),
      saturatedFatG: Number((acc.saturatedFatG + item.macro.saturatedFatG).toFixed(1)),
      sodiumMg: acc.sodiumMg + item.macro.sodiumMg,
    }),
    { calories: 0, proteinG: 0, carbsG: 0, fiberG: 0, sugarG: 0, fatG: 0, saturatedFatG: 0, sodiumMg: 0 }
  );

  const perServing = splitMacroByServings(totalBatch, Math.max(1, customServings));

  return {
    totalBatch,
    perServing,
    servings: Math.max(1, customServings),
    ingredients: computedIngredients,
    hasChickenVariant,
    hasCoconutMilkVariant,
    hasFryingOilVariant,
    warning: null,
  };
}

export function recipeToFoodItem(
  recipe: RecipeItem,
  macro: MacroBreakdown,
  servingLabel: string
): FoodItem {
  return {
    id: `recipe_${recipe.id}_${Date.now()}`,
    name: recipe.title,
    servingSize: servingLabel,
    calories: macro.calories,
    proteinG: macro.proteinG,
    carbsG: macro.carbsG,
    fatG: macro.fatG,
    fiberG: macro.fiberG,
    sugarG: macro.sugarG,
    sodiumMg: macro.sodiumMg,
    saturatedFatG: macro.saturatedFatG,
    confidencePercent: 95,
    calculationNote: `Dikira daripada ${recipe.structuredIngredients.length} bahan resipi`,
  };
}

export function parseAdHocRecipeText(rawText: string): {
  title: string;
  servings: number;
  perServing: MacroBreakdown;
  total: MacroBreakdown;
  matchedCount: number;
} | null {
  const cleaned = rawText.replace(/^resipi\s*:\s*/i, '').trim();
  if (!cleaned) return null;

  let servings = 1;
  const servingMatch = cleaned.match(/\((\d+)\s*(?:org|orang|hidangan|servings?)\)/i);
  if (servingMatch) {
    servings = Math.max(1, parseInt(servingMatch[1], 10));
  }
  const body = cleaned.replace(/\((\d+)\s*(?:org|orang|hidangan|servings?)\)/gi, '').trim();
  const parts = body.split(/[,;\n+]+/).map((p) => p.trim()).filter(Boolean);
  if (parts.length === 0) return null;

  const lines: RecipeIngredientLine[] = [];
  for (const part of parts) {
    const qtyMatch = part.match(/^(\d+(?:\.\d+)?)\s*(kg|g|ml|l|tbsp|sudu\s*besar|sudu\s*kecil|sudu|tsp|biji|skop|scoop|cawan)?\s+(.+)$/i);
    const amount = qtyMatch ? parseFloat(qtyMatch[1]) : 100;
    const rawUnit = (qtyMatch?.[2] || 'g').toLowerCase();
    const unit =
      rawUnit.includes('besar') || rawUnit === 'sudu'
        ? 'tbsp'
        : rawUnit.includes('kecil')
        ? 'tsp'
        : rawUnit;
    const ingName = (qtyMatch ? qtyMatch[3] : part).toLowerCase();

    const found = NORMALIZED_CATALOG.find(
      (item) => item.aliases.some((a) => ingName.includes(a)) || ingName.includes(item.label.toLowerCase())
    );
    if (found) {
      lines.push({
        ingredientId: found.id,
        amount,
        unit,
        displayLabel: part,
      });
    }
  }

  if (lines.length === 0) return null;

  const dummyRecipe: RecipeItem = {
    id: 'adhoc',
    title: 'Resipi Tersuai',
    description: '',
    category: 'Tersuai',
    prepTime: '15 min',
    prepMinutes: 15,
    calories: 0,
    proteinG: 0,
    carbsG: 0,
    fatG: 0,
    fiberG: 0,
    sugarG: 0,
    sodiumMg: 0,
    saturatedFatG: 0,
    emoji: '🍲',
    ingredients: parts,
    structuredIngredients: lines,
    servings,
    steps: [],
    isKeto: false,
    breaksFast: true,
    mealSlots: ['LUNCH'],
  };

  const result = computeRecipeNutrition(dummyRecipe, undefined, servings);
  return {
    title: `Resipi Tersuai (${lines.length} bahan)`,
    servings,
    perServing: result.perServing,
    total: result.totalBatch,
    matchedCount: lines.length,
  };
}

export const CHICKEN_CUT_LABELS: Record<ChickenCutOption, string> = {
  BREAST: 'Dada (Tanpa Kulit)',
  THIGH: 'Paha (Tanpa Kulit)',
  SKIN_ON: 'Ayam Berkulit',
};

export const COCONUT_MILK_LABELS: Record<CoconutMilkOption, string> = {
  LIGHT: 'Santan Cair',
  REGULAR: 'Santan Sederhana',
  CREAM: 'Santan Pekat',
};

export const FRYING_OIL_LABELS: Record<FryingOilOption, string> = {
  MINIMAL: 'Panggang / Air Fryer',
  MODERATE: 'Tumis Sederhana',
  DEEP_FRY: 'Goreng Penuh',
};
