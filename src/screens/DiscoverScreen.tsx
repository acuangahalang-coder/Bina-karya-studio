import React, { useMemo, useState } from 'react';
import { BookOpen, Clock, Plus, Search, Utensils, X } from 'lucide-react';
import { HEALTHY_RECIPES, NUTRITION_ARTICLES } from '../data/discoverData';
import { ALL_COMBINED_RECIPES } from '../data/ketoRecipePack';
import { useNutriSync } from '../store/useNutriSyncStore';
import {
  ChickenCutOption,
  CoconutMilkOption,
  FryingOilOption,
  MealType,
  NutritionArticle,
  RecipeItem,
  RecipeVariantChoice,
} from '../types';
import {
  CHICKEN_CUT_LABELS,
  COCONUT_MILK_LABELS,
  computeRecipeNutrition,
  FRYING_OIL_LABELS,
  recipeToFoodItem,
  scaleMacro,
} from '../utils/recipeNutritionCalculator';
import { MealTypeSelector } from '../components/MealTypeSelector';

const FILTERS = ['Semua', 'Keto', 'Bebas Puasa', 'Tinggi Protein', 'Rendah Karbo', 'Sarapan'];

export const DiscoverScreen: React.FC = () => {
  const { logFoodItem } = useNutriSync();
  const [activeSubTab, setActiveSubTab] = useState<'recipes' | 'articles'>('recipes');
  const [search, setSearch] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('Semua');

  const [selectedRecipe, setSelectedRecipe] = useState<RecipeItem | null>(null);
  const [portionScale, setPortionScale] = useState<number>(1);
  const [customServings, setCustomServings] = useState<number>(1);
  const [variants, setVariants] = useState<RecipeVariantChoice>({
    chickenCut: 'BREAST',
    coconutMilk: 'REGULAR',
    fryingOil: 'MINIMAL',
  });
  const [mealTypeToLog, setMealTypeToLog] = useState<MealType>('Makan Tengah Hari');
  const [quickLogRecipe, setQuickLogRecipe] = useState<RecipeItem | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<NutritionArticle | null>(null);

  const allRecipes = useMemo(() => ALL_COMBINED_RECIPES(HEALTHY_RECIPES), []);

  const filteredRecipes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allRecipes.filter((r) => {
      const matchesSearch =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q);
      if (!matchesSearch) return false;
      if (selectedFilter === 'Semua') return true;
      if (selectedFilter === 'Keto') return r.isKeto;
      if (selectedFilter === 'Bebas Puasa') return !r.breaksFast;
      return r.category === selectedFilter;
    });
  }, [allRecipes, search, selectedFilter]);

  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return NUTRITION_ARTICLES.filter(
      (a) =>
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q)
    );
  }, [search]);

  const recipeCalc = useMemo(() => {
    if (!selectedRecipe) return null;
    const base = computeRecipeNutrition(selectedRecipe, variants, customServings);
    return {
      ...base,
      scaled: scaleMacro(base.perServing, portionScale),
    };
  }, [selectedRecipe, variants, customServings, portionScale]);

  const openRecipeDetail = (recipe: RecipeItem) => {
    setSelectedRecipe(recipe);
    setPortionScale(1);
    setCustomServings(recipe.servings || 1);
    setVariants({ chickenCut: 'BREAST', coconutMilk: 'REGULAR', fryingOil: 'MINIMAL' });
  };

  return (
    <div className="space-y-4">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-900 text-white shadow-md">
        <img
          src="/images/img_healthy_platter.jpg"
          alt="Resipi & Panduan Sihat"
          className="h-40 w-full object-cover opacity-65 sm:h-48"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
        <div className="absolute bottom-4 left-5 right-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
            Koleksi Resipi Malaysia & Keto
          </div>
          <h1 className="mt-0.5 text-xl font-extrabold sm:text-2xl">
            Teroka Hidangan & Ilmu Pemakanan
          </h1>
          <p className="mt-1 text-xs text-slate-200">
            Pengiraan kalori dinamik mengikut bahan, potongan ayam, santan & skala porsi.
          </p>
        </div>
      </div>

      {/* Sub-Tabs & Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid grid-cols-2 rounded-2xl bg-slate-200/70 p-1">
          <button
            type="button"
            onClick={() => setActiveSubTab('recipes')}
            className={`flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
              activeSubTab === 'recipes'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600'
            }`}
          >
            <Utensils className="h-3.5 w-3.5" />
            Resipi Sihat ({filteredRecipes.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('articles')}
            className={`flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
              activeSubTab === 'articles'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Artikel & Tips ({filteredArticles.length})
          </button>
        </div>

        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari resipi atau topik..."
            className="w-full rounded-2xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs font-semibold focus:border-[#10B981] focus:outline-none"
          />
        </div>
      </div>

      {activeSubTab === 'recipes' ? (
        <>
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setSelectedFilter(f)}
                className={`shrink-0 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  selectedFilter === f
                    ? 'bg-[#10B981] text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {filteredRecipes.map((recipe) => (
              <div
                key={recipe.id}
                onClick={() => openRecipeDetail(recipe)}
                className="flex cursor-pointer flex-col justify-between rounded-3xl border border-slate-200 bg-white p-4 transition hover:border-[#10B981] hover:shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#ECFDF5] text-2xl">
                        {recipe.emoji}
                      </div>
                      <div>
                        <h3 className="text-sm font-extrabold text-slate-900">{recipe.title}</h3>
                        <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500">
                          <Clock className="h-3 w-3" />
                          <span>{recipe.prepTime}</span>
                          <span>·</span>
                          <span>{recipe.category}</span>
                          {recipe.isKeto && <span className="font-bold text-[#059669]">· Keto</span>}
                          {!recipe.breaksFast && (
                            <span className="font-bold text-sky-600">· Bebas Puasa</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="tabular-nums text-sm font-extrabold text-[#EF4444]">
                        {recipe.calories} kcal
                      </div>
                      <div className="text-[10px] text-slate-400">per hidangan</div>
                    </div>
                  </div>
                  <p className="mt-2.5 line-clamp-2 text-xs text-slate-600">{recipe.description}</p>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                  <div className="flex gap-2 text-[11px] font-bold">
                    <span className="rounded-lg bg-[#FEF2F2] px-2 py-1 text-[#DC2626]">
                      P {Math.round(recipe.proteinG)}g
                    </span>
                    <span className="rounded-lg bg-[#EFF6FF] px-2 py-1 text-[#2563EB]">
                      {recipe.fiberG > 0
                        ? `NC ${Math.max(0, Math.round(recipe.carbsG - recipe.fiberG))}g`
                        : `K ${Math.round(recipe.carbsG)}g`}
                    </span>
                    <span className="rounded-lg bg-[#FFFBEB] px-2 py-1 text-[#D97706]">
                      L {Math.round(recipe.fatG)}g
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setQuickLogRecipe(recipe);
                    }}
                    className="flex items-center gap-1 rounded-xl bg-[#10B981] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#059669]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredArticles.map((art) => (
            <button
              key={art.id}
              type="button"
              onClick={() => setSelectedArticle(art)}
              className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 text-left transition hover:border-[#10B981]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-2xl">{art.iconEmoji}</span>
                  <span className="text-[11px] font-bold text-[#059669]">
                    {art.category} · {art.readTime}
                  </span>
                </div>
                <h3 className="mt-2 text-sm font-extrabold text-slate-900">{art.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{art.summary}</p>
              </div>
              <span className="mt-3 text-xs font-extrabold text-[#10B981]">Baca Artikel →</span>
            </button>
          ))}
        </div>
      )}

      {/* Recipe Detail Modal with Bottom-Up Nutrition Calculator */}
      {selectedRecipe && recipeCalc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 text-slate-900 shadow-2xl">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="text-3xl">{selectedRecipe.emoji}</span>
                <div>
                  <h3 className="text-base font-extrabold">{selectedRecipe.title}</h3>
                  <p className="text-xs text-slate-500">
                    {selectedRecipe.prepTime} · {selectedRecipe.category}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRecipe(null)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Live Computed Summary */}
            <div className="mt-4 rounded-2xl bg-[#ECFDF5] p-4">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-bold text-[#059669]">
                  Pemakanan ({portionScale}x hidangan)
                </span>
                <span className="tabular-nums text-xl font-extrabold text-[#059669]">
                  {recipeCalc.scaled.calories} kcal
                </span>
              </div>
              <div className="mt-1.5 text-xs font-semibold text-slate-700">
                P {recipeCalc.scaled.proteinG}g · K {recipeCalc.scaled.carbsG}g (Serat{' '}
                {recipeCalc.scaled.fiberG}g) · L {recipeCalc.scaled.fatG}g · Natrium{' '}
                {recipeCalc.scaled.sodiumMg}mg
              </div>
            </div>

            {/* Portion & Batch Controls */}
            <div className="mt-4 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-700">Saiz Porsi:</span>
                <div className="flex gap-1.5">
                  {[0.5, 1, 1.5, 2].map((sc) => (
                    <button
                      key={sc}
                      type="button"
                      onClick={() => setPortionScale(sc)}
                      className={`rounded-xl px-2.5 py-1 font-bold ${
                        portionScale === sc
                          ? 'bg-[#10B981] text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {sc}x
                    </button>
                  ))}
                </div>
              </div>

              {recipeCalc.hasChickenVariant && (
                <div>
                  <span className="mb-1 block font-bold text-slate-700">Potongan Ayam:</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['BREAST', 'THIGH', 'SKIN_ON'] as ChickenCutOption[]).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setVariants((v) => ({ ...v, chickenCut: opt }))}
                        className={`rounded-xl py-1.5 font-bold ${
                          variants.chickenCut === opt
                            ? 'bg-[#10B981] text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {CHICKEN_CUT_LABELS[opt]}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {recipeCalc.hasCoconutMilkVariant && (
                <div>
                  <span className="mb-1 block font-bold text-slate-700">Jenis Santan:</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['LIGHT', 'REGULAR', 'CREAM'] as CoconutMilkOption[]).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setVariants((v) => ({ ...v, coconutMilk: opt }))}
                        className={`rounded-xl py-1.5 font-bold ${
                          variants.coconutMilk === opt
                            ? 'bg-[#10B981] text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {COCONUT_MILK_LABELS[opt]}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {recipeCalc.hasFryingOilVariant && (
                <div>
                  <span className="mb-1 block font-bold text-slate-700">Penggunaan Minyak:</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['MINIMAL', 'MODERATE', 'DEEP_FRY'] as FryingOilOption[]).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setVariants((v) => ({ ...v, fryingOil: opt }))}
                        className={`rounded-xl py-1.5 font-bold ${
                          variants.fryingOil === opt
                            ? 'bg-[#10B981] text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {FRYING_OIL_LABELS[opt]}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Ingredients & Steps */}
            <div className="mt-4 space-y-3 text-xs">
              <div>
                <h4 className="font-extrabold text-slate-900">Bahan-bahan:</h4>
                <ul className="mt-1 space-y-1 text-slate-600">
                  {selectedRecipe.ingredients.map((ing, i) => (
                    <li key={i}>• {ing}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-extrabold text-slate-900">Cara Penyediaan:</h4>
                <ol className="mt-1 space-y-1 text-slate-600">
                  {selectedRecipe.steps.map((step, i) => (
                    <li key={i}>
                      {i + 1}. {step}
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
              <MealTypeSelector selected={mealTypeToLog} onSelect={setMealTypeToLog} />
              <button
                type="button"
                onClick={() => {
                  const food = recipeToFoodItem(
                    selectedRecipe,
                    recipeCalc.scaled,
                    `${portionScale}x hidangan`
                  );
                  logFoodItem(food, mealTypeToLog);
                  setSelectedRecipe(null);
                }}
                className="w-full rounded-2xl bg-[#10B981] py-3 text-sm font-extrabold text-white hover:bg-[#059669]"
              >
                Catat ke {mealTypeToLog} ({recipeCalc.scaled.calories} kcal)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Log Modal */}
      {quickLogRecipe && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-sm space-y-4 rounded-3xl bg-white p-6 text-slate-900 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">Catat {quickLogRecipe.title}</h3>
              <button
                type="button"
                onClick={() => setQuickLogRecipe(null)}
                className="rounded-full p-1 text-slate-400"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <MealTypeSelector selected={mealTypeToLog} onSelect={setMealTypeToLog} />
            <button
              type="button"
              onClick={() => {
                logFoodItem(
                  {
                    id: `quick_${quickLogRecipe.id}_${Date.now()}`,
                    name: quickLogRecipe.title,
                    servingSize: '1 hidangan',
                    calories: quickLogRecipe.calories,
                    proteinG: quickLogRecipe.proteinG,
                    carbsG: quickLogRecipe.carbsG,
                    fatG: quickLogRecipe.fatG,
                    fiberG: quickLogRecipe.fiberG,
                    sugarG: quickLogRecipe.sugarG,
                    sodiumMg: quickLogRecipe.sodiumMg,
                    saturatedFatG: quickLogRecipe.saturatedFatG,
                  },
                  mealTypeToLog
                );
                setQuickLogRecipe(null);
              }}
              className="w-full rounded-2xl bg-[#10B981] py-3 text-sm font-extrabold text-white"
            >
              Simpan ({quickLogRecipe.calories} kcal)
            </button>
          </div>
        </div>
      )}

      {/* Article Modal */}
      {selectedArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 text-slate-900 shadow-2xl">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{selectedArticle.iconEmoji}</span>
                <h3 className="text-base font-extrabold">{selectedArticle.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                className="rounded-full p-1 text-slate-400"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-xs font-bold text-[#059669]">
              {selectedArticle.category} · {selectedArticle.readTime} bacaan
            </p>
            <div className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {selectedArticle.content}
            </div>
            <button
              type="button"
              onClick={() => setSelectedArticle(null)}
              className="mt-5 w-full rounded-2xl bg-[#10B981] py-3 text-xs font-extrabold text-white"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
