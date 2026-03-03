'use client';

import { useEffect, useMemo, useState } from 'react';

const DUMMY_DOCTORS = [
  {
    id: 'doc-priya',
    name: 'Dr. Priya Sharma',
    specialty: 'Gynecologist',
    experience: '12 yrs',
    etaMinutes: 3,
  },
  {
    id: 'doc-anita',
    name: 'Dr. Anita Rao',
    specialty: 'Obstetrician',
    experience: '9 yrs',
    etaMinutes: 5,
  },
  {
    id: 'doc-neha',
    name: 'Dr. Neha Iyer',
    specialty: 'Women Wellness Specialist',
    experience: '7 yrs',
    etaMinutes: 4,
  },
];

function formatDateTime(date) {
  return date.toLocaleString([], {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function VirtualAppointmentPopup({ open, onClose }) {
  const [selectedDoctorId, setSelectedDoctorId] = useState(DUMMY_DOCTORS[0].id);
  const [bookingState, setBookingState] = useState('selecting');
  const [appointmentId, setAppointmentId] = useState('');
  const [bookingTimestamp, setBookingTimestamp] = useState(null);

  const selectedDoctor = useMemo(
    () => DUMMY_DOCTORS.find((doctor) => doctor.id === selectedDoctorId) || DUMMY_DOCTORS[0],
    [selectedDoctorId],
  );

  useEffect(() => {
    if (!open) {
      setSelectedDoctorId(DUMMY_DOCTORS[0].id);
      setBookingState('selecting');
      setAppointmentId('');
      setBookingTimestamp(null);
    }
  }, [open]);

  useEffect(() => {
    if (bookingState !== 'waiting') {
      return;
    }

    const timer = setTimeout(() => {
      setBookingState('joined');
    }, 9000);

    return () => clearTimeout(timer);
  }, [bookingState]);

  if (!open) {
    return null;
  }

  const scheduledStart = new Date();
  scheduledStart.setMinutes(scheduledStart.getMinutes() + selectedDoctor.etaMinutes);

  const onBookAppointment = () => {
    const now = new Date();
    setBookingTimestamp(now);
    setAppointmentId(`APT-${now.getTime().toString().slice(-6)}`);
    setBookingState('waiting');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4">
      <div className="w-full max-w-3xl rounded-xl border border-slate-200 bg-white p-5 shadow-xl">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Virtual Doctor Appointment</h3>
            <p className="mt-1 text-sm text-slate-600">Choose an online doctor and join the virtual waiting room.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Close
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <section className="rounded-xl border border-slate-200 p-4">
            <h4 className="mb-3 text-sm font-semibold text-slate-800">Available Doctors (Online)</h4>
            <div className="space-y-2">
              {DUMMY_DOCTORS.map((doctor) => (
                <button
                  key={doctor.id}
                  type="button"
                  disabled={bookingState !== 'selecting'}
                  onClick={() => setSelectedDoctorId(doctor.id)}
                  className={`w-full rounded-lg border p-3 text-left transition ${
                    selectedDoctorId === doctor.id
                      ? 'border-medicalBlue bg-blue-50'
                      : 'border-slate-200 hover:bg-slate-50'
                  } ${bookingState !== 'selecting' ? 'cursor-not-allowed opacity-80' : ''}`}
                >
                  <p className="text-sm font-semibold text-slate-900">{doctor.name}</p>
                  <p className="text-xs text-slate-600">{doctor.specialty}</p>
                  <p className="text-xs text-slate-600">Experience: {doctor.experience}</p>
                  <p className="mt-1 text-xs font-medium text-medicalBlue">Estimated join: {doctor.etaMinutes} min</p>
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 p-4">
            <h4 className="mb-3 text-sm font-semibold text-slate-800">Appointment Details</h4>
            <div className="space-y-2 text-sm text-slate-700">
              <p>
                <span className="font-semibold">Mode:</span> Online Virtual Meet
              </p>
              <p>
                <span className="font-semibold">Doctor:</span> {selectedDoctor.name}
              </p>
              <p>
                <span className="font-semibold">Specialty:</span> {selectedDoctor.specialty}
              </p>
              <p>
                <span className="font-semibold">Scheduled Time:</span> {formatDateTime(scheduledStart)}
              </p>
              <p>
                <span className="font-semibold">Meeting Link:</span> https://meet.healthcare.local/women-care-room
              </p>
              <p>
                <span className="font-semibold">Appointment ID:</span> {appointmentId || 'Will generate on booking'}
              </p>
              <p>
                <span className="font-semibold">Booked At:</span>{' '}
                {bookingTimestamp ? formatDateTime(bookingTimestamp) : 'Will set on booking'}
              </p>
            </div>

            {bookingState === 'selecting' ? (
              <button
                type="button"
                onClick={onBookAppointment}
                className="mt-4 w-full rounded-lg bg-medicalBlue px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
              >
                Confirm & Join Waiting Room
              </button>
            ) : null}

            {bookingState === 'waiting' ? (
              <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3">
                <p className="text-sm font-semibold text-slate-800">Waiting for doctor to join...</p>
                <p className="mt-1 text-xs text-slate-600">
                  Please stay on this screen. You will be notified automatically once {selectedDoctor.name} joins.
                </p>
              </div>
            ) : null}

            {bookingState === 'joined' ? (
              <div className="mt-4 rounded-lg border border-green-200 bg-green-50 p-3">
                <p className="text-sm font-semibold text-slate-800">Doctor joined successfully</p>
                <p className="mt-1 text-xs text-slate-600">
                  {selectedDoctor.name} is now available. Open your meeting link to start the consultation.
                </p>
              </div>
            ) : null}
          </section>
        </div>
      </div>
    </div>
  );
}
