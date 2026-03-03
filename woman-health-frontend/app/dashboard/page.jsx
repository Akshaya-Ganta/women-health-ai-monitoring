'use client';

import { useEffect, useMemo, useState } from 'react';
import AlertPopup from '@/components/AlertPopup';
import ChartSection from '@/components/ChartSection';
import MetricCard from '@/components/MetricCard';
import MenstrualHealthCard from '@/components/MenstrualHealthCard';
import Navbar from '@/components/Navbar';
import PregnancyCard from '@/components/PregnancyCard';
import RiskBanner from '@/components/RiskBanner';
import SosAlertPopup from '@/components/SosAlertPopup';
import TeenHealthCard from '@/components/TeenHealthCard';
import VirtualAppointmentPopup from '@/components/VirtualAppointmentPopup';
import {
  createSimulatedHighRiskData,
  createSimulatedLowSurgeData,
  fetchDashboardData,
  getFallbackDashboardData,
  subscribeToLiveDashboardUpdates,
} from '@/lib/dashboardApi';

const RISK_LABELS = {
  0: 'Low',
  1: 'Medium',
  2: 'High',
};

function getMetricRiskFlags(metrics) {
  return {
    hemoglobin: metrics.hemoglobin < 11,
    estrogen: metrics.estrogen < 80 || metrics.estrogen > 300,
    vitaminIndex: metrics.vitaminIndex < 40,
    heartRate: metrics.heartRate < 60 || metrics.heartRate > 100,
  };
}

function isAllVitalsLow(metrics) {
  return (
    metrics.hemoglobin < 11 &&
    metrics.estrogen < 80 &&
    metrics.vitaminIndex < 40 &&
    metrics.heartRate < 60
  );
}

