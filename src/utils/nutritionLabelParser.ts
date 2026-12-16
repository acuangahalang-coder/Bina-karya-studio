import {
  Basis,
  NutrientKey,
  NutrientValue,
  NutritionLabelParseResult,
  ParseConfidence,
} from '../types';
import { matchNutrientLine } from './nutrientLexicon';

const KCAL_PER_KJ = 4.184;

function parseNumberStr(raw: string): number | null {
  const cleaned = raw.replace(/,/g, '.').replace(/[^0-9.]/g, '');
  if (!cleaned) return null;
  const num = parseFloat(cleaned);
  return Number.isFinite(num) ? num : null;
}

export function extractUnitNumberPairs(
  line: string
): Array<{ value: number; unit: string; raw: string }> {
  const regex = /(\d+(?:[.,]\d+)?)\s*(kcal|kj|mg|mcg|ug|g|ml)?/gi;
  const results: Array<{ value: number; unit: string; raw: string }> = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(line)) !== null) {
    const val = parseNumberStr(match[1]);
    if (val === null) continue;
    const unit = (match[2] || '').toLowerCase();
    // Skip obvious percentages unless only token, handle explicit % separately
    const after = line.slice(match.index + match[0].length, match.index + match[0].length + 2);
    if (after.startsWith('%')) continue;
    results.push({ value: val, unit, raw: match[0] });
  }
  return results;
}

export function normalizeNutrientValue(
  key: NutrientKey,
  rawValue: number,
  rawUnit: string,
  lineText: string,
  basis: Basis
): NutrientValue {
  let value = rawValue;
  let unit = rawUnit || (key === 'ENERGY' ? 'kcal' : key === 'SODIUM' ? 'mg' : 'g');
  let wasConverted = false;
  const lowerLine = lineText.toLowerCase();

  if (key === 'ENERGY') {
    if (unit === 'kj' || (!unit && rawValue > 950 && lowerLine.includes('kj'))) {
      value = Math.round(rawValue / KCAL_PER_KJ);
      unit = 'kcal';
      wasConverted = true;
    } else {
      unit = 'kcal';
    }
  } else if (key === 'SODIUM') {
    const isSalt = lowerLine.includes('garam') || lowerLine.includes('salt');
    if (isSalt) {
      // 1g salt ~ 400mg sodium
      const grams = unit === 'mg' ? rawValue / 1000 : rawValue;
      value = Math.round(grams * 400);
      unit = 'mg';
      wasConverted = true;
    } else if (unit === 'g') {
      value = Math.round(rawValue * 1000);
      unit = 'mg';
      wasConverted = true;
    } else {
      unit = 'mg';
    }
  } else {
    if (unit === 'mg') {
      value = Number((rawValue / 1000).toFixed(2));
      unit = 'g';
      wasConverted = true;
    } else {
      unit = 'g';
    }
  }

  return {
    value: Number(value.toFixed(1)),
    unit,
    basis,
    sourceSnippet: lineText.trim().slice(0, 80),
    wasConverted,
    originalText: `${rawValue}${rawUnit}`,
  };
}

