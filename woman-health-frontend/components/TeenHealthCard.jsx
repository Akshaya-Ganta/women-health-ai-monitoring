import PeriodTracker from '@/components/PeriodTracker';
import PhaseInfoCard from '@/components/PhaseInfoCard';

export default function TeenHealthCard({ estrogenLevel }) {
  return (
    <section className="space-y-4 rounded-xl border border-pink-100 bg-white p-4 shadow-card transition-all duration-300">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Teen Health Dashboard</h2>
        <p className="text-sm text-slate-600">Period cycle tracking, menstrual phase insights, and care guidance.</p>
      </div>

      <PeriodTracker />
      <PhaseInfoCard estrogenLevel={estrogenLevel} />
    </section>
  );
}
