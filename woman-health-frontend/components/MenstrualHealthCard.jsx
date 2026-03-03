import { useMemo, useState } from 'react';

function getDateInputValue(daysOffset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return date.toISOString().split('T')[0];
}

function formatDate(dateValue) {
  return new Date(dateValue).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function resolvePhaseByCycleDay(cycleDay) {
  if (cycleDay <= 5) {
    return {
      label: 'Menstrual Phase',
      description: 'The body is shedding the uterine lining and energy may be lower.',
      suggestions: ['Use comfortable sanitary products', 'Hydrate and rest well', 'Choose iron-rich meals'],
      progress: 18,
      colorClass: 'bg-pink-100 text-pink-700',
    };
  }

  if (cycleDay <= 13) {
    return {
      label: 'Follicular Phase',
      description: 'Hormone levels begin to rise and energy often improves.',
      suggestions: ['Do light exercise', 'Prioritize balanced meals', 'Maintain regular sleep'],
      progress: 45,
      colorClass: 'bg-pink-200 text-pink-700',
    };
  }

  if (cycleDay <= 16) {
    return {
      label: 'Ovulation Window',
      description: 'Mid-cycle phase where estrogen is generally high.',
      suggestions: ['Stay hydrated', 'Track body changes', 'Continue hygiene routines'],
      progress: 67,
      colorClass: 'bg-pink-300 text-pink-800',
    };
  }

  return {
    label: 'Luteal Phase',
    description: 'The body prepares for the next cycle and mood/energy can fluctuate.',
    suggestions: ['Reduce excess salt and caffeine', 'Use calming self-care', 'Track symptoms for next cycle'],
    progress: 90,
    colorClass: 'bg-pink-400 text-pink-900',
  };
}

function resolveMoodProfile(hemoglobin, estrogen) {
  let signalCount = 0;

  if (hemoglobin < 11) {
    signalCount += 1;
  }

  if (estrogen < 80 || estrogen > 300) {
    signalCount += 1;
  }

  if (signalCount === 0) {
    return {
      mood: 'Stable and balanced',
      note: 'No major hemoglobin/estrogen stress signals detected.',
      badgeClass: 'bg-emerald-100 text-emerald-700',
    };
  }

  if (signalCount === 1) {
    return {
      mood: 'Mildly sensitive mood',
      note: 'One biomarker is outside preferred range; monitor fatigue and irritability.',
      badgeClass: 'bg-amber-100 text-amber-700',
    };
  }

  return {
    mood: 'Higher mood fluctuation risk',
    note: 'Both hemoglobin and estrogen are out of preferred ranges; provide extra care support.',
    badgeClass: 'bg-red-100 text-red-700',
  };
}

export default function MenstrualHealthCard({ metrics }) {
  const [lastPeriodStartDate, setLastPeriodStartDate] = useState(getDateInputValue(-10));
  const [cycleLength, setCycleLength] = useState(28);

  const cycleDetails = useMemo(() => {
    const lastStart = new Date(lastPeriodStartDate);
    const today = new Date();
    const msInDay = 1000 * 60 * 60 * 24;
    const daysSinceStart = Math.max(0, Math.floor((today.getTime() - lastStart.getTime()) / msInDay));
    const safeCycleLength = Number(cycleLength) || 28;
    const cycleDay = (daysSinceStart % safeCycleLength) + 1;

    const nextPeriodDate = new Date(lastStart);
    nextPeriodDate.setDate(lastStart.getDate() + Math.ceil((daysSinceStart + 1) / safeCycleLength) * safeCycleLength);

    const daysToNext = Math.max(0, Math.ceil((nextPeriodDate.getTime() - today.getTime()) / msInDay));

    return {
      cycleDay,
      nextPeriodDate,
      daysToNext,
    };
  }, [lastPeriodStartDate, cycleLength]);

  const phase = useMemo(() => resolvePhaseByCycleDay(cycleDetails.cycleDay), [cycleDetails.cycleDay]);
  const mood = useMemo(
    () => resolveMoodProfile(metrics.hemoglobin, metrics.estrogen),
    [metrics.hemoglobin, metrics.estrogen]
  );

  return (
    <section className="space-y-4 rounded-xl border border-pink-100 bg-white p-4 shadow-card transition-all duration-300">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Menstrual Health Tab</h2>
        <p className="text-sm text-slate-600">Period tracking, cycle-day phase education, and biomarker-based mood guidance.</p>
      </div>

      <div className="rounded-xl border border-pink-100 bg-pink-50 p-4">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-medicalBlue">Period Tracker</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-600">Last Period Start Date</label>
            <input
              type="date"
              value={lastPeriodStartDate}
              onChange={(event) => setLastPeriodStartDate(event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-medicalBlue focus:ring-2 focus:ring-medicalBlue/20"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-600">Average Cycle Length</label>
            <input
              type="number"
              min={21}
              max={35}
              value={cycleLength}
              onChange={(event) => setCycleLength(event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-medicalBlue focus:ring-2 focus:ring-medicalBlue/20"
            />
          </div>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">Current Cycle Day</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">Day {cycleDetails.cycleDay}</p>
          </div>
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">Next Predicted Period</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">{formatDate(cycleDetails.nextPeriodDate)}</p>
          </div>
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">Days Remaining</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">{cycleDetails.daysToNext} days</p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-pink-100 bg-pink-50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-medicalBlue">Cycle Phase Education</h3>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${phase.colorClass}`}>{phase.label}</span>
        </div>

        <p className="mt-3 rounded-lg bg-white p-3 text-sm text-slate-700">{phase.description}</p>

        <div className="mt-3 rounded-lg bg-white p-3">
          <p className="text-xs font-medium text-slate-600">What to do today</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
            {phase.suggestions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="mt-3">
          <p className="mb-2 text-xs font-medium text-slate-600">Cycle Timeline</p>
          <div className="relative h-3 w-full overflow-hidden rounded-full bg-pink-100">
            <div className="h-full rounded-full bg-pink-400 transition-all duration-700" style={{ width: `${phase.progress}%` }} />
          </div>
          <div className="mt-2 flex justify-between text-[11px] text-slate-500">
            <span>Menstrual</span>
            <span>Follicular</span>
            <span>Ovulation</span>
            <span>Luteal</span>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-pink-100 bg-pink-50 p-4">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-medicalBlue">Mood Deduction (Hb + Estrogen)</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">Hemoglobin</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">{metrics.hemoglobin} g/dL</p>
          </div>
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">Estrogen</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">{metrics.estrogen} pg/mL</p>
          </div>
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">Mood Signal</p>
            <span className={`mt-1 inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${mood.badgeClass}`}>
              {mood.mood}
            </span>
          </div>
        </div>
        <p className="mt-3 rounded-lg bg-white p-3 text-sm text-slate-700">{mood.note}</p>
      </div>
    </section>
  );
}
