import React from 'react';
import { Flame, Utensils, Target } from 'lucide-react';

interface CalorieDonutCardProps {
  targetCalories: number;
  consumedCalories: number;
  burnedCalories: number;
  isWeekly52LowDay?: boolean;
  onAddFoodClick?: () => void;
}

export const CalorieDonutCard: React.FC<CalorieDonutCardProps> = ({
  targetCalories,
  consumedCalories,
  burnedCalories,
  isWeekly52LowDay,
  onAddFoodClick,
}) => {
  const effectiveGoal = Math.max(1, targetCalories + burnedCalories);
  const remaining = effectiveGoal - consumedCalories;
  const isOver = remaining < 0;
  const ratio = Math.min(1, consumedCalories / effectiveGoal);

  const size = 186;
  const strokeWidth = 16;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);

  return (
    <div className="rounded-3xl bg-[#1E2026] p-5 text-white shadow-xl ring-1 ring-white/5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-extrabold tracking-tight text-white">Kalori Harian</h2>
          <p className="text-xs text-slate-400">
            Baki = Sasaran {isWeekly52LowDay ? '(Hari 5:2) ' : ''}− Makanan + Senaman
          </p>
        </div>
        {onAddFoodClick && (
          <button
            type="button"
            onClick={onAddFoodClick}
            className="shrink-0 whitespace-nowrap rounded-xl bg-[#FF5E3A] px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#e85130]"
          >
            + Catat
          </button>
        )}
      </div>

      <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-around">
        {/* SVG Donut */}
        <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
          <svg width={size} height={size} className="-rotate-90">
            <defs>
              <linearGradient id="nutriDonutGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={isOver ? '#EF4444' : '#FF5E3A'} />
                <stop offset="100%" stopColor={isOver ? '#DC2626' : '#FFB800'} />
              </linearGradient>
            </defs>
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="#2A2D37"
              strokeWidth={strokeWidth}
            />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="url(#nutriDonutGrad)"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-all duration-700"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {isOver ? 'Lebihan' : 'Baki'}
            </span>
            <span
              className={`tabular-nums text-3xl font-extrabold tracking-tight ${
                isOver ? 'text-rose-400' : 'text-white'
              }`}
            >
              {Math.abs(remaining).toLocaleString()}
            </span>
            <span className="text-xs font-medium text-slate-400">kcal</span>
          </div>
        </div>

        {/* Equation Stats */}
        <div className="grid w-full max-w-xs grid-cols-3 gap-2 sm:grid-cols-1 sm:gap-3">
          <div className="flex items-center gap-2.5 rounded-2xl bg-[#262932] p-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <Target className="h-4 w-4" />
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Sasaran</div>
              <div className="tabular-nums text-sm font-extrabold text-white">
                {targetCalories.toLocaleString()}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-2xl bg-[#262932] p-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FF5E3A]/15 text-[#FF5E3A]">
              <Utensils className="h-4 w-4" />
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Dimakan</div>
              <div className="tabular-nums text-sm font-extrabold text-white">
                {consumedCalories.toLocaleString()}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-2xl bg-[#262932] p-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FFB800]/15 text-[#FFB800]">
              <Flame className="h-4 w-4" />
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Dibakar</div>
              <div className="tabular-nums text-sm font-extrabold text-white">
                +{burnedCalories.toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
