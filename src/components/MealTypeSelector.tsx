import React from 'react';
import { MealType } from '../types';

const MEAL_OPTIONS: { type: MealType; label: string }[] = [
  { type: 'Sarapan', label: 'Sarapan' },
  { type: 'Makan Tengah Hari', label: 'Tengah Hari' },
  { type: 'Makan Malam', label: 'Makan Malam' },
  { type: 'Snek', label: 'Snek' },
];

interface MealTypeSelectorProps {
  selected: MealType | string;
  onSelect: (mealType: MealType) => void;
}

export const MealTypeSelector: React.FC<MealTypeSelectorProps> = ({ selected, onSelect }) => {
  return (
    <div className="grid grid-cols-4 gap-2">
      {MEAL_OPTIONS.map((opt) => {
        const active = selected === opt.type;
        return (
          <button
            key={opt.type}
            type="button"
            onClick={() => onSelect(opt.type)}
            className={`whitespace-nowrap rounded-xl px-2 py-2.5 text-center text-xs font-bold transition ${
              active
                ? 'bg-[#10B981] text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
};
