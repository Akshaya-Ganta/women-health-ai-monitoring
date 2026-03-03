import { useMemo, useState } from 'react';
import BabySizeCard from '@/components/BabySizeCard';
import TrimesterCard from '@/components/TrimesterCard';

const INITIAL_MEDICINES = [
  { id: 1, name: 'Iron Supplement', time: '09:00', status: 'Upcoming' },
  { id: 2, name: 'Folic Acid', time: '21:00', status: 'Upcoming' },
];

function extractWeeksFromLmp(lmpDate) {
  const lmp = new Date(lmpDate);
  const today = new Date();
  const msInDay = 1000 * 60 * 60 * 24;
  const daysPregnant = Math.max(0, Math.floor((today.getTime() - lmp.getTime()) / msInDay));
  return Math.floor(daysPregnant / 7);
}

function getPregnancyWarnings(metrics) {
  return {
    hemoglobin: metrics.hemoglobin < 10.5,
    estrogen: metrics.estrogen < 80 || metrics.estrogen > 300,
    heartRate: metrics.heartRate < 60 || metrics.heartRate > 110,
  };
}

export default function PregnancyCard({ metrics, lmpDate }) {
  const weeksPregnant = useMemo(() => extractWeeksFromLmp(lmpDate), [lmpDate]);
  const warnings = useMemo(() => getPregnancyWarnings(metrics), [metrics]);

  const [medicines, setMedicines] = useState(INITIAL_MEDICINES);
  const [medicineName, setMedicineName] = useState('');
  const [medicineTime, setMedicineTime] = useState('08:00');
  const [notificationMessage, setNotificationMessage] = useState('');

  const addMedicine = () => {
    if (!medicineName.trim()) {
      return;
    }

    const nextMedicine = {
      id: Date.now(),
      name: medicineName.trim(),
      time: medicineTime,
      status: 'Upcoming',
    };

    setMedicines((previousValue) => [...previousValue, nextMedicine]);
    setMedicineName('');
  };

  const simulateReminder = (medicineId) => {
    setMedicines((previousValue) =>
      previousValue.map((medicine) =>
        medicine.id === medicineId ? { ...medicine, status: 'Due Now' } : medicine
      )
    );

    const selected = medicines.find((medicine) => medicine.id === medicineId);
    if (selected) {
      setNotificationMessage(`Reminder: ${selected.name} is due now.`);
      setTimeout(() => setNotificationMessage(''), 2200);
    }
  };

  return (
    <section className="space-y-4 rounded-xl border border-purple-100 bg-white p-4 shadow-card transition-all duration-300">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Pregnancy Dashboard</h2>
        <p className="text-sm text-slate-600">Trimester progress, medicine reminders, and maternal vitals.</p>
      </div>

      <TrimesterCard lmpDate={lmpDate} />
      <BabySizeCard weeksPregnant={weeksPregnant} />

      <div className="rounded-xl border border-purple-100 bg-purple-50 p-4">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-medicalBlue">Medicine Reminders</h3>
        <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_140px_auto]">
          <input
            type="text"
            value={medicineName}
            onChange={(event) => setMedicineName(event.target.value)}
            placeholder="Medicine name"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-medicalBlue focus:ring-2 focus:ring-medicalBlue/20"
          />
          <input
            type="time"
            value={medicineTime}
            onChange={(event) => setMedicineTime(event.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-medicalBlue focus:ring-2 focus:ring-medicalBlue/20"
          />
          <button
            type="button"
            onClick={addMedicine}
            className="rounded-lg bg-medicalBlue px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-800"
          >
            Add
          </button>
        </div>

        {notificationMessage ? (
          <p className="mt-3 rounded-lg border border-medicalBlue/25 bg-medicalLightBlue px-3 py-2 text-sm text-medicalBlue">
            {notificationMessage}
          </p>
        ) : null}

        <div className="mt-3 space-y-2">
          {medicines.map((medicine) => (
            <div
              key={medicine.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white p-3 transition-all duration-300"
            >
              <div>
                <p className="text-sm font-semibold text-slate-900">{medicine.name}</p>
                <p className="text-xs text-slate-500">{medicine.time}</p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-2 py-1 text-xs font-medium ${
                    medicine.status === 'Due Now'
                      ? 'bg-red-100 text-medicalAlertRed'
                      : 'bg-medicalLightBlue text-medicalBlue'
                  }`}
                >
                  {medicine.status}
                </span>
                <button
                  type="button"
                  onClick={() => simulateReminder(medicine.id)}
                  className="rounded-md border border-slate-300 px-2 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  Simulate
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-purple-100 bg-purple-50 p-4">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-medicalBlue">Vital Monitoring Panel</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">Hemoglobin</p>
            <p className="mt-1 text-lg font-bold text-slate-900">{metrics.hemoglobin} g/dL</p>
            <p className={`text-xs ${warnings.hemoglobin ? 'text-medicalAlertRed' : 'text-emerald-600'}`}>
              {warnings.hemoglobin ? 'Below pregnancy threshold (10.5)' : 'Within threshold'}
            </p>
          </div>
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">Estrogen</p>
            <p className="mt-1 text-lg font-bold text-slate-900">{metrics.estrogen} pg/mL</p>
            <p className={`text-xs ${warnings.estrogen ? 'text-medicalAlertRed' : 'text-emerald-600'}`}>
              {warnings.estrogen ? 'Outside expected range (80-300)' : 'Within expected range'}
            </p>
          </div>
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">Heart Rate</p>
            <p className="mt-1 text-lg font-bold text-slate-900">{metrics.heartRate} bpm</p>
            <p className={`text-xs ${warnings.heartRate ? 'text-medicalAlertRed' : 'text-emerald-600'}`}>
              {warnings.heartRate ? 'Outside preferred range (60-110)' : 'Within preferred range'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