export default function DashboardPage() {
  const [dashboardData, setDashboardData] = useState(() => getFallbackDashboardData());
  const [sessionUser, setSessionUser] = useState({
    patient_id: 'default_user',
    user_category: 'adult',
    name: 'Patient',
    phone_number: '+91 9000000000',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showAlertPopup, setShowAlertPopup] = useState(false);
  const [showSosPopup, setShowSosPopup] = useState(false);
  const [showAppointmentPopup, setShowAppointmentPopup] = useState(false);
  const [hasRaisedEmergency, setHasRaisedEmergency] = useState(false);
  const [streamStatus, setStreamStatus] = useState('connecting');
  const [healthTab, setHealthTab] = useState('overview');

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const sessionRaw = localStorage.getItem('whm_session');
    if (!sessionRaw) {
      return;
    }

    try {
      const parsed = JSON.parse(sessionRaw);
      setSessionUser({
        patient_id: parsed.patient_id || 'default_user',
        user_category: parsed.user_category || 'adult',
        name: parsed.name || 'Patient',
        phone_number: parsed.phone_number || '+91 9000000000',
      });
    } catch {
      setSessionUser({
        patient_id: 'default_user',
        user_category: 'adult',
        name: 'Patient',
        phone_number: '+91 9000000000',
      });
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadInitialData = async () => {
      const result = await fetchDashboardData(sessionUser.patient_id);
      if (!isMounted) {
        return;
      }
      setDashboardData(result);
      setIsLoading(false);
    };

    loadInitialData();
    const unsubscribe = subscribeToLiveDashboardUpdates({
      onData: (result) => {
        if (!isMounted) {
          return;
        }
        setDashboardData(result);
        setIsLoading(false);
      },
      onStatus: (status) => {
        if (!isMounted) {
          return;
        }
        setStreamStatus(status);
      },
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [sessionUser.patient_id]);

  useEffect(() => {
    if (!dashboardData) {
      return;
    }

    const isHighRiskDetected =
      dashboardData.riskClass === 2 ||
      dashboardData.riskScore >= 80 ||
      dashboardData.event === 'simulated_high_risk';

    const isLowSurgeDetected =
      dashboardData.lowSurgeAttack ||
      dashboardData.event === 'simulated_low_surge' ||
      isAllVitalsLow(dashboardData.metrics);

    if ((isHighRiskDetected || isLowSurgeDetected) && !hasRaisedEmergency) {
      setShowAlertPopup(true);
      setShowSosPopup(true);
      setHasRaisedEmergency(true);
    }

    if (!isHighRiskDetected && !isLowSurgeDetected && hasRaisedEmergency) {
      setHasRaisedEmergency(false);
    }
  }, [dashboardData, hasRaisedEmergency]);

  const riskLabel = useMemo(() => {
    if (!dashboardData) {
      return 'Unknown';
    }
    return dashboardData.riskLabel || RISK_LABELS[dashboardData.riskClass] || 'Unknown';
  }, [dashboardData]);

  const metricRiskFlags = useMemo(() => {
    if (!dashboardData) {
      return {
        hemoglobin: false,
        estrogen: false,
        vitaminIndex: false,
        heartRate: false,
      };
    }
    return getMetricRiskFlags(dashboardData.metrics);
  }, [dashboardData]);

  const activeCategory = sessionUser.user_category;

  useEffect(() => {
    if (activeCategory === 'pregnant') {
      setHealthTab('pregnancy');
    }
  }, [activeCategory]);

  if (isLoading || !dashboardData) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white px-4 text-center">
        <p className="text-sm font-medium text-slate-500">Loading women health dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <div className="mx-auto w-full max-w-screen-2xl">
        <main className="p-4 md:p-6">
          <div className="space-y-6">
            <section className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-card">
              <p className="text-sm font-medium text-slate-700">
                Data Source:{' '}
                <span
                  className={
                    dashboardData.source?.startsWith('live')
                      ? 'font-semibold text-medicalBlue'
                      : 'font-semibold text-medicalAlertRed'
                  }
                >
                  {dashboardData.source === 'live-ws'
                    ? 'Live WebSocket Stream'
                    : dashboardData.source === 'live'
                      ? 'Live FastAPI Response'
                      : 'Mock Fallback Data'}
                </span>
              </p>
              <div className="text-right text-xs text-slate-500">
                <p>
                  Category:{' '}
                  <span className="font-semibold text-medicalBlue">
                    {activeCategory === 'pregnant'
                      ? 'Pregnant Mother'
                      : activeCategory === 'preteens' || activeCategory === 'teen'
                        ? 'Teen Health'
                        : 'Adult'}
                  </span>
                </p>
                <p>
                  Patient: <span className="font-semibold text-slate-700">{sessionUser.name}</span>
                </p>
                <p>Last Updated: {new Date(dashboardData.updatedAt).toLocaleTimeString()}</p>
                <p className="mt-0.5">Stream: {streamStatus}</p>
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-slate-700">Testing Controls: Trigger high-surge or low-surge SOS instantly.</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDashboardData((previousValue) => createSimulatedHighRiskData(previousValue));
                    }}
                    className="rounded-lg bg-medicalAlertRed px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
                  >
                    Simulate High Surge
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDashboardData((previousValue) => createSimulatedLowSurgeData(previousValue));
                    }}
                    className="rounded-lg bg-medicalBlue px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-800"
                  >
                    Simulate Low Surge
                  </button>
                </div>
              </div>
            </section>

            <RiskBanner
              riskLabel={riskLabel}
              riskScore={dashboardData.riskScore}
              isHighRisk={dashboardData.riskClass === 2}
            />

            <section className="rounded-xl border border-purple-100 bg-purple-50/50 p-2 shadow-card">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setHealthTab('overview')}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                    healthTab === 'overview'
                      ? 'bg-medicalBlue text-white'
                      : 'bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Overview Tab
                </button>
                <button
                  type="button"
                  onClick={() => setHealthTab('pregnancy')}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                    healthTab === 'pregnancy'
                      ? 'bg-medicalBlue text-white'
                      : 'bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Pregnancy Tab
                </button>
                <button
                  type="button"
                  onClick={() => setHealthTab('menstrual')}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                    healthTab === 'menstrual'
                      ? 'bg-medicalBlue text-white'
                      : 'bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Menstrual Tab
                </button>
              </div>
            </section>

            {healthTab === 'pregnancy' ? (
              <PregnancyCard metrics={dashboardData.metrics} lmpDate="2025-09-15" />
            ) : null}

            {healthTab === 'menstrual' ? <MenstrualHealthCard metrics={dashboardData.metrics} /> : null}

            {(activeCategory === 'preteens' || activeCategory === 'teen') && healthTab === 'overview' ? (
              <TeenHealthCard estrogenLevel={dashboardData.metrics.estrogen} />
            ) : null}

            {(activeCategory === 'adult' || activeCategory === 'pregnant') && healthTab === 'overview' ? (
              <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                  title="Hemoglobin Level"
                  value={dashboardData.metrics.hemoglobin}
                  unit="g/dL"
                  highRisk={metricRiskFlags.hemoglobin}
                />
                <MetricCard
                  title="Estrogen Level"
                  value={dashboardData.metrics.estrogen}
                  unit="pg/mL"
                  highRisk={metricRiskFlags.estrogen}
                />
                <MetricCard
                  title="Vitamin Index"
                  value={dashboardData.metrics.vitaminIndex}
                  unit="VI"
                  highRisk={metricRiskFlags.vitaminIndex}
                />
                <MetricCard
                  title="Heart Rate"
                  value={dashboardData.metrics.heartRate}
                  unit="bpm"
                  highRisk={metricRiskFlags.heartRate}
                />
              </section>
            ) : null}

            {(activeCategory === 'adult' || activeCategory === 'pregnant') && healthTab === 'overview' ? (
              <ChartSection
                hemoglobinTrend={dashboardData.trends.hemoglobin}
                vitalTrend={dashboardData.trends.vitals}
              />
            ) : null}

            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
              <h2 className="mb-4 text-lg font-semibold text-slate-900">Care & Support Actions</h2>
              <div className="grid gap-3 md:grid-cols-3">
                <button
                  type="button"
                  className="rounded-lg bg-medicalBlue px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
                >
                  View Hygiene Education
                </button>
                <button
                  type="button"
                  className="rounded-lg bg-medicalBlue px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
                >
                  Request Patch Distribution
                </button>
                <button
                  type="button"
                  onClick={() => setShowAppointmentPopup(true)}
                  className="rounded-lg bg-medicalBlue px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
                >
                  Book Virtual Doctor Appointment
                </button>
              </div>
            </section>
          </div>
        </main>
      </div>

      <AlertPopup open={showAlertPopup} onClose={() => setShowAlertPopup(false)} />
      <SosAlertPopup
        open={showSosPopup}
        riskScore={dashboardData?.riskScore ?? 0}
        criticalType={dashboardData?.criticalType}
        emergencyContact={sessionUser.phone_number}
        onClose={() => setShowSosPopup(false)}
      />
      <VirtualAppointmentPopup open={showAppointmentPopup} onClose={() => setShowAppointmentPopup(false)} />
    </div>
  );
}
