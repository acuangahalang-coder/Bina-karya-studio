import React, { useMemo, useState } from 'react';
import {
  Barcode,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Globe,
  RefreshCw,
  Ruler,
  Search,
  Sparkles,
  Utensils,
  X,
} from 'lucide-react';
import { LabelScannerModal } from '../components/LabelScannerModal';
import { MealTypeSelector } from '../components/MealTypeSelector';
import { QUICK_FOOD_PILLS, searchCandidates } from '../data/foodPresets';
import { useNutriSync } from '../store/useNutriSyncStore';
import { AnalysisResult, FoodItem, MealType } from '../types';
import { analyzeFoodQuery, lookupBarcodeItem } from '../utils/localAnalysis';

export const FoodAnalysisScreen: React.FC = () => {
  const { profile, daySummary, fastingSnapshot, logFoodItem, setActiveTab } = useNutriSync();

  const [mode, setMode] = useState<'search' | 'paste'>('search');
  const [query, setQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  // Interactive Result Controls
  const [portionScale, setPortionScale] = useState(1);
  const [sweetness, setSweetness] = useState<'Biasa' | 'Kurang Manis' | 'Kosong'>('Biasa');
  const [mealType, setMealType] = useState<MealType>('Makan Tengah Hari');
  const [showAgenticSteps, setShowAgenticSteps] = useState(false);
  const [showWebEvidenceModal, setShowWebEvidenceModal] = useState(false);

  // Modals
  const [showLabelScanner, setShowLabelScanner] = useState(false);
  const [showBarcodeModal, setShowBarcodeModal] = useState(false);
  const [barcodeInput, setBarcodeInput] = useState('9556001123456');
  const [barcodeLoading, setBarcodeLoading] = useState(false);
  const [barcodeError, setBarcodeError] = useState<string | null>(null);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [showChangeDishModal, setShowChangeDishModal] = useState(false);
  const [customDishName, setCustomDishName] = useState('');
  const [customDishKcal, setCustomDishKcal] = useState('');

  const suggestions = useMemo(() => searchCandidates(query, 6), [query]);

  const remainingCal = Math.max(0, fastingSnapshot.effectiveCalorieTarget - daySummary.totalCalories);

  const runAnalysis = async (searchText: string) => {
    const clean = searchText.trim();
    if (!clean) return;
    setShowDropdown(false);
    setIsLoading(true);
    setPortionScale(1);
    setSweetness('Biasa');
    try {
      const res = await analyzeFoodQuery(clean, profile, {
        isKeto: fastingSnapshot.settings.ketoMode,
        netCarbLimitG: fastingSnapshot.settings.netCarbLimitG,
        remainingCalories: remainingCal,
      });
      setResult(res);
    } finally {
      setIsLoading(false);
    }
  };

  // Aggregated & Scaled Nutrient Computation
  const scaledTotals = useMemo(() => {
    if (!result || result.items.length === 0) return null;
    const raw = result.items.reduce(
      (acc, it) => ({
        calories: acc.calories + it.calories,
        proteinG: acc.proteinG + it.proteinG,
        carbsG: acc.carbsG + it.carbsG,
        fatG: acc.fatG + it.fatG,
        fiberG: acc.fiberG + (it.fiberG ?? 0),
        sugarG: acc.sugarG + (it.sugarG ?? 0),
        sodiumMg: acc.sodiumMg + (it.sodiumMg ?? 0),
        saturatedFatG: acc.saturatedFatG + (it.saturatedFatG ?? 0),
      }),
      {
        calories: 0,
        proteinG: 0,
        carbsG: 0,
        fatG: 0,
        fiberG: 0,
        sugarG: 0,
        sodiumMg: 0,
        saturatedFatG: 0,
      }
    );

    const isSweetDrink = /teh tarik|milo|kopi susu|latte/i.test(result.dishSummary);
    let sugarAdjust = 1;
    let calAdjust = 0;
    if (isSweetDrink) {
      if (sweetness === 'Kurang Manis') {
        sugarAdjust = 0.55;
        calAdjust = -Math.round(raw.sugarG * 0.45 * 4);
      } else if (sweetness === 'Kosong') {
        sugarAdjust = 0.1;
        calAdjust = -Math.round(raw.sugarG * 0.9 * 4);
      }
    }

    const sugarScaled = Number((raw.sugarG * sugarAdjust * portionScale).toFixed(1));
    const carbsScaled = Number(
      (Math.max(0, raw.carbsG - raw.sugarG * (1 - sugarAdjust)) * portionScale).toFixed(1)
    );
    const kcalScaled = Math.max(0, Math.round((raw.calories + calAdjust) * portionScale));

    return {
      calories: kcalScaled,
      proteinG: Number((raw.proteinG * portionScale).toFixed(1)),
      carbsG: carbsScaled,
      fatG: Number((raw.fatG * portionScale).toFixed(1)),
      fiberG: Number((raw.fiberG * portionScale).toFixed(1)),
      sugarG: sugarScaled,
      sodiumMg: Math.round(raw.sodiumMg * portionScale),
      saturatedFatG: Number((raw.saturatedFatG * portionScale).toFixed(1)),
    };
  }, [result, portionScale, sweetness]);

  const handleLogCurrentResult = () => {
    if (!result || !scaledTotals || result.items.length === 0) return;
    const baseName =
      result.items.length === 1 ? result.items[0].name : result.items.map((i) => i.name).join(' + ');
    const sweetNote =
      /teh tarik|milo|kopi susu|latte/i.test(baseName) && sweetness !== 'Biasa'
        ? ` (${sweetness})`
        : '';

    const finalItem: FoodItem = {
      id: `logged_${Date.now()}`,
      name: `${baseName}${sweetNote}`,
      servingSize:
        portionScale === 1
          ? result.items[0].servingSize
          : `${portionScale}x (${result.items[0].servingSize})`,
      ...scaledTotals,
    };

    logFoodItem(finalItem, mealType);
    setActiveTab('dashboard');
  };

  const handleSwitchAlternative = (alt: FoodItem) => {
    setPortionScale(1);
    setSweetness('Biasa');
    setResult((prev) =>
      prev
        ? {
            ...prev,
            items: [alt],
            dishSummary: `${alt.name} (${alt.calories} kcal)`,
            healthScore: Math.min(95, prev.healthScore + 10),
            healthTip: `Ditukar kepada pilihan lebih sihat: ${alt.name}.`,
          }
        : null
    );
  };

  const handleBarcodeLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setBarcodeError(null);
    setBarcodeLoading(true);
    try {
      const found = await lookupBarcodeItem(barcodeInput);
      if (!found) {
        setBarcodeError('Kod bar tidak ditemui. Cuba kod contoh di bawah atau imbas label.');
      } else {
        setResult({
          items: [found],
          dishSummary: `${found.name} (${found.calories} kcal)`,
          healthScore: 76,
          healthTip: found.calculationNote || 'Data produk OpenFoodFacts.',
          alternatives: [],
          clarification: null,
          isGeminiPowered: false,
          isWebGrounded: false,
          confidenceNote: 'OpenFoodFacts / Rujukan Pembungkusan',
          agenticSteps: [
            { stepTitle: 'Imbas Kod Bar', detail: `Kod ${barcodeInput} dipadankan.`, status: 'done' },
          ],
        });
        setShowBarcodeModal(false);
      }
    } finally {
      setBarcodeLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Hero Banner with Utility Tools */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-900 text-white shadow-md">
        <img
          src="/images/hero_nutrition.jpg"
          alt="Analisis Makanan Pintar"
          className="h-44 w-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/55 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-5">
          <h1 className="text-xl font-extrabold sm:text-2xl">Cari & Analisis Pemakanan</h1>
          <p className="mt-0.5 text-xs text-slate-200">
            Carian makanan Malaysia, pengimbas label foto AI Vision, kod bar & kalkulator resipi.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowLabelScanner(true)}
              className="flex items-center gap-1.5 rounded-xl bg-[#10B981] px-3.5 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-[#059669]"
            >
              <Camera className="h-4 w-4" />
              Imbas Label
            </button>
            <button
              type="button"
              onClick={() => setShowBarcodeModal(true)}
              className="flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-md hover:bg-white/25"
            >
              <Barcode className="h-4 w-4" />
              Kod Bar
            </button>
            <button
              type="button"
              onClick={() => setShowSizeGuide(true)}
              className="flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-md hover:bg-white/25"
            >
              <Ruler className="h-4 w-4" />
              Panduan Saiz
            </button>
          </div>
        </div>
      </div>

      {/* Mode Toggle + Search / Paste Input */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-3 grid grid-cols-2 rounded-2xl bg-slate-100 p-1 text-xs font-extrabold">
          <button
            type="button"
            onClick={() => setMode('search')}
            className={`rounded-xl py-2 transition ${
              mode === 'search' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
            }`}
          >
            Carian Makanan
          </button>
          <button
            type="button"
            onClick={() => setMode('paste')}
            className={`rounded-xl py-2 transition ${
              mode === 'paste' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
            }`}
          >
            Tampal Label / Resipi
          </button>
        </div>

        {mode === 'search' ? (
          <div className="relative">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runAnalysis(query);
              }}
              className="flex gap-2"
            >
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onFocus={() => setShowDropdown(true)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setShowDropdown(true);
                  }}
                  placeholder="cth: Nasi Lemak Ayam, Roti Canai, Teh Tarik..."
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-8 text-sm font-semibold text-slate-900 focus:border-[#10B981] focus:bg-white focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className="shrink-0 rounded-2xl bg-[#FF5E3A] px-5 py-3 text-xs font-extrabold text-white shadow-sm hover:bg-[#e85130] disabled:opacity-60"
              >
                {isLoading ? 'Menganalisis...' : 'Analisis'}
              </button>
            </form>

            {/* Instant Autocomplete Dropdown */}
            {showDropdown && query.trim().length > 0 && suggestions.length > 0 && (
              <div className="mt-2 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white shadow-lg">
                {suggestions.map((sug) => (
                  <button
                    key={sug.id}
                    type="button"
                    onClick={() => {
                      setQuery(sug.name);
                      runAnalysis(sug.name);
                    }}
                    className="flex w-full items-center justify-between px-4 py-2.5 text-left text-xs hover:bg-slate-50"
                  >
                    <div>
                      <div className="font-bold text-slate-900">{sug.name}</div>
                      <div className="text-[11px] text-slate-500">{sug.servingSize}</div>
                    </div>
                    <span className="tabular-nums font-extrabold text-[#059669]">
                      {sug.calories} kcal
                    </span>
                  </button>
                ))}
              </div>
            )}

            {/* Quick Food Pills */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {QUICK_FOOD_PILLS.map((pill) => (
                <button
                  key={pill}
                  type="button"
                  onClick={() => {
                    setQuery(pill);
                    runAnalysis(pill);
                  }}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-[#10B981] hover:bg-[#ECFDF5] hover:text-[#059669]"
                >
                  {pill}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <textarea
              rows={4}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Tampal fakta label atau taip resipi pantas:\nResipi: 400g Dada Ayam, 2 sudu Minyak Zaitun, 200g Brokoli (2 org)`}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-3 text-xs font-medium focus:border-[#10B981] focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              onClick={() => runAnalysis(query)}
              disabled={isLoading || !query.trim()}
              className="w-full rounded-2xl bg-[#10B981] py-3 text-xs font-extrabold text-white hover:bg-[#059669] disabled:opacity-50"
            >
              {isLoading ? 'Menghurai...' : 'Kira Pemakanan Teks / Resipi'}
            </button>
          </div>
        )}
      </div>

      {/* Clarification Card */}
      {result?.clarification && (
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-5">
          <h3 className="text-sm font-extrabold text-slate-900">
            {result.clarification.question}
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {result.clarification.options.map((opt) => (
              <button
                key={opt.queryValue}
                type="button"
                onClick={() => {
                  setQuery(opt.queryValue);
                  runAnalysis(opt.queryValue);
                }}
                className="rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-slate-800 shadow-xs ring-1 ring-amber-200 hover:bg-[#ECFDF5]"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Analysis Result Card */}
      {result && scaledTotals && result.items.length > 0 && (
        <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                {result.isGeminiPowered && (
                  <span className="flex items-center gap-1 text-[11px] font-extrabold text-indigo-600">
                    <Sparkles className="h-3.5 w-3.5" />
                    Gemini AI
                  </span>
                )}
                {result.isWebGrounded && (
                  <button
                    type="button"
                    onClick={() => setShowWebEvidenceModal(true)}
                    className="flex items-center gap-1 text-[11px] font-bold text-[#059669] underline"
                  >
                    <Globe className="h-3.5 w-3.5" />
                    Bukti Carian Web
                  </button>
                )}
              </div>
              <h2 className="mt-1 text-lg font-extrabold text-slate-900">{result.dishSummary}</h2>
              <p className="text-xs text-slate-500">
                {result.items[0].servingSize} · {result.confidenceNote}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-[#ECFDF5] px-3.5 py-2 text-center">
                <div className="text-[10px] font-bold text-[#059669]">Skor Kesihatan</div>
                <div className="tabular-nums text-lg font-extrabold text-[#059669]">
                  {result.healthScore}/100
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCustomDishName(result.items[0].name);
                  setCustomDishKcal(String(scaledTotals.calories));
                  setShowChangeDishModal(true);
                }}
                className="flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Tukar
              </button>
            </div>
          </div>

          {/* Synchronized Portion Scale */}
          <div className="rounded-2xl bg-slate-50 p-4">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>Saiz Hidangan / Skala Porsi</span>
              <span className="tabular-nums text-[#FF5E3A]">
                {portionScale}x · {scaledTotals.calories} kcal
              </span>
            </div>
            <input
              type="range"
              min={0.5}
              max={4}
              step={0.25}
              value={portionScale}
              onChange={(e) => setPortionScale(parseFloat(e.target.value))}
              className="mt-2 w-full accent-[#FF5E3A]"
            />
            <div className="mt-2 flex gap-2">
              {[0.5, 1, 1.5, 2].map((sc) => (
                <button
                  key={sc}
                  type="button"
                  onClick={() => setPortionScale(sc)}
                  className={`rounded-xl px-3 py-1 text-xs font-bold ${
                    portionScale === sc
                      ? 'bg-[#FF5E3A] text-white'
                      : 'bg-white text-slate-700 ring-1 ring-slate-200'
                  }`}
                >
                  {sc}x
                </button>
              ))}
            </div>
          </div>

          {/* Sweetness Switcher for Drinks */}
          {/teh tarik|milo|kopi susu|latte/i.test(result.dishSummary) && (
            <div className="rounded-2xl bg-sky-50 p-3.5">
              <div className="mb-2 text-xs font-extrabold text-sky-900">Tahap Kemanisan Minuman:</div>
              <div className="grid grid-cols-3 gap-2">
                {(['Biasa', 'Kurang Manis', 'Kosong'] as const).map((sw) => (
                  <button
                    key={sw}
                    type="button"
                    onClick={() => setSweetness(sw)}
                    className={`rounded-xl py-2 text-xs font-bold ${
                      sweetness === sw
                        ? 'bg-sky-600 text-white'
                        : 'bg-white text-sky-800 ring-1 ring-sky-200'
                    }`}
                  >
                    {sw}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Main Macro Summary Pills */}
          <div className="grid grid-cols-4 gap-2 text-center">
            <div className="rounded-2xl bg-slate-900 p-3 text-white">
              <div className="text-[10px] font-bold text-slate-400">Kalori</div>
              <div className="tabular-nums text-base font-extrabold">{scaledTotals.calories}</div>
            </div>
            <div className="rounded-2xl bg-[#FEF2F2] p-3">
              <div className="text-[10px] font-bold text-[#DC2626]">Protein</div>
              <div className="tabular-nums text-base font-extrabold text-slate-900">
                {scaledTotals.proteinG}g
              </div>
            </div>
            <div className="rounded-2xl bg-[#EFF6FF] p-3">
              <div className="text-[10px] font-bold text-[#2563EB]">Karbo</div>
              <div className="tabular-nums text-base font-extrabold text-slate-900">
                {scaledTotals.carbsG}g
              </div>
            </div>
            <div className="rounded-2xl bg-[#FFFBEB] p-3">
              <div className="text-[10px] font-bold text-[#D97706]">Lemak</div>
              <div className="tabular-nums text-base font-extrabold text-slate-900">
                {scaledTotals.fatG}g
              </div>
            </div>
          </div>

          {/* Health Tip */}
          <div className="rounded-2xl bg-[#ECFDF5] p-3.5 text-xs leading-relaxed text-[#059669]">
            <span className="font-extrabold">Tip Pemakanan: </span>
            {result.healthTip}
          </div>

          {/* Healthy Alternatives Switcher */}
          {result.alternatives.length > 0 && (
            <div>
              <div className="mb-2 text-xs font-extrabold text-slate-700">
                Tukar ke Alternatif Lebih Sihat (1-Ketuk):
              </div>
              <div className="flex flex-wrap gap-2">
                {result.alternatives.map((alt) => (
                  <button
                    key={alt.id}
                    type="button"
                    onClick={() => handleSwitchAlternative(alt)}
                    className="rounded-2xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-left text-xs font-bold text-[#059669] hover:bg-emerald-100"
                  >
                    {alt.name} · {alt.calories} kcal
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Detailed Nutrition Table */}
          <div className="overflow-hidden rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 font-extrabold text-slate-700">
                <tr>
                  <th className="px-4 py-2.5">Nutrien</th>
                  <th className="px-4 py-2.5 text-right">Nilai</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="px-4 py-2 font-semibold">Tenaga</td>
                  <td className="tabular-nums px-4 py-2 text-right font-bold">
                    {scaledTotals.calories} kcal
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2 font-semibold">Protein</td>
                  <td className="tabular-nums px-4 py-2 text-right font-bold">
                    {scaledTotals.proteinG} g
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2 font-semibold">Karbohidrat</td>
                  <td className="tabular-nums px-4 py-2 text-right font-bold">
                    {scaledTotals.carbsG} g
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2 pl-7 text-slate-500">Gula</td>
                  <td className="tabular-nums px-4 py-2 text-right">{scaledTotals.sugarG} g</td>
                </tr>
                <tr>
                  <td className="px-4 py-2 pl-7 text-slate-500">Serat Diet</td>
                  <td className="tabular-nums px-4 py-2 text-right">{scaledTotals.fiberG} g</td>
                </tr>
                <tr>
                  <td className="px-4 py-2 font-semibold">Jumlah Lemak</td>
                  <td className="tabular-nums px-4 py-2 text-right font-bold">
                    {scaledTotals.fatG} g
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2 pl-7 text-slate-500">Lemak Tepu</td>
                  <td className="tabular-nums px-4 py-2 text-right">
                    {scaledTotals.saturatedFatG} g
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2 font-semibold">Natrium</td>
                  <td className="tabular-nums px-4 py-2 text-right font-bold">
                    {scaledTotals.sodiumMg} mg
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Expandable Agentic Reasoning Steps */}
          {result.agenticSteps.length > 0 && (
            <div className="rounded-2xl border border-slate-200 p-3.5">
              <button
                type="button"
                onClick={() => setShowAgenticSteps((s) => !s)}
                className="flex w-full items-center justify-between text-xs font-extrabold text-slate-700"
              >
                <span>Langkah Pengesahan & Kiraan ({result.agenticSteps.length})</span>
                {showAgenticSteps ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>
              {showAgenticSteps && (
                <div className="mt-2.5 space-y-2 border-t border-slate-100 pt-2.5 text-xs">
                  {result.agenticSteps.map((st, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                      <div>
                        <div className="font-bold text-slate-900">{st.stepTitle}</div>
                        <div className="text-slate-600">{st.detail}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Meal Selector + Log Button */}
          <div className="space-y-3 border-t border-slate-100 pt-4">
            <MealTypeSelector selected={mealType} onSelect={setMealType} />
            <button
              type="button"
              onClick={handleLogCurrentResult}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#10B981] py-3.5 text-sm font-extrabold text-white shadow-md hover:bg-[#059669]"
            >
              <Utensils className="h-4 w-4" />
              Catat ke {mealType} ({scaledTotals.calories} kcal)
            </button>
          </div>
        </div>
      )}

      {/* Label Scanner Modal */}
      {showLabelScanner && (
        <LabelScannerModal
          onClose={() => setShowLabelScanner(false)}
          onLogFood={(item, mType) => {
            logFoodItem(item, mType);
            setActiveTab('dashboard');
          }}
        />
      )}

      {/* Barcode Lookup Modal */}
      {showBarcodeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <form
            onSubmit={handleBarcodeLookup}
            className="w-full max-w-md space-y-4 rounded-3xl bg-white p-6 text-slate-900 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Barcode className="h-5 w-5 text-[#10B981]" />
                <h3 className="text-base font-extrabold">Carian Kod Bar OpenFoodFacts</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowBarcodeModal(false)}
                className="rounded-full p-1 text-slate-400"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <input
              type="text"
              value={barcodeInput}
              onChange={(e) => setBarcodeInput(e.target.value)}
              placeholder="Masukkan nombor kod bar (EAN-13)..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 font-mono text-sm font-bold"
            />
            <div className="flex flex-wrap gap-1.5 text-[11px]">
              {[
                { code: '9556001123456', label: 'Milo UHT' },
                { code: '9556123456789', label: 'Quaker Oats' },
                { code: '8888001001234', label: '100PLUS' },
              ].map((ex) => (
                <button
                  key={ex.code}
                  type="button"
                  onClick={() => setBarcodeInput(ex.code)}
                  className="rounded-lg bg-slate-100 px-2.5 py-1 font-bold text-slate-700 hover:bg-slate-200"
                >
                  {ex.label} ({ex.code})
                </button>
              ))}
            </div>
            {barcodeError && <p className="text-xs font-semibold text-rose-600">{barcodeError}</p>}
            <button
              type="submit"
              disabled={barcodeLoading}
              className="w-full rounded-2xl bg-[#10B981] py-3 text-xs font-extrabold text-white"
            >
              {barcodeLoading ? 'Mencari Produk...' : 'Cari Maklumat Produk'}
            </button>
          </form>
        </div>
      )}

      {/* Portion Size Guide Modal */}
      {showSizeGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md space-y-3 rounded-3xl bg-white p-6 text-slate-900 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">Panduan Saiz Tangan (#SukuSukuSeparuh)</h3>
              <button
                type="button"
                onClick={() => setShowSizeGuide(false)}
                className="rounded-full p-1 text-slate-400"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-2 text-xs text-slate-700">
              <div className="rounded-2xl bg-slate-50 p-3">
                <div className="font-extrabold text-slate-900">1 Genggam Penumbuk (~150–180g)</div>
                <p>Bersamaan 1 senduk penuh nasi putih (~230 kcal) atau 1 buah sederhana.</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-3">
                <div className="font-extrabold text-slate-900">1 Tapak Tangan (~120–150g)</div>
                <p>Anggaran ketebalan dada ayam panggang atau fillet ikan (~30g protein).</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-3">
                <div className="font-extrabold text-slate-900">1 Ibu Jari (~1 sudu besar / 15ml)</div>
                <p>Anggaran minyak masak, mentega kacang, atau kuah pekat (~120 kcal).</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Web Evidence Modal */}
      {showWebEvidenceModal && result && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md space-y-3 rounded-3xl bg-white p-6 text-slate-900 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">Bukti & Nota Pengiraan</h3>
              <button
                type="button"
                onClick={() => setShowWebEvidenceModal(false)}
                className="rounded-full p-1 text-slate-400"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs leading-relaxed text-slate-700">
              {result.webSearchSummary || result.confidenceNote}
            </p>
          </div>
        </div>
      )}

      {/* Change Dish Override Modal */}
      {showChangeDishModal && result && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-sm space-y-3 rounded-3xl bg-white p-6 text-slate-900 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">Laraskan Nama & Kalori</h3>
              <button
                type="button"
                onClick={() => setShowChangeDishModal(false)}
                className="rounded-full p-1 text-slate-400"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Nama Hidangan</label>
              <input
                type="text"
                value={customDishName}
                onChange={(e) => setCustomDishName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Kalori Tersuai (kcal)</label>
              <input
                type="number"
                value={customDishKcal}
                onChange={(e) => setCustomDishKcal(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                const newCal = Math.max(0, parseInt(customDishKcal, 10) || 0);
                setResult((prev) =>
                  prev
                    ? {
                        ...prev,
                        dishSummary: customDishName || prev.dishSummary,
                        items: [
                          {
                            ...prev.items[0],
                            name: customDishName || prev.items[0].name,
                            calories: newCal,
                          },
                        ],
                      }
                    : null
                );
                setPortionScale(1);
                setShowChangeDishModal(false);
              }}
              className="w-full rounded-2xl bg-[#10B981] py-2.5 text-xs font-extrabold text-white"
            >
              Kemaskini Hidangan
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
