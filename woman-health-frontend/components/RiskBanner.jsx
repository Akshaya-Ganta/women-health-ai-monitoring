function AlertIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
      <path
        d="M12 8v4m0 4h.01M3.4 18h17.2c1.1 0 1.78-1.2 1.22-2.15L13.22 3.2a1.4 1.4 0 00-2.44 0L2.18 15.85A1.4 1.4 0 003.4 18z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function RiskBanner({ riskLabel, riskScore, isHighRisk }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
      <div className="mb-4 flex flex-col gap-1">
        <h2 className="text-lg font-semibold text-slate-900">Risk Status</h2>
        <p className="text-sm text-slate-500">Clinical risk interpretation from latest prediction model</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg bg-medicalLightBlue px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-medicalBlue">Risk Label</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">{riskLabel}</p>
        </div>
        <div className="rounded-lg border border-medicalBlue/30 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-medicalBlue">Risk Score</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">{riskScore}/100</p>
        </div>
      </div>

      {isHighRisk ? (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-medicalAlertRed bg-red-50 px-4 py-3 text-sm font-semibold text-medicalAlertRed">
          <AlertIcon />
          NGO Support Recommended: High-risk condition detected
        </div>
      ) : null}
    </section>
  );
}
