import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Check,
  FileText,
  Layers,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { MealTypeSelector } from './MealTypeSelector';
import { FoodItem, MealType, NutrientKey, NutritionLabelParseResult } from '../types';
import {
  getAllLearnedProducts,
  mergeTwoParts,
  saveLearnedProduct,
} from '../utils/labelLearningStore';
import { analyzeLabelWithBackend } from '../utils/labelLlmFallback';
import { learnNutrientAlias } from '../utils/nutrientLexicon';
import { parseNutritionLabel } from '../utils/nutritionLabelParser';

interface LabelScannerModalProps {
  onClose: () => void;
  onLogFood: (item: FoodItem, mealType: MealType) => void;
}

const SAMPLE_MALAYSIA_LABEL = `Fakta Pemakanan / Nutrition Facts
Saiz Hidangan / Serving Size: 40g
Hidangan setiap pek / Servings per pack: 10
Setiap 100g | Setiap Hidangan (40g)
Tenaga / Energy: 380 kcal (1590 kJ) | 152 kcal
Protein: 13.0 g | 5.2 g
Karbohidrat / Carbohydrate: 67.5 g | 27.0 g
Jumlah Gula / Total Sugars: 1.5 g | 0.6 g
Serat Diet / Dietary Fibre: 10.0 g | 4.0 g
Lemak / Fat: 6.8 g | 2.7 g
Lemak Tepu / Saturated Fat: 1.2 g | 0.5 g
Natrium / Sodium: 10 mg | 4 mg`;

