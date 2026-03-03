'use client';

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

function ChartCard({ title, data, dataKey, stroke }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
      <h3 className="mb-4 text-base font-semibold text-slate-900">{title}</h3>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
            <XAxis dataKey="day" tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: 12, borderColor: '#E2E8F0' }} />
            <Line
              type="monotone"
              dataKey={dataKey}
              stroke={stroke}
              strokeWidth={2.5}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default function ChartSection({ hemoglobinTrend, vitalTrend }) {
  return (
    <section className="grid gap-4 xl:grid-cols-2">
      <ChartCard
        title="Hemoglobin Trend"
        data={hemoglobinTrend}
        dataKey="hemoglobin"
        stroke="#1E3A8A"
      />
      <ChartCard title="Vital Signs Trend" data={vitalTrend} dataKey="value" stroke="#2563EB" />
    </section>
  );
}
