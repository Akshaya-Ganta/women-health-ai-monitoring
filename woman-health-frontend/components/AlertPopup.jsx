export default function AlertPopup({ open, onClose }) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4">
      <div className="w-full max-w-md rounded-xl border border-medicalAlertRed bg-white p-5 shadow-xl">
        <h3 className="text-lg font-semibold text-medicalAlertRed">High Risk Alert</h3>
        <p className="mt-2 text-sm text-slate-700">
          Risk class indicates a high-risk profile. NGO Support Recommended and immediate medical follow-up suggested.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="mt-4 rounded-lg bg-medicalBlue px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-800"
        >
          Acknowledge
        </button>
      </div>
    </div>
  );
}
