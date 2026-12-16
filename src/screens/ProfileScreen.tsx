import React, { useMemo, useState } from 'react';
import { Calculator, Check, Save, ShieldCheck, Sliders, UserCog } from 'lucide-react';
import { OnboardingModal } from '../components/OnboardingModal';
import { useNutriSync } from '../store/useNutriSyncStore';
import { UserProfile } from '../types';
import { computeKetoTargets } from '../utils/ketoTargetsCalculator';
import {
  calculateBmr,
  calculateHarrisBenedictBmr,
  calculateTargets,
  calculateTargetWater,
  calculateTdee,
} from '../utils/profileCalculator';

export const ProfileScreen: React.FC = () => {
  const { profile, fastingSnapshot, updateMacroGoals, updateProfile, completeOnboarding } =
    useNutriSync();

  const [showOnboarding, setShowOnboarding] = useState(false);

  // Macro editor state
  const [calorieInput, setCalorieInput] = useState(String(profile.targetCalories));
  const [proteinInput, setProteinInput] = useState(String(profile.targetProteinG));
  const [carbsInput, setCarbsInput] = useState(String(profile.targetCarbsG));
  const [fatInput, setFatInput] = useState(String(profile.targetFatG));
  const [goalError, setGoalError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // TDEE Interactive Calculator state
  const [calcAge, setCalcAge] = useState(String(profile.age));
  const [calcWeight, setCalcWeight] = useState(String(profile.weightKg));
  const [calcHeight, setCalcHeight] = useState(String(profile.heightCm));
  const [calcGender, setCalcGender] = useState<'Lelaki' | 'Perempuan'>(profile.gender);
  const [calcActivity, setCalcActivity] = useState<UserProfile['activityLevel']>(
    profile.activityLevel
  );
  const [calcGoal, setCalcGoal] = useState<UserProfile['goal']>(profile.goal);
  const [formula, setFormula] = useState<'mifflin' | 'harris'>('mifflin');

  const waterInfo = useMemo(
    () =>
      calculateTargetWater(
        profile.weightKg,
        profile.age,
        profile.gender,
        profile.activityLevel
      ),
    [profile.weightKg, profile.age, profile.gender, profile.activityLevel]
  );

  const parsedP = parseInt(proteinInput, 10) || 0;
  const parsedC = parseInt(carbsInput, 10) || 0;
  const parsedF = parseInt(fatInput, 10) || 0;
  const parsedCal = parseInt(calorieInput, 10) || 0;
  const calculatedMacroCal = parsedP * 4 + parsedC * 4 + parsedF * 9;

  const tdeePreview = useMemo(() => {
    const w = Math.max(30, parseFloat(calcWeight) || profile.weightKg);
    const h = Math.max(110, parseFloat(calcHeight) || profile.heightCm);
    const a = Math.max(12, parseInt(calcAge, 10) || profile.age);
    const bmr =
      formula === 'mifflin'
        ? calculateBmr(w, h, a, calcGender)
        : calculateHarrisBenedictBmr(w, h, a, calcGender);
    const tdee = calculateTdee(bmr, calcActivity);
    const targets = calculateTargets(tdee, calcGoal, calcGender, w);
    return { w, h, a, bmr, tdee, targets };
  }, [calcWeight, calcHeight, calcAge, calcGender, calcActivity, calcGoal, formula, profile]);

  const applyPreset = (type: 'balanced' | 'high_protein' | 'low_carb' | 'tdee' | 'keto') => {
    setSaveSuccess(false);
    const cal = parseInt(calorieInput, 10) || profile.targetCalories;
    if (type === 'balanced') {
      setProteinInput(String(Math.round((cal * 0.25) / 4)));
      setCarbsInput(String(Math.round((cal * 0.5) / 4)));
      setFatInput(String(Math.round((cal * 0.25) / 9)));
    } else if (type === 'high_protein') {
      setProteinInput(String(Math.round((cal * 0.4) / 4)));
      setCarbsInput(String(Math.round((cal * 0.35) / 4)));
      setFatInput(String(Math.round((cal * 0.25) / 9)));
    } else if (type === 'low_carb') {
      setProteinInput(String(Math.round((cal * 0.35) / 4)));
      setCarbsInput(String(Math.round((cal * 0.2) / 4)));
      setFatInput(String(Math.round((cal * 0.45) / 9)));
    } else if (type === 'tdee') {
      const t = calculateTargets(profile.tdee, profile.goal, profile.gender, profile.weightKg);
      setCalorieInput(String(t.calories));
      setProteinInput(String(t.proteinG));
      setCarbsInput(String(t.carbsG));
      setFatInput(String(t.fatG));
    } else if (type === 'keto') {
      const keto = computeKetoTargets(
        cal,
        profile.weightKg,
        fastingSnapshot.settings.netCarbLimitG
      );
      setCalorieInput(String(keto.calories));
      setProteinInput(String(keto.proteinG));
      setCarbsInput(String(keto.netCarbsG));
      setFatInput(String(keto.fatG));
      setGoalError(keto.warning);
    }
  };

  const handleSaveMacroGoals = (e: React.FormEvent) => {
    e.preventDefault();
    const cal = parseInt(calorieInput, 10);
    const p = parseInt(proteinInput, 10);
    const c = parseInt(carbsInput, 10);
    const f = parseInt(fatInput, 10);
    if (
      !Number.isFinite(cal) ||
      cal < 800 ||
      cal > 8000 ||
      !Number.isFinite(p) ||
      p < 0 ||
      !Number.isFinite(c) ||
      c < 0 ||
      !Number.isFinite(f) ||
      f < 0
    ) {
      setGoalError('Sila masukkan nilai nombor sah (Kalori antara 800–8000 kcal, makro >= 0g).');
      return;
    }
    setGoalError(null);
    updateMacroGoals(cal, p, c, f);
    setSaveSuccess(true);
  };

  return (
    <div className="space-y-4">
      {/* Identity Card */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#10B981] to-[#059669] text-2xl font-extrabold text-white shadow-sm">
            {profile.name.slice(0, 1).toUpperCase()}
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-slate-900">{profile.name}</h1>
            <p className="text-xs text-slate-500">
              {profile.age} tahun · {profile.gender} · {profile.heightCm} cm · {profile.weightKg} kg
            </p>
            <p className="mt-0.5 text-xs font-bold text-[#059669]">
              Matlamat: {profile.goal} · Aktiviti: {profile.activityLevel}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowOnboarding(true)}
          className="flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-extrabold text-slate-700 hover:bg-slate-100"
        >
          <UserCog className="h-4 w-4 text-[#10B981]" />
          Kemaskini Profil Pantas
        </button>
      </div>

      {/* Macro & Calorie Goals Editor */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-2">
          <Sliders className="h-5 w-5 text-[#10B981]" />
          <h2 className="text-base font-extrabold text-slate-900">
            Sasaran Kalori & Makronutrien Harian
          </h2>
        </div>

        {/* Dynamic Water Target Banner */}
        <div className="mt-3 rounded-2xl bg-sky-50 p-3.5 text-xs text-sky-900">
          <div className="flex items-center justify-between font-extrabold">
            <span>Sasaran Air Harian (Ikut Profil)</span>
            <span className="tabular-nums text-sky-700">
              {waterInfo.ml} ml ({waterInfo.glasses} gelas)
            </span>
          </div>
          <p className="mt-0.5 text-[11px] text-sky-800/80">
            Ditala untuk {profile.weightKg} kg · {profile.age} thn · {profile.gender} ·{' '}
            {profile.activityLevel} ({waterInfo.liters} L/hari)
          </p>
        </div>

        {/* Macro Ratio Presets */}
        <div className="mt-4">
          <div className="mb-2 text-[11px] font-bold text-slate-500">
            Pratetap Nisbah Makronutrien:
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => applyPreset('balanced')}
              className="shrink-0 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100"
            >
              Seimbang (50C / 25P / 25L)
            </button>
            <button
              type="button"
              onClick={() => applyPreset('high_protein')}
              className="shrink-0 whitespace-nowrap rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
            >
              Tinggi Protein (35C / 40P / 25L)
            </button>
            <button
              type="button"
              onClick={() => applyPreset('low_carb')}
              className="shrink-0 whitespace-nowrap rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700 hover:bg-amber-100"
            >
              Rendah Karbo (20C / 35P / 45L)
            </button>
            <button
              type="button"
              onClick={() => applyPreset('tdee')}
              className="shrink-0 whitespace-nowrap rounded-xl border border-emerald-200 bg-[#ECFDF5] px-3 py-2 text-xs font-bold text-[#059669] hover:bg-emerald-100"
            >
              Formula TDEE Automatik
            </button>
            <button
              type="button"
              onClick={() => applyPreset('keto')}
              className="shrink-0 whitespace-nowrap rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-bold text-[#059669] hover:bg-emerald-100"
            >
              Keto IF (NC {Math.round(fastingSnapshot.settings.netCarbLimitG)}g)
            </button>
          </div>
        </div>

        <form onSubmit={handleSaveMacroGoals} className="mt-4 space-y-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Sasaran Kalori Harian (kcal)
            </label>
            <input
              type="number"
              value={calorieInput}
              onChange={(e) => setCalorieInput(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-extrabold focus:border-[#10B981] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#DC2626]">Protein (g)</label>
              <input
                type="number"
                value={proteinInput}
                onChange={(e) => setProteinInput(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#2563EB]">Karbo (g)</label>
              <input
                type="number"
                value={carbsInput}
                onChange={(e) => setCarbsInput(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#D97706]">Lemak (g)</label>
              <input
                type="number"
                value={fatInput}
                onChange={(e) => setFatInput(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold"
              />
            </div>
          </div>

          {/* Live Atwater Macro Equivalence */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-xs">
            <div className="flex items-center justify-between font-bold">
              <span className="text-slate-600">Hasil Kalori daripada Makro:</span>
              <span
                className={`tabular-nums font-extrabold ${
                  Math.abs(calculatedMacroCal - parsedCal) <= 50
                    ? 'text-[#059669]'
                    : 'text-rose-600'
                }`}
              >
                {calculatedMacroCal} kcal
              </span>
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500">
              Formula: (P: {parsedP}g × 4) + (K: {parsedC}g × 4) + (L: {parsedF}g × 9) kcal
            </div>
          </div>

          {goalError && <p className="text-xs font-semibold text-rose-600">{goalError}</p>}
          {saveSuccess && (
            <p className="flex items-center gap-1 text-xs font-bold text-[#059669]">
              <Check className="h-4 w-4" />
              Sasaran harian berjaya dikemas kini!
            </p>
          )}

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#10B981] py-3.5 text-sm font-extrabold text-white shadow-sm hover:bg-[#059669]"
          >
            <Save className="h-4 w-4" />
            Simpan Sasaran Harian
          </button>
        </form>
      </div>

      {/* Interactive Scientific BMR & TDEE Calculator */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-[#10B981]" />
            <h2 className="text-base font-extrabold text-slate-900">
              Kalkulator Saintifik BMR & TDEE
            </h2>
          </div>
          <div className="flex rounded-xl bg-slate-100 p-1 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setFormula('mifflin')}
              className={`rounded-lg px-2.5 py-1 ${
                formula === 'mifflin' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
              }`}
            >
              Mifflin-St Jeor
            </button>
            <button
              type="button"
              onClick={() => setFormula('harris')}
              className={`rounded-lg px-2.5 py-1 ${
                formula === 'harris' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
              }`}
            >
              Harris-Benedict
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Umur</label>
            <input
              type="number"
              value={calcAge}
              onChange={(e) => setCalcAge(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Berat (kg)</label>
            <input
              type="number"
              step="0.1"
              value={calcWeight}
              onChange={(e) => setCalcWeight(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Tinggi (cm)</label>
            <input
              type="number"
              value={calcHeight}
              onChange={(e) => setCalcHeight(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Jantina</label>
            <select
              value={calcGender}
              onChange={(e) => setCalcGender(e.target.value as 'Lelaki' | 'Perempuan')}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold"
            >
              <option value="Lelaki">Lelaki</option>
              <option value="Perempuan">Perempuan</option>
            </select>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Tahap Aktiviti</label>
            <select
              value={calcActivity}
              onChange={(e) => setCalcActivity(e.target.value as UserProfile['activityLevel'])}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold"
            >
              {(['Sedentari', 'Ringan', 'Sederhana', 'Aktif', 'Sangat Aktif'] as const).map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Matlamat</label>
            <select
              value={calcGoal}
              onChange={(e) => setCalcGoal(e.target.value as UserProfile['goal'])}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold"
            >
              {(['Turun Berat', 'Kekal Sihat', 'Naik Otot'] as const).map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-[#ECFDF5] p-3.5 text-center">
          <div>
            <div className="text-[11px] font-bold text-slate-600">BMR Rehat</div>
            <div className="tabular-nums text-base font-extrabold text-slate-900">
              {tdeePreview.bmr} kcal
            </div>
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-600">TDEE Harian</div>
            <div className="tabular-nums text-base font-extrabold text-slate-900">
              {tdeePreview.tdee} kcal
            </div>
          </div>
          <div>
            <div className="text-[11px] font-bold text-[#059669]">Cadangan</div>
            <div className="tabular-nums text-base font-extrabold text-[#059669]">
              {tdeePreview.targets.calories} kcal
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            updateProfile({
              age: tdeePreview.a,
              weightKg: tdeePreview.w,
              heightCm: tdeePreview.h,
              gender: calcGender,
              activityLevel: calcActivity,
              goal: calcGoal,
              bmr: tdeePreview.bmr,
              tdee: tdeePreview.tdee,
              targetCalories: tdeePreview.targets.calories,
              targetProteinG: tdeePreview.targets.proteinG,
              targetCarbsG: tdeePreview.targets.carbsG,
              targetFatG: tdeePreview.targets.fatG,
            });
            setCalorieInput(String(tdeePreview.targets.calories));
            setProteinInput(String(tdeePreview.targets.proteinG));
            setCarbsInput(String(tdeePreview.targets.carbsG));
            setFatInput(String(tdeePreview.targets.fatG));
          }}
          className="mt-3 w-full rounded-2xl bg-slate-900 py-3 text-xs font-extrabold text-white hover:bg-slate-800"
        >
          Guna Kiraan Ini Pada Profil & Sasaran
        </button>
      </div>

      {/* Offline Data Guarantee Card */}
      <div className="flex items-start gap-3 rounded-3xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
        <ShieldCheck className="h-5 w-5 shrink-0 text-[#10B981]" />
        <div>
          <div className="font-extrabold text-slate-900">Privasi & Storan Tempatan</div>
          <p className="mt-0.5">
            Semua diari makanan, log berat, tetapan puasa, dan produk label tersimpan selamat dalam
            pelayar anda. Analisis AI Gemini diproses terus melalui pelayan selamat tanpa pendedahan kunci API.
          </p>
        </div>
      </div>

      {showOnboarding && (
        <OnboardingModal
          initialProfile={profile}
          onComplete={completeOnboarding}
          onClose={() => setShowOnboarding(false)}
        />
      )}
    </div>
  );
};
