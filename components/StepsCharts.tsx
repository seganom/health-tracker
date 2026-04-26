// components/StepsCharts.tsx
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
        <h2 className="text-lg font-semibold text-gray-700 mb-3">צעדים</h2>
        <p className="text-gray-400 text-sm text-center py-8">אין נתונים עדיין</p>
      </section>
    )
  }

  return (
    <section className="space-y-6">
      <h2 className="text-lg font-semibold text-gray-700">צעדים</h2>

      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <h3 className="text-sm font-medium text-gray-500 mb-3">יומי</h3>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={dailyData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="date" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip
              formatter={(value) => [typeof value === 'number' ? value.toLocaleString('he-IL') : value, 'צעדים']}
            />
            <Line
              type="monotone"
              dataKey="steps"
              stroke="#2DD4BF"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {weeklyData.length > 0 && (
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <h3 className="text-sm font-medium text-gray-500 mb-3">ממוצע שבועי</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={weeklyData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="week" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip
                formatter={(value) => [typeof value === 'number' ? value.toLocaleString('he-IL') : value, 'ממוצע']}
              />
              <Bar dataKey="steps" fill="#2DD4BF" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}
