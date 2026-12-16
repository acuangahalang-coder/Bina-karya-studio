import { Basis, NutrientKey, NutrientValue, NutritionLabelParseResult } from '../types';
import { normalizeNutrientValue, parseNutritionLabel } from './nutritionLabelParser';

interface LlmLabelBlock {
  energyValue?: number;
  energyUnit?: string;
  proteinG?: number;
  carbsG?: number;
  fatG?: number;
  saturatedFatG?: number;
  sugarG?: number;
  fiberG?: number;
  sodiumValue?: number;
  sodiumKind?: string;
  sodiumUnit?: string;
}

interface LlmLabelPayload {
  productName?: string;
  servingSizeValue?: number;
  servingSizeUnit?: string;
  rawOcrText?: string;
  per100?: LlmLabelBlock;
  perServing?: LlmLabelBlock;
  snippets?: Partial<Record<NutrientKey, string>>;
}

function numberAppearsInText(num: number, ocrText: string): boolean {
  const normalizedOcr = ocrText.replace(/,/g, '.');
  const intStr = String(Math.round(num));
  const fixedStr = num.toFixed(1).replace(/\.0$/, '');
  return normalizedOcr.includes(fixedStr) || normalizedOcr.includes(intStr);
}

function mapLlmBlock(
  block: LlmLabelBlock | undefined,
  basis: Basis,
  snippets: Partial<Record<NutrientKey, string>>,
  ocrForVerify: string | null
): Partial<Record<NutrientKey, NutrientValue>> {
  if (!block) return {};
  const result: Partial<Record<NutrientKey, NutrientValue>> = {};

  const assign = (
    key: NutrientKey,
    val: number | undefined,
    unit: string,
    extraLine = ''
  ) => {
    if (typeof val !== 'number' || !Number.isFinite(val) || val < 0) return;
    if (ocrForVerify && !numberAppearsInText(val, ocrForVerify)) {
      return; // Gate: reject hallucinated number not present in OCR text
    }
    const snippet = snippets[key] || extraLine || `${val}${unit}`;
    result[key] = normalizeNutrientValue(key, val, unit, snippet, basis);
  };

  assign('ENERGY', block.energyValue, (block.energyUnit || 'kcal').toLowerCase());
  assign('PROTEIN', block.proteinG, 'g');
  assign('CARBS', block.carbsG, 'g');
  assign('FAT', block.fatG, 'g');
  assign('SATURATED_FAT', block.saturatedFatG, 'g');
  assign('SUGAR', block.sugarG, 'g');
  assign('FIBER', block.fiberG, 'g');
  if (typeof block.sodiumValue === 'number') {
    const line = `${block.sodiumKind || 'sodium'} ${block.sodiumValue}${block.sodiumUnit || 'mg'}`;
    assign('SODIUM', block.sodiumValue, (block.sodiumUnit || 'mg').toLowerCase(), line);
  }
  return result;
}

export async function analyzeLabelWithBackend(params: {
  ocrText?: string;
  imageBase64?: string;
  mimeType?: string;
}): Promise<NutritionLabelParseResult> {
  const localBaseline = params.ocrText ? parseNutritionLabel(params.ocrText) : null;

  try {
    const res = await fetch('/api/analyze-label', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    if (!res.ok) {
      if (localBaseline) return localBaseline;
      throw new Error('Perkhidmatan imbasan label AI tidak tersedia buat masa ini.');
    }

    const payload = (await res.json()) as LlmLabelPayload;
    const snippets = payload.snippets ?? {};
    const verifyText = params.ocrText ?? null; // Only enforce literal OCR substring gate in text mode; vision mode extracts directly

    const per100 = mapLlmBlock(payload.per100, 'PER_100', snippets, verifyText);
    const perServing = mapLlmBlock(payload.perServing, 'PER_SERVING', snippets, verifyText);

    if (localBaseline) {
      return {
        ...localBaseline,
        productName: localBaseline.productName || payload.productName || null,
        servingSizeValue: localBaseline.servingSizeValue ?? payload.servingSizeValue ?? null,
        servingSizeUnit: localBaseline.servingSizeUnit ?? payload.servingSizeUnit ?? null,
        per100: { ...per100, ...localBaseline.per100 },
        perServing: { ...perServing, ...localBaseline.perServing },
        usedLlmFallback: true,
        confidence:
          Object.keys({ ...per100, ...localBaseline.per100 }).length >= 3 ? 'HIGH' : localBaseline.confidence,
      };
    }

    const activeCount = Math.max(Object.keys(per100).length, Object.keys(perServing).length);
    return {
      productName: payload.productName || null,
      servingSizeValue: payload.servingSizeValue ?? null,
      servingSizeUnit: payload.servingSizeUnit || 'g',
      servingsPerPackage: null,
      per100,
      perServing,
      rawOcrText: payload.rawOcrText || '[Diekstrak terus daripada imej label]',
      warnings: activeCount === 0 ? ['Tidak dapat membaca jadual pemakanan dengan jelas. Sila isi manual atau cuba foto lebih tajam.'] : [],
      confidence: activeCount >= 4 ? 'HIGH' : activeCount >= 2 ? 'MEDIUM' : 'LOW',
      usedLlmFallback: true,
    };
  } catch (err) {
    if (localBaseline) return localBaseline;
    throw err;
  }
}
