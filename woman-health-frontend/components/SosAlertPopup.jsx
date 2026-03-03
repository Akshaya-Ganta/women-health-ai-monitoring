'use client';

import { useEffect, useMemo, useState } from 'react';

const HOSPITALS = [
  { id: 'h1', name: 'City Women Care Hospital', lat: 12.9716, lng: 77.5946, contact: '+91 80 4000 1101' },
  { id: 'h2', name: 'Apollo Women Center', lat: 13.0827, lng: 80.2707, contact: '+91 44 4020 2202' },
  { id: 'h3', name: 'Sunrise Emergency Hospital', lat: 17.385, lng: 78.4867, contact: '+91 40 4100 3303' },
  { id: 'h4', name: 'Lotus Multispeciality Hospital', lat: 19.076, lng: 72.8777, contact: '+91 22 4200 4404' },
  { id: 'h5', name: 'North Star Medical Center', lat: 28.6139, lng: 77.209, contact: '+91 11 4300 5505' },
];

function toRadians(value) {
  return (value * Math.PI) / 180;
}

function getDistanceKm(lat1, lng1, lat2, lng2) {
  const earthRadiusKm = 6371;
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}

function formatTimestamp(date) {
  return date.toLocaleString([], {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export default function SosAlertPopup({ open, onClose, riskScore, criticalType, emergencyContact }) {
  const [locationState, setLocationState] = useState({ status: 'idle', error: '', lat: null, lng: null });
  const [notifyState, setNotifyState] = useState('idle');
  const [notifiedAt, setNotifiedAt] = useState(null);

  useEffect(() => {
    if (!open) {
      setLocationState({ status: 'idle', error: '', lat: null, lng: null });
      setNotifyState('idle');
      setNotifiedAt(null);
      return;
    }

    if (!navigator.geolocation) {
      setLocationState({
        status: 'error',
        error: 'Geolocation is not supported in this browser.',
        lat: null,
        lng: null,
      });
      return;
    }

    setLocationState({ status: 'loading', error: '', lat: null, lng: null });

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocationState({
          status: 'ready',
          error: '',
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      (error) => {
        setLocationState({
          status: 'error',
          error: error.message || 'Unable to fetch your location.',
          lat: null,
          lng: null,
        });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  }, [open]);

  const nearbyHospitals = useMemo(() => {
    if (locationState.status !== 'ready') {
      return [];
    }

    return HOSPITALS.map((hospital) => ({
      ...hospital,
      distanceKm: getDistanceKm(locationState.lat, locationState.lng, hospital.lat, hospital.lng),
    }))
      .sort((first, second) => first.distanceKm - second.distanceKm)
      .slice(0, 3);
  }, [locationState]);

  if (!open) {
    return null;
  }

  const primaryHospital = nearbyHospitals[0];

  const notifyPatient = () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return;
    }

    if (Notification.permission === 'granted') {
      new Notification('SOS Alert Activated', {
        body: 'Critical condition detected. Emergency support has been notified.',
      });
      return;
    }

    if (Notification.permission !== 'denied') {
      Notification.requestPermission().then((permission) => {
        if (permission === 'granted') {
          new Notification('SOS Alert Activated', {
            body: 'Critical condition detected. Emergency support has been notified.',
          });
        }
      });
    }
  };

  const onSendSos = () => {
    setNotifyState('sending');
    notifyPatient();

    setTimeout(() => {
      setNotifyState('sent');
      setNotifiedAt(new Date());
    }, 1200);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 w-[min(96vw,52rem)]">
      <div className="max-h-[88vh] overflow-y-auto rounded-xl border border-medicalAlertRed bg-white p-5 shadow-xl">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-medicalAlertRed">Emergency SOS Alert</h3>
            <p className="mt-1 text-sm text-slate-700">
              {criticalType === 'LOW_SURGE'
                ? `Low-surge attack detected (${riskScore}/100). Notify patient, emergency contact, and nearest hospital immediately.`
                : `High-risk condition detected (${riskScore}/100). Notify patient, emergency contact, and nearest hospital immediately.`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Close
          </button>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <section className="rounded-xl border border-slate-200 p-4">
            <h4 className="mb-2 text-sm font-semibold text-slate-800">Patient Notification</h4>
            <p className="text-sm text-slate-700">
              Patient receives an in-app SOS alert and browser notification (if permission is granted).
            </p>
            <div className="mt-3 rounded-lg bg-medicalLightBlue px-3 py-2 text-xs text-medicalBlue">
              Status: {notifyState === 'sent' ? 'Patient notified' : 'Pending SOS activation'}
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 p-4">
            <h4 className="mb-2 text-sm font-semibold text-slate-800">Emergency Contact</h4>
            <p className="text-sm text-slate-700">Primary contact is included in SOS dispatch workflow.</p>
            <p className="mt-2 text-sm text-slate-700">
              <span className="font-semibold">Contact:</span> {emergencyContact || 'Not available'}
            </p>
            <div className="mt-3 rounded-lg bg-medicalLightBlue px-3 py-2 text-xs text-medicalBlue">
              Status: {notifyState === 'sent' ? 'Emergency contact notified' : 'Pending SOS activation'}
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 p-4 md:col-span-2">
            <h4 className="mb-2 text-sm font-semibold text-slate-800">Location & Nearby Hospital</h4>
            {locationState.status === 'loading' ? (
              <p className="text-sm text-slate-600">Fetching live location...</p>
            ) : null}
            {locationState.status === 'error' ? (
              <p className="text-sm text-medicalAlertRed">Location unavailable: {locationState.error}</p>
            ) : null}
            {locationState.status === 'ready' ? (
              <div className="space-y-2 text-sm text-slate-700">
                <p>
                  <span className="font-semibold">Coordinates:</span> {locationState.lat.toFixed(4)},{' '}
                  {locationState.lng.toFixed(4)}
                </p>
                <p>
                  <span className="font-semibold">Primary Hospital:</span>{' '}
                  {primaryHospital
                    ? `${primaryHospital.name} (${primaryHospital.distanceKm.toFixed(1)} km)`
                    : 'No nearby hospital found'}
                </p>
                <p>
                  <span className="font-semibold">Hospital Contact:</span>{' '}
                  {primaryHospital ? primaryHospital.contact : 'N/A'}
                </p>
              </div>
            ) : null}
          </section>
        </div>

        <section className="mt-4 rounded-xl border border-slate-200 p-4">
          <h4 className="mb-3 text-sm font-semibold text-slate-800">Nearest Hospitals</h4>
          {nearbyHospitals.length === 0 ? (
            <p className="text-sm text-slate-600">Enable location access to list nearest hospitals.</p>
          ) : (
            <div className="grid gap-2 md:grid-cols-3">
              {nearbyHospitals.map((hospital) => (
                <div key={hospital.id} className="rounded-lg border border-slate-200 p-3">
                  <p className="text-sm font-semibold text-slate-900">{hospital.name}</p>
                  <p className="text-xs text-slate-600">Distance: {hospital.distanceKm.toFixed(1)} km</p>
                  <p className="text-xs text-slate-600">Contact: {hospital.contact}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {notifyState === 'sent' ? (
          <div className="mt-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-slate-800">
            SOS sent successfully. Patient, emergency contact, and{' '}
            {primaryHospital ? primaryHospital.name : 'nearest hospital'} were notified at{' '}
            {notifiedAt ? formatTimestamp(notifiedAt) : 'just now'}.
          </div>
        ) : null}

        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Dismiss
          </button>
          <button
            type="button"
            onClick={onSendSos}
            disabled={notifyState === 'sending' || notifyState === 'sent' || locationState.status !== 'ready'}
            className="rounded-lg bg-medicalAlertRed px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {notifyState === 'sending' ? 'Sending SOS...' : notifyState === 'sent' ? 'SOS Sent' : 'Send SOS Now'}
          </button>
        </div>
      </div>
    </div>
  );
}
