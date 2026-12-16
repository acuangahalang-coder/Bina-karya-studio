import { NutrientKey } from '../types';

const CUSTOM_ALIAS_STORAGE_KEY = 'nutrisync_learned_label_aliases';

const BASE_ALIASES: Record<NutrientKey, string[]> = {
  ENERGY: ['tenaga', 'energy', 'kalori', 'calories', 'cal', 'kcal', 'nilai tenaga', 'energi', 'tenaga/energy'],
  PROTEIN: ['protein', 'protin', 'proten', 'proteina'],
  CARBS: [
    'karbohidrat',
    'carbohydrate',
    'carbohydrates',
    'total carbohydrate',
    'jumlah karbohidrat',
    'karbo',
    'carbs',
    'carb',
  ],
  FAT: ['lemak', 'jumlah lemak', 'total fat', 'fat', 'lipids'],
  SATURATED_FAT: [
    'lemak tepu',
    'saturated fat',
    'asid lemak tepu',
    'saturated fatty acids',
    'sat fat',
    'lemak jenuh',
  ],
  SUGAR: ['jumlah gula', 'gula', 'total sugars', 'sugars', 'sugar', 'of which sugars'],
  FIBER: ['serat diet', 'serat', 'dietary fibre', 'dietary fiber', 'fibre', 'fiber', 'serat makanan'],
  SODIUM: ['natrium', 'sodium', 'garam', 'salt', 'na'],
};

const PRIORITY_ORDER: NutrientKey[] = [
  'SATURATED_FAT',
  'ENERGY',
  'PROTEIN',
  'CARBS',
  'FAT',
  'SUGAR',
  'FIBER',
  'SODIUM',
];

export function getCustomAliases(): Partial<Record<NutrientKey, string[]>> {
  try {
    const raw = localStorage.getItem(CUSTOM_ALIAS_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export function learnNutrientAlias(key: NutrientKey, rawAlias: string): void {
  const clean = rawAlias.trim().toLowerCase();
  if (clean.length < 3 || clean.length > 40) return;
  const current = getCustomAliases();
  const list = current[key] ?? [];
  if (!list.includes(clean)) {
    current[key] = [...list, clean].slice(-25);
    try {
      localStorage.setItem(CUSTOM_ALIAS_STORAGE_KEY, JSON.stringify(current));
    } catch {
      // ignore quota errors
    }
  }
}

export function matchNutrientLine(line: string): NutrientKey | null {
  const normalized = line
    .toLowerCase()
    .replace(/0/g, 'o')
    .replace(/1/g, 'l')
    .replace(/[^a-z\s/]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const rawLower = line.toLowerCase();
  const custom = getCustomAliases();

  for (const key of PRIORITY_ORDER) {
    const aliases = [...BASE_ALIASES[key], ...(custom[key] ?? [])];
    for (const alias of aliases) {
      if (rawLower.includes(alias) || normalized.includes(alias)) {
        // Avoid matching "lemak tepu" as FAT or "jumlah gula" issues (PRIORITY_ORDER handles SATURATED_FAT first)
        if (key === 'FAT' && (rawLower.includes('tepu') || rawLower.includes('saturated') || rawLower.includes('jenuh'))) {
          continue;
        }
        return key;
      }
    }
  }
  return null;
}
