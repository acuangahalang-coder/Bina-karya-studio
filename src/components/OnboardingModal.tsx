import React, { useMemo, useState } from 'react';
import { Check, Sparkles, X } from 'lucide-react';
import { UserProfile } from '../types';
import { calculateBmr, calculateTargets, calculateTdee } from '../utils/profileCalculator';

interface OnboardingModalProps {
  initialProfile: UserProfile;
  onComplete: (profile: UserProfile) => void;
  onClose: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  initialProfile,
  onComplete,
  onClose,
}) => {
  const [name, setName] = useState(initialProfile.name || 'Alex');
  const [age, setAge] = useState(String(initialProfile.age || 28));
  const [gender, setGender] = useState<'Lelaki' | 'Perempuan'>(initialProfile.gender);
  const [heightCm, setHeightCm] = useState(String(initialProfile.heightCm || 172));
  const [weightKg, setWeightKg] = useState(String(initialProfile.weightKg || 70));
  const [activityLevel, setActivityLevel] = useState<UserProfile['activityLevel']>(
    initialProfile.activityLevel
  );
  const [goal, setGoal] = useState<UserProfile['goal']>(initialProfile.goal);

  const preview = useMemo(() => {
    const w = Math.max(30, parseFloat(weightKg) || 70);
    const h = Math.max(110, parseFloat(heightCm) || 170);
    const a = Math.max(12, parseInt(age, 10) || 28);
    const bmr = calculateBmr(w, h, a, gender);
    const tdee = calculateTdee(bmr, activityLevel);
    const targets = calculateTargets(tdee, goal, gender, w);
    return { w, h, a, bmr, tdee, targets };
  }, [weightKg, heightCm, age, gender, activityLevel, goal]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete({
      ...initialProfile,
      name: name.trim() || 'Pengguna',
      age: preview.a,
      gender,
      heightCm: preview.h,
      weightKg: preview.w,
      activityLevel,
      goal,
      bmr: preview.bmr,
      tdee: preview.tdee,
      targetCalories: preview.targets.calories,
      targetProteinG: preview.targets.proteinG,
      targetCarbsG: preview.targets.carbsG,
      targetFatG: preview.targets.fatG,
      isOnboarded: true,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 text-slate-900 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#10B981]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Pelan Peribadi NutriSync</h2>
              <p className="text-xs text-slate-500">Pengiraan saintifik Mifflin-St Jeor & TDEE</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Nama Panggilan</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-900 focus:border-[#10B981] focus:outline-none"
                placeholder="Alex"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Jantina</label>
              <div className="grid grid-cols-2 gap-2">
                {(['Lelaki', 'Perempuan'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`rounded-xl border py-2.5 text-xs font-bold transition ${
                      gender === g
                        ? 'border-[#10B981] bg-[#ECFDF5] text-[#059669]'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Umur</label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Tinggi (cm)</label>
              <input
                type="number"
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Berat (kg)</label>
              <input
                type="number"
                step="0.1"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">Tahap Aktiviti</label>
            <div className="flex flex-wrap gap-1.5">
              {(['Sedentari', 'Ringan', 'Sederhana', 'Aktif', 'Sangat Aktif'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setActivityLevel(lvl)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                    activityLevel === lvl
                      ? 'border-[#10B981] bg-[#ECFDF5] text-[#059669]'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">Matlamat Utama</label>
            <div className="grid grid-cols-3 gap-2">
              {(['Turun Berat', 'Kekal Sihat', 'Naik Otot'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGoal(g)}
                  className={`rounded-xl border py-2.5 text-xs font-bold transition ${
                    goal === g
                      ? 'border-[#10B981] bg-[#ECFDF5] text-[#059669]'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#ECFDF5] p-4">
            <div className="flex items-center justify-between text-xs font-bold text-[#059669]">
              <span>Cadangan Sasaran Harian</span>
              <span className="tabular-nums text-base font-extrabold">
                {preview.targets.calories} kcal
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              BMR: {preview.bmr} kcal · TDEE: {preview.tdee} kcal · P: {preview.targets.proteinG}g · K:{' '}
              {preview.targets.carbsG}g · L: {preview.targets.fatG}g
            </p>
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#10B981] py-3.5 text-sm font-extrabold text-white shadow-md transition hover:bg-[#059669]"
          >
            <Check className="h-4 w-4" />
            Simpan & Mulakan Pelan
          </button>
        </form>
      </div>
    </div>
  );
};
