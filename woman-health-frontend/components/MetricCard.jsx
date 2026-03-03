export default function MetricCard({ title, value, unit, highRisk }) {
  return (
    <div
      className={`rounded-xl border bg-white p-4 shadow-card transition ${
        highRisk
          ? 'border-medicalAlertRed ring-1 ring-medicalAlertRed/30'
          : 'border-medicalBlue/30'
      }`}
    >
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <p className="mt-2 text-2xl font-semibold text-slate-900">
        {value}
        {unit ? <span className="ml-1 text-sm font-medium text-slate-500">{unit}</span> : null}
      </p>
      <span
        className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
          highRisk ? 'bg-red-50 text-medicalAlertRed' : 'bg-medicalLightBlue text-medicalBlue'
        }`}
      >
        {highRisk ? 'High Risk' : 'Stable'}
      </span>
    </div>
  );
}
