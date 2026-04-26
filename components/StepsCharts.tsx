'use client'

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { type DailyLog, type WeeklyAverage, formatDateHebrew } from '@/lib/utils'

type Props = {
  logs: DailyLog[]
  weeklyAverages: WeeklyAverage[]
}

export function StepsCharts({ logs, weeklyAverages }: Props) {
  const dailyData = logs
    .filter((l) => l.steps !== null)
    .map((l) => ({ date: formatDateHebrew(l.date), steps: l.steps }))

  const weeklyData = weeklyAverages
    .filter((w) => w.avgSteps !== null)
    .map((w) => ({ week: w.weekLabel, steps: w.avgSteps }))

  if (dailyData.length === 0) {
    return (
      <section>
        <h2 className="text-xl font-black text-gray-900 mb-4">צעדים</h2>
        <div className="bg-gray-100 rounded-3xl p-8 text-center">
          <p className="text-gray-400 text-sm">אין נתונים עדיין</p>
        </div>
      </section>
    )
  }

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-black text-gray-900">צעדים</h2>

      <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">יומי</p>
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={dailyData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f5" />
            <XAxis dataKey="date" tick={{ fontSize: 9, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 9, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
              formatter={(value) => [typeof value === 'number' ? value.toLocaleString('he-IL') : value, 'צעדים']}
            />
            <Line type="monotone" dataKey="steps" stroke="#111827" strokeWidth={2.5} dot={false} activeDot={{ r: 5, fill: '#111827' }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {weeklyData.length > 0 && (
        <div className="bg-pink-50 rounded-3xl p-5 border border-pink-100">
          <p className="text-xs font-semibold text-pink-400 uppercase tracking-widest mb-4">ממוצע שבועי</p>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={weeklyData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#fce7f3" />
              <XAxis dataKey="week" tick={{ fontSize: 9, fill: '#f9a8d4' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 9, fill: '#f9a8d4' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                formatter={(value) => [typeof value === 'number' ? value.toLocaleString('he-IL') : value, 'ממוצע']}
              />
              <Bar dataKey="steps" fill="#f9a8d4" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}
