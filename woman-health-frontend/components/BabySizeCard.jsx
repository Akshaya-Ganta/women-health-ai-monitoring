import { useMemo } from 'react';

const SIZE_MILESTONES = [
  { maxWeek: 8, emoji: '🫐', label: 'Blueberry' },
  { maxWeek: 12, emoji: '🍋', label: 'Lemon' },
  { maxWeek: 16, emoji: '🥑', label: 'Avocado' },
  { maxWeek: 20, emoji: '🥕', label: 'Carrot' },
  { maxWeek: 24, emoji: '🌽', label: 'Corn' },
  { maxWeek: 28, emoji: '🍆', label: 'Eggplant' },
  { maxWeek: 32, emoji: '🥥', label: 'Coconut' },
  { maxWeek: 36, emoji: '🍈', label: 'Melon' },
  { maxWeek: 42, emoji: '🍉', label: 'Watermelon' },
];

function resolveBabySize(weeksPregnant) {
  return SIZE_MILESTONES.find((item) => weeksPregnant <= item.maxWeek) || SIZE_MILESTONES[SIZE_MILESTONES.length - 1];
}

export default function BabySizeCard({ weeksPregnant }) {
  const babySize = useMemo(() => resolveBabySize(weeksPregnant), [weeksPregnant]);

  return (
    <div className="rounded-xl border border-purple-100 bg-purple-50 p-4 shadow-card transition-all duration-300 hover:shadow-md">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-medicalBlue">Baby Size Comparison</h3>
      <div className="mt-3 rounded-lg bg-white p-4">
        <div className="mb-3 flex justify-center">
          <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-medicalBlue">
            Week {weeksPregnant}
          </span>
        </div>
        <div className="flex justify-center pb-2">
          <div className="levitate-fruit rounded-full bg-purple-50 px-6 py-4 text-center">
            <p className="text-5xl leading-none">{babySize.emoji}</p>
          </div>
        </div>
        <p className="text-sm text-slate-600">Your baby is about the size of</p>
        <p className="mt-2 text-2xl font-bold text-slate-900">
          {babySize.label}
        </p>
        <p className="mt-2 text-xs text-slate-500">Week {weeksPregnant} milestone comparison</p>
      </div>
    </div>
  );
}