export function parseNutritionLabel(rawOcrText: string): NutritionLabelParseResult {
  const lines = rawOcrText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const lowerAll = rawOcrText.toLowerCase();
  const hasPer100Col = /per\s*100\s*(g|ml)|setiap\s*100\s*(g|ml)|\/\s*100\s*(g|ml)/i.test(lowerAll);
  const hasPerServingCol =
    /per\s*serving|setiap\s*hidangan|per\s*sajian|1\s*hidangan|each\s*serving/i.test(lowerAll);

  // Determine column order if both appear on same header line
  let firstColIsPer100 = true;
  for (const line of lines.slice(0, 10)) {
    const idx100 = line.toLowerCase().search(/100\s*(g|ml)/);
    const idxServ = line.toLowerCase().search(/serving|hidangan|sajian/);
    if (idx100 >= 0 && idxServ >= 0) {
      firstColIsPer100 = idx100 < idxServ;
      break;
    }
  }

  // Extract serving size
  let servingSizeValue: number | null = null;
  let servingSizeUnit: string | null = null;
  const servMatch = rawOcrText.match(
    /(?:saiz\s*hidangan|serving\s*size|takaran\s*saji|1\s*hidangan)[^0-9\n]*(\d+(?:[.,]\d+)?)\s*(g|ml|gram)/i
  );
  if (servMatch) {
    servingSizeValue = parseNumberStr(servMatch[1]);
    servingSizeUnit = servMatch[2].toLowerCase() === 'ml' ? 'ml' : 'g';
  }

  let servingsPerPackage: number | null = null;
  const pkgMatch = rawOcrText.match(
    /(?:hidangan\s*(?:setiap|per)\s*pek|servings?\s*per\s*(?:pack|container))[^0-9\n]*(\d+(?:[.,]\d+)?)/i
  );
  if (pkgMatch) {
    servingsPerPackage = parseNumberStr(pkgMatch[1]);
  }

  const per100: Partial<Record<NutrientKey, NutrientValue>> = {};
  const perServing: Partial<Record<NutrientKey, NutrientValue>> = {};

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const key = matchNutrientLine(line);
    if (!key) continue;

    // Look for numbers on this line, or fallback to next line if label only
    let pairs = extractUnitNumberPairs(line);
    if (pairs.length === 0 && i + 1 < lines.length && !matchNutrientLine(lines[i + 1])) {
      pairs = extractUnitNumberPairs(lines[i + 1]);
    }
    if (pairs.length === 0) continue;

    // Handle energy line containing both kcal and kJ for same column (e.g. "120 kcal (502 kJ)")
    if (key === 'ENERGY' && pairs.length >= 2) {
      const kcalPairs = pairs.filter((p) => p.unit === 'kcal');
      const kjPairs = pairs.filter((p) => p.unit === 'kj');
      if (kcalPairs.length > 0 && kjPairs.length > 0 && kcalPairs.length === kjPairs.length) {
        pairs = kcalPairs;
      }
    }

    if (hasPer100Col && hasPerServingCol && pairs.length >= 2) {
      const p100Idx = firstColIsPer100 ? 0 : 1;
      const pServIdx = firstColIsPer100 ? 1 : 0;
      if (!per100[key]) {
        per100[key] = normalizeNutrientValue(key, pairs[p100Idx].value, pairs[p100Idx].unit, line, 'PER_100');
      }
      if (!perServing[key]) {
        perServing[key] = normalizeNutrientValue(
          key,
          pairs[pServIdx].value,
          pairs[pServIdx].unit,
          line,
          'PER_SERVING'
        );
      }
    } else if (hasPerServingCol && !hasPer100Col) {
      if (!perServing[key]) {
        perServing[key] = normalizeNutrientValue(key, pairs[0].value, pairs[0].unit, line, 'PER_SERVING');
      }
    } else {
      if (!per100[key]) {
        per100[key] = normalizeNutrientValue(key, pairs[0].value, pairs[0].unit, line, 'PER_100');
      }
    }
  }

  // Cross-fill missing basis if servingSizeValue known
  if (servingSizeValue && servingSizeValue > 0) {
    const ratio = servingSizeValue / 100;
    const keys: NutrientKey[] = ['ENERGY', 'PROTEIN', 'CARBS', 'FAT', 'SATURATED_FAT', 'SUGAR', 'FIBER', 'SODIUM'];
    for (const k of keys) {
      if (per100[k] && !perServing[k]) {
        perServing[k] = {
          ...per100[k]!,
          value: Number((per100[k]!.value * ratio).toFixed(1)),
          basis: 'PER_SERVING',
          wasConverted: true,
        };
      } else if (perServing[k] && !per100[k]) {
        per100[k] = {
          ...perServing[k]!,
          value: Number((perServing[k]!.value / ratio).toFixed(1)),
          basis: 'PER_100',
          wasConverted: true,
        };
      }
    }
  }

  const warnings: string[] = [];
  const activeMap = Object.keys(per100).length > 0 ? per100 : perServing;
  const kcal = activeMap.ENERGY?.value ?? 0;
  const p = activeMap.PROTEIN?.value ?? 0;
  const c = activeMap.CARBS?.value ?? 0;
  const f = activeMap.FAT?.value ?? 0;
  const atwater = Math.round(p * 4 + c * 4 + f * 9);

  if (kcal > 0 && atwater > 0 && Math.abs(kcal - atwater) > Math.max(45, kcal * 0.25)) {
    warnings.push(
      `Semakan Atwater: label menyatakan ${Math.round(kcal)} kcal tetapi makro (P×4 + K×4 + L×9) bersamaan ~${atwater} kcal.`
    );
  }
  if ((activeMap.SUGAR?.value ?? 0) > c && c > 0) {
    warnings.push('Gula yang dibaca melebihi jumlah karbohidrat — sila semak lajur.');
  }
  if ((activeMap.SATURATED_FAT?.value ?? 0) > f && f > 0) {
    warnings.push('Lemak tepu melebihi jumlah lemak — sila sahkan bacaan.');
  }

  const coreHits = (['ENERGY', 'PROTEIN', 'CARBS', 'FAT'] as NutrientKey[]).filter(
    (k) => activeMap[k] !== undefined
  ).length;
  const confidence: ParseConfidence =
    coreHits >= 4 && warnings.length === 0 ? 'HIGH' : coreHits >= 2 ? 'MEDIUM' : 'LOW';

  return {
    productName: lines[0] && lines[0].length <= 45 && !matchNutrientLine(lines[0]) ? lines[0] : null,
    servingSizeValue,
    servingSizeUnit,
    servingsPerPackage,
    per100,
    perServing,
    rawOcrText,
    warnings,
    confidence,
    usedLlmFallback: false,
  };
}
