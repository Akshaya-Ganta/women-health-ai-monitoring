import { useMemo } from 'react';

function formatDate(dateValue) {
  return new Date(dateValue).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function TrimesterCard({ lmpDate }) {
  const details = useMemo(() => {
    const lmp = new Date(lmpDate);
    const today = new Date();
    const msInDay = 1000 * 60 * 60 * 24;
    const daysPregnant = Math.max(0, Math.floor((today.getTime() - lmp.getTime()) / msInDay));
    const weeksPregnant = Math.floor(daysPregnant / 7);

    let trimester = '1st Trimester';
    if (weeksPregnant > 27) {
      trimester = '3rd Trimester';
    } else if (weeksPregnant > 13) {
      trimester = '2nd Trimester';
    }

    const dueDate = new Date(lmp);
    dueDate.setDate(dueDate.getDate() + 280);

    return {
      weeksPregnant,
      trimester,
      dueDate,
    };
  }, [lmpDate]);

  return (
    <div className="rounded-xl border border-purple-100 bg-purple-50 p-4 shadow-card transition-all duration-300 hover:shadow-md">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-medicalBlue">Trimester Tracking</h3>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg bg-white p-3">
          <p className="text-xs text-slate-500">Weeks Pregnant</p>
          <p className="mt-1 text-xl font-bold text-slate-900">{details.weeksPregnant}</p>
        </div>
        <div className="rounded-lg bg-white p-3">
          <p className="text-xs text-slate-500">Current Stage</p>
          <p className="mt-1 text-lg font-semibold text-medicalBlue">{details.trimester}</p>
        </div>
        <div className="rounded-lg bg-white p-3">
          <p className="text-xs text-slate-500">Estimated Due Date</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{formatDate(details.dueDate)}</p>
        </div>
      </div>
    </div>
  );
}
