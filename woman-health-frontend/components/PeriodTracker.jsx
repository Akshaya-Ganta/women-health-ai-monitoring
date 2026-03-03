import { useMemo, useState } from 'react';

function formatDate(dateValue) {
  return new Date(dateValue).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function getDateInputValue(daysOffset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return date.toISOString().split('T')[0];
}

export default function PeriodTracker() {
  const [lastPeriodStartDate, setLastPeriodStartDate] = useState(getDateInputValue(-18));
  const [cycleLength, setCycleLength] = useState(28);

  const details = useMemo(() => {
    const lastStart = new Date(lastPeriodStartDate);
    const nextPredictedDate = new Date(lastStart);
    nextPredictedDate.setDate(lastStart.getDate() + Number(cycleLength || 28));

    const today = new Date();
    const msInDay = 1000 * 60 * 60 * 24;
    const daysRemaining = Math.ceil((nextPredictedDate.getTime() - today.getTime()) / msInDay);

    return {
      nextPredictedDate,
      daysRemaining,
    };
  }, [lastPeriodStartDate, cycleLength]);

  return (
    <div className="rounded-xl border border-pink-100 bg-pink-50 p-4 shadow-card transition-all duration-300 hover:shadow-md">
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
          <label className="mb-1.5 block text-xs font-medium text-slate-600">Average Cycle Length (days)</label>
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

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg bg-white p-3">
          <p className="text-xs text-slate-500">Next Predicted Period</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{formatDate(details.nextPredictedDate)}</p>
        </div>
        <div className="rounded-lg bg-white p-3">
          <p className="text-xs text-slate-500">Days Remaining</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{Math.max(details.daysRemaining, 0)} days</p>
        </div>
      </div>

      <div className="mt-3 rounded-lg bg-white p-3">
        <p className="text-xs font-medium text-slate-600">Calendar Summary</p>
        <p className="mt-1 text-sm text-slate-700">
          Current cycle projects the next period on <span className="font-semibold">{formatDate(details.nextPredictedDate)}</span>.
        </p>
      </div>
    </div>
  );
}
