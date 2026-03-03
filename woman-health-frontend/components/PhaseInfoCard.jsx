import { useMemo } from 'react';

const PHASES = [
  {
    key: 'menstrual',
    label: 'Menstrual Phase',
    description: 'Hormone levels are lower and your body is shedding uterine lining.',
    feelings: 'You may feel low energy, cramps, or mood changes.',
    suggestions: 'Hydrate well, use comfortable hygiene products, and prioritize rest.',
    colorClass: 'bg-pink-100 text-pink-700',
    progress: 15,
  },
  {
    key: 'follicular',
    label: 'Follicular Phase',
    description: 'Follicles develop and estrogen begins rising.',
    feelings: 'You may feel lighter and more energetic.',
    suggestions: 'Balanced nutrition and gentle activity support this phase.',
    colorClass: 'bg-pink-200 text-pink-700',
    progress: 40,
  },
  {
    key: 'ovulation',
    label: 'Ovulation',
    description: 'Hormones peak and ovulation occurs in the middle of cycle.',
    feelings: 'You may notice energy peaks and mild abdominal awareness.',
    suggestions: 'Track hydration and maintain hygiene routines consistently.',
    colorClass: 'bg-pink-300 text-pink-800',
    progress: 65,
  },
  {
    key: 'luteal',
    label: 'Luteal Phase',
    description: 'Post-ovulation phase with progesterone support.',
    feelings: 'You may experience bloating, cravings, or mood shifts.',
    suggestions: 'Reduce high-salt foods and follow calming self-care practices.',
    colorClass: 'bg-pink-400 text-pink-900',
    progress: 90,
  },
];

function resolvePhase(estrogenLevel) {
  if (estrogenLevel < 80) {
    return PHASES[0];
  }
  if (estrogenLevel <= 150) {
    return PHASES[1];
  }
  if (estrogenLevel <= 300) {
    return PHASES[2];
  }
  return PHASES[3];
}

export default function PhaseInfoCard({ estrogenLevel }) {
  const activePhase = useMemo(() => resolvePhase(estrogenLevel), [estrogenLevel]);

  return (
    <div className="rounded-xl border border-pink-100 bg-pink-50 p-4 shadow-card transition-all duration-300 hover:shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-medicalBlue">Menstrual Phase Detection</h3>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${activePhase.colorClass}`}>{activePhase.label}</span>
      </div>

      <div className="mt-3 space-y-2 rounded-lg bg-white p-3">
        <p className="text-sm text-slate-700">{activePhase.description}</p>
        <p className="text-sm text-slate-700">
          <span className="font-semibold text-slate-900">How she might feel: </span>
          {activePhase.feelings}
        </p>
        <p className="text-sm text-slate-700">
          <span className="font-semibold text-slate-900">Self-care suggestions: </span>
          {activePhase.suggestions}
        </p>
      </div>

      <div className="mt-3">
        <p className="mb-2 text-xs font-medium text-slate-600">Monthly Cycle Visual Timeline</p>
        <div className="relative h-3 w-full overflow-hidden rounded-full bg-pink-100">
          <div
            className="h-full rounded-full bg-pink-400 transition-all duration-700"
            style={{ width: `${activePhase.progress}%` }}
          />
        </div>
        <div className="mt-2 flex justify-between text-[11px] text-slate-500">
          <span>Menstrual</span>
          <span>Follicular</span>
          <span>Ovulation</span>
          <span>Luteal</span>
        </div>
      </div>
    </div>
  );
}
