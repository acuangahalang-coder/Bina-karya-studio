import { LearnedProduct, NutritionLabelParseResult } from '../types';

const LEARNED_PRODUCTS_KEY = 'nutrisync_label_learning_v1';

function normalizeProductKey(name: string): string {
  return name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
}

export function getAllLearnedProducts(): LearnedProduct[] {
  try {
    const raw = localStorage.getItem(LEARNED_PRODUCTS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as LearnedProduct[];
  } catch {
    return [];
  }
}

export function saveLearnedProduct(product: Omit<LearnedProduct, 'key' | 'savedAtMs' | 'correctionCount'>): LearnedProduct {
  const key = normalizeProductKey(product.productName) || `produk_${Date.now()}`;
  const list = getAllLearnedProducts();
  const existing = list.find((p) => p.key === key);
  const next: LearnedProduct = {
    ...product,
    key,
    savedAtMs: Date.now(),
    correctionCount: (existing?.correctionCount ?? 0) + 1,
  };
  const updated = [next, ...list.filter((p) => p.key !== key)].slice(0, 60);
  try {
    localStorage.setItem(LEARNED_PRODUCTS_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage errors
  }
  return next;
}

export function mergeTwoParts(
  first: NutritionLabelParseResult,
  second: NutritionLabelParseResult
): NutritionLabelParseResult {
  const mergedPer100 = { ...first.per100, ...second.per100 };
  const mergedPerServing = { ...first.perServing, ...second.perServing };
  const mergedWarnings = Array.from(new Set([...first.warnings, ...second.warnings]));
  const combinedOcr = `${first.rawOcrText}\n--- BAHAGIAN 2 ---\n${second.rawOcrText}`;
  return {
    productName: first.productName || second.productName,
    servingSizeValue: first.servingSizeValue ?? second.servingSizeValue,
    servingSizeUnit: first.servingSizeUnit ?? second.servingSizeUnit,
    servingsPerPackage: first.servingsPerPackage ?? second.servingsPerPackage,
    per100: mergedPer100,
    perServing: mergedPerServing,
    rawOcrText: combinedOcr,
    warnings: mergedWarnings,
    confidence: Object.keys(mergedPer100).length >= 3 ? 'HIGH' : first.confidence,
    usedLlmFallback: first.usedLlmFallback || second.usedLlmFallback,
  };
}