export const LabelScannerModal: React.FC<LabelScannerModalProps> = ({
  onClose,
  onLogFood,
}) => {
  const [step, setStep] = useState<'capture' | 'confirm'>('capture');
  const [ocrText, setOcrText] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageMime, setImageMime] = useState<string>('image/jpeg');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [partOneResult, setPartOneResult] = useState<NutritionLabelParseResult | null>(null);

  // Confirm screen state
  const [parseResult, setParseResult] = useState<NutritionLabelParseResult | null>(null);
  const [basisMode, setBasisMode] = useState<'PER_100' | 'PER_SERVING'>('PER_SERVING');
  const [productName, setProductName] = useState('');
  const [servingSizeG, setServingSizeG] = useState('100');
  const [servingUnit, setServingUnit] = useState('g');
  const [intakeMultiplier, setIntakeMultiplier] = useState(1);
  const [mealType, setMealType] = useState<MealType>('Snek');

  // Editable per-100 values
  const [kcal100, setKcal100] = useState('0');
  const [prot100, setProt100] = useState('0');
  const [carb100, setCarb100] = useState('0');
  const [fat100, setFat100] = useState('0');
  const [satFat100, setSatFat100] = useState('');
  const [sugar100, setSugar100] = useState('');
  const [fiber100, setFiber100] = useState('');
  const [sodium100, setSodium100] = useState('');
  const [customAliasInput, setCustomAliasInput] = useState('');
  const [customAliasKey, setCustomAliasKey] = useState<NutrientKey>('CARBS');

  const learnedProducts = useMemo(() => getAllLearnedProducts(), []);

  const populateConfirmFields = (res: NutritionLabelParseResult) => {
    setParseResult(res);
    setProductName(res.productName || 'Produk Label Pemakanan');
    const sSize = res.servingSizeValue ?? 100;
    setServingSizeG(String(sSize));
    setServingUnit(res.servingSizeUnit || 'g');

    const map = Object.keys(res.per100).length > 0 ? res.per100 : res.perServing;
    const ratio =
      Object.keys(res.per100).length === 0 && sSize > 0 && sSize !== 100 ? 100 / sSize : 1;

    const getVal = (k: NutrientKey) => {
      const v = map[k]?.value;
      return v !== undefined ? String(Number((v * ratio).toFixed(1))) : '';
    };

    setKcal100(getVal('ENERGY') || '0');
    setProt100(getVal('PROTEIN') || '0');
    setCarb100(getVal('CARBS') || '0');
    setFat100(getVal('FAT') || '0');
    setSatFat100(getVal('SATURATED_FAT'));
    setSugar100(getVal('SUGAR'));
    setFiber100(getVal('FIBER'));
    setSodium100(getVal('SODIUM'));
    setBasisMode(res.servingSizeValue ? 'PER_SERVING' : 'PER_100');
    setStep('confirm');
  };

  const handleImageFile = (file: File | undefined) => {
    if (!file) return;
    setImageMime(file.type || 'image/jpeg');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImagePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const runExtraction = async (useAiVision: boolean) => {
    setErrorMsg(null);
    setIsAnalyzing(true);
    try {
      let res: NutritionLabelParseResult;
      if (useAiVision && imagePreview) {
        res = await analyzeLabelWithBackend({
          imageBase64: imagePreview,
          mimeType: imageMime,
        });
      } else if (ocrText.trim()) {
        const local = parseNutritionLabel(ocrText);
        if (local.confidence === 'HIGH') {
          res = local;
        } else {
          res = await analyzeLabelWithBackend({ ocrText });
        }
      } else {
        setErrorMsg('Sila muat naik gambar label atau tampal teks jadual pemakanan.');
        setIsAnalyzing(false);
        return;
      }

      const finalResult = partOneResult ? mergeTwoParts(partOneResult, res) : res;
      setPartOneResult(null);
      populateConfirmFields(finalResult);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menganalisis label.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const computedConfirm = useMemo(() => {
    const k100 = parseFloat(kcal100) || 0;
    const p100 = parseFloat(prot100) || 0;
    const c100 = parseFloat(carb100) || 0;
    const f100 = parseFloat(fat100) || 0;
    const sf100 = parseFloat(satFat100) || 0;
    const su100 = parseFloat(sugar100) || 0;
    const fb100 = parseFloat(fiber100) || 0;
    const na100 = parseFloat(sodium100) || 0;
    const sG = Math.max(1, parseFloat(servingSizeG) || 100);
    const factor = (basisMode === 'PER_SERVING' ? sG / 100 : 1) * intakeMultiplier;

    const atwater100 = Math.round(p100 * 4 + c100 * 4 + f100 * 9);
    const atwaterMismatch =
      k100 > 0 && atwater100 > 0 && Math.abs(k100 - atwater100) > Math.max(45, k100 * 0.25);

    return {
      k100,
      p100,
      c100,
      f100,
      sf100,
      su100,
      fb100,
      na100,
      sG,
      atwater100,
      atwaterMismatch,
      intakeCalories: Math.round(k100 * factor),
      intakeProtein: Number((p100 * factor).toFixed(1)),
      intakeCarbs: Number((c100 * factor).toFixed(1)),
      intakeFat: Number((f100 * factor).toFixed(1)),
      intakeSatFat: Number((sf100 * factor).toFixed(1)),
      intakeSugar: Number((su100 * factor).toFixed(1)),
      intakeFiber: Number((fb100 * factor).toFixed(1)),
      intakeSodium: Math.round(na100 * factor),
    };
  }, [
    kcal100,
    prot100,
    carb100,
    fat100,
    satFat100,
    sugar100,
    fiber100,
    sodium100,
    servingSizeG,
    basisMode,
    intakeMultiplier,
  ]);

  const handleSaveAndLog = () => {
    const cleanName = productName.trim() || 'Produk Label';
    saveLearnedProduct({
      productName: cleanName,
      servingSizeG: computedConfirm.sG,
      servingUnit,
      caloriesPer100: computedConfirm.k100,
      proteinPer100: computedConfirm.p100,
      carbsPer100: computedConfirm.c100,
      fatPer100: computedConfirm.f100,
      saturatedFatPer100: satFat100 ? computedConfirm.sf100 : null,
      sugarPer100: sugar100 ? computedConfirm.su100 : null,
      fiberPer100: fiber100 ? computedConfirm.fb100 : null,
      sodiumMgPer100: sodium100 ? computedConfirm.na100 : null,
    });

    if (customAliasInput.trim()) {
      learnNutrientAlias(customAliasKey, customAliasInput.trim());
    }

    onLogFood(
      {
        id: `label_${Date.now()}`,
        name: cleanName,
        servingSize:
          basisMode === 'PER_SERVING'
            ? `${intakeMultiplier} hidangan (${Math.round(computedConfirm.sG * intakeMultiplier)}${servingUnit})`
            : `${Math.round(100 * intakeMultiplier)}${servingUnit}`,
        calories: computedConfirm.intakeCalories,
        proteinG: computedConfirm.intakeProtein,
        carbsG: computedConfirm.intakeCarbs,
        fatG: computedConfirm.intakeFat,
        fiberG: computedConfirm.intakeFiber,
        sugarG: computedConfirm.intakeSugar,
        sodiumMg: computedConfirm.intakeSodium,
        saturatedFatG: computedConfirm.intakeSatFat,
        confidencePercent: 95,
        calculationNote: 'Disahkan daripada Label Pemakanan',
      },
      mealType
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 text-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Camera className="h-5 w-5 text-[#10B981]" />
            <div>
              <h3 className="text-base font-extrabold">
                {step === 'capture'
                  ? 'Pengimbas Label Pemakanan (3-Lapis)'
                  : 'Sahkan & Laras Label'}
              </h3>
              <p className="text-[11px] text-slate-500">
                {step === 'capture'
                  ? 'Foto jadual pemakanan atau tampal teks label (kJ/kcal & garam/natrium ditukar automatik)'
                  : 'Semak nilai per 100g/ml dan pilih jumlah hidangan anda'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {step === 'capture' ? (
          <div className="mt-4 space-y-4">
            {partOneResult && (
              <div className="flex items-center justify-between rounded-2xl bg-[#ECFDF5] px-3.5 py-2.5 text-xs font-bold text-[#059669]">
                <span>Bahagian 1 disimpan — imbas Bahagian 2 untuk digabungkan!</span>
                <button
                  type="button"
                  onClick={() => setPartOneResult(null)}
                  className="underline"
                >
                  Batal
                </button>
              </div>
            )}

            {/* Photo Upload / Camera Capture */}
            <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 p-4 text-center">
              {imagePreview ? (
                <div className="space-y-3">
                  <img
                    src={imagePreview}
                    alt="Pratonton Label"
                    className="mx-auto max-h-48 rounded-xl object-contain"
                  />
                  <div className="flex justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => runExtraction(true)}
                      disabled={isAnalyzing}
                      className="flex items-center gap-1.5 rounded-xl bg-[#10B981] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#059669] disabled:opacity-60"
                    >
                      <Sparkles className="h-4 w-4" />
                      {isAnalyzing ? 'Membaca Label...' : 'Baca Gambar dengan AI Vision'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setImagePreview(null)}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600"
                    >
                      Tukar
                    </button>
                  </div>
                </div>
              ) : (
                <label className="flex cursor-pointer flex-col items-center gap-2 py-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ECFDF5] text-[#10B981]">
                    <Upload className="h-6 w-6" />
                  </div>
                  <span className="text-xs font-extrabold text-slate-800">
                    Muat Naik / Ambil Foto Label Pemakanan
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Sokong format JPG, PNG, WebP (diekstrak terus melalui Gemini Vision)
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={(e) => handleImageFile(e.target.files?.[0])}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {/* Paste OCR / Text */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700">
                  <FileText className="h-3.5 w-3.5 text-[#10B981]" />
                  Atau Tampal Teks Label Pemakanan
                </label>
                <button
                  type="button"
                  onClick={() => setOcrText(SAMPLE_MALAYSIA_LABEL)}
                  className="text-[11px] font-bold text-[#059669] hover:underline"
                >
                  Isi Contoh Label Malaysia
                </button>
              </div>
              <textarea
                rows={5}
                value={ocrText}
                onChange={(e) => setOcrText(e.target.value)}
                placeholder="Tampal teks jadual fakta pemakanan (BM / BI / EN)..."
                className="w-full rounded-2xl border border-slate-200 p-3 font-mono text-xs focus:border-[#10B981] focus:outline-none"
              />
            </div>

            {errorMsg && (
              <div className="rounded-2xl bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                {errorMsg}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={isAnalyzing || !ocrText.trim()}
                onClick={() => runExtraction(false)}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-slate-900 py-3 text-xs font-extrabold text-white disabled:opacity-40"
              >
                {isAnalyzing ? 'Menghurai...' : 'Hurai Teks Label'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const empty: NutritionLabelParseResult = {
                    productName: '',
                    servingSizeValue: 100,
                    servingSizeUnit: 'g',
                    servingsPerPackage: null,
                    per100: {},
                    perServing: {},
                    rawOcrText: '',
                    warnings: [],
                    confidence: 'MEDIUM',
                    usedLlmFallback: false,
                  };
                  populateConfirmFields(empty);
                }}
                className="rounded-2xl border border-slate-200 px-4 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Isi Manual
              </button>
            </div>

            {/* Learned Products Quick Memory */}
            {learnedProducts.length > 0 && (
              <div className="border-t border-slate-100 pt-3">
                <div className="mb-2 text-[11px] font-bold text-slate-500">
                  Produk Label Tersimpan ({learnedProducts.length}):
                </div>
                <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {learnedProducts.slice(0, 6).map((lp) => (
                    <button
                      key={lp.key}
                      type="button"
                      onClick={() => {
                        setProductName(lp.productName);
                        setServingSizeG(String(lp.servingSizeG));
                        setServingUnit(lp.servingUnit);
                        setKcal100(String(lp.caloriesPer100));
                        setProt100(String(lp.proteinPer100));
                        setCarb100(String(lp.carbsPer100));
                        setFat100(String(lp.fatPer100));
                        setSatFat100(lp.saturatedFatPer100 !== null ? String(lp.saturatedFatPer100) : '');
                        setSugar100(lp.sugarPer100 !== null ? String(lp.sugarPer100) : '');
                        setFiber100(lp.fiberPer100 !== null ? String(lp.fiberPer100) : '');
                        setSodium100(lp.sodiumMgPer100 !== null ? String(lp.sodiumMgPer100) : '');
                        setStep('confirm');
                      }}
                      className="shrink-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-left text-xs font-bold text-slate-800 hover:border-[#10B981]"
                    >
                      {lp.productName} ({Math.round(lp.caloriesPer100)} kcal/100g)
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {parseResult && parseResult.warnings.length > 0 && (
              <div className="rounded-2xl bg-amber-50 p-3 text-xs text-amber-900">
                {parseResult.warnings.map((w, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-slate-700">Nama Produk</label>
                <input
                  type="text"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  1 Hidangan ({servingUnit})
                </label>
                <input
                  type="number"
                  value={servingSizeG}
                  onChange={(e) => setServingSizeG(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold"
                />
              </div>
            </div>

            {/* Editable Per 100g / 100ml Grid */}
            <div className="rounded-2xl bg-slate-50 p-3.5">
              <div className="mb-2 flex items-center justify-between text-xs font-extrabold text-slate-700">
                <span>Nilai Rujukan Per 100{servingUnit}</span>
                <span
                  className={`tabular-nums ${
                    computedConfirm.atwaterMismatch ? 'text-amber-600' : 'text-[#059669]'
                  }`}
                >
                  Semakan Atwater: ~{computedConfirm.atwater100} kcal
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {[
                  { label: 'Tenaga (kcal)', val: kcal100, set: setKcal100 },
                  { label: 'Protein (g)', val: prot100, set: setProt100 },
                  { label: 'Karbo (g)', val: carb100, set: setCarb100 },
                  { label: 'Lemak (g)', val: fat100, set: setFat100 },
                  { label: 'Lemak Tepu (g)', val: satFat100, set: setSatFat100 },
                  { label: 'Gula (g)', val: sugar100, set: setSugar100 },
                  { label: 'Serat (g)', val: fiber100, set: setFiber100 },
                  { label: 'Natrium (mg)', val: sodium100, set: setSodium100 },
                ].map((f) => (
                  <div key={f.label}>
                    <label className="mb-0.5 block text-[10px] font-bold text-slate-500">
                      {f.label}
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={f.val}
                      onChange={(e) => f.set(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Intake Portion Calculator */}
            <div className="rounded-2xl border border-emerald-200 bg-[#ECFDF5] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex rounded-xl bg-white p-1 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setBasisMode('PER_SERVING')}
                    className={`rounded-lg px-2.5 py-1 ${
                      basisMode === 'PER_SERVING' ? 'bg-[#10B981] text-white' : 'text-slate-600'
                    }`}
                  >
                    Ikut Hidangan ({servingSizeG}
                    {servingUnit})
                  </button>
                  <button
                    type="button"
                    onClick={() => setBasisMode('PER_100')}
                    className={`rounded-lg px-2.5 py-1 ${
                      basisMode === 'PER_100' ? 'bg-[#10B981] text-white' : 'text-slate-600'
                    }`}
                  >
                    Per 100{servingUnit}
                  </button>
                </div>
                <span className="tabular-nums text-lg font-extrabold text-[#059669]">
                  {computedConfirm.intakeCalories} kcal
                </span>
              </div>

              <div className="mt-3 flex items-center gap-3">
                <span className="text-xs font-bold text-slate-700">Kuantiti:</span>
                {[0.5, 1, 1.5, 2].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setIntakeMultiplier(m)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                      intakeMultiplier === m
                        ? 'bg-[#059669] text-white'
                        : 'bg-white text-slate-700'
                    }`}
                  >
                    {m}x
                  </button>
                ))}
              </div>

              <div className="mt-2 text-xs font-semibold text-slate-700">
                P {computedConfirm.intakeProtein}g · K {computedConfirm.intakeCarbs}g · L{' '}
                {computedConfirm.intakeFat}g · Gula {computedConfirm.intakeSugar}g · Natrium{' '}
                {computedConfirm.intakeSodium}mg
              </div>
            </div>

            {/* Optional alias learning */}
            <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-slate-50 p-3 text-xs">
              <span className="font-bold text-slate-600">Ajar istilah baharu (pilihan):</span>
              <select
                value={customAliasKey}
                onChange={(e) => setCustomAliasKey(e.target.value as NutrientKey)}
                className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold"
              >
                <option value="CARBS">Karbohidrat</option>
                <option value="PROTEIN">Protein</option>
                <option value="FAT">Lemak</option>
                <option value="ENERGY">Tenaga</option>
                <option value="SODIUM">Natrium</option>
              </select>
              <input
                type="text"
                value={customAliasInput}
                onChange={(e) => setCustomAliasInput(e.target.value)}
                placeholder="cth: Total CHO"
                className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs"
              />
            </div>

            <MealTypeSelector selected={mealType} onSelect={setMealType} />

            <div className="flex flex-wrap gap-2">
              {parseResult && (
                <button
                  type="button"
                  onClick={() => {
                    setPartOneResult(parseResult);
                    setStep('capture');
                    setImagePreview(null);
                    setOcrText('');
                  }}
                  className="flex items-center gap-1 rounded-2xl border border-slate-200 px-3 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <Layers className="h-4 w-4" />
                  Imbas Bahagian 2
                </button>
              )}
              <button
                type="button"
                onClick={() => setStep('capture')}
                className="rounded-2xl border border-slate-200 px-4 py-3 text-xs font-bold text-slate-600"
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={handleSaveAndLog}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-[#10B981] py-3 text-xs font-extrabold text-white hover:bg-[#059669]"
              >
                <Check className="h-4 w-4" />
                Simpan & Catat ke {mealType}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
