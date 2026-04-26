// lib/utils.ts
import { format, getISOWeek, getYear } from 'date-fns'

export type DailyLog = {
  id: string
  user_id: string
  date: string
  weight_kg: number | null
  steps: number | null
  created_at: string
}

export type WeeklyAverage = {
  week: string
  weekLabel: string
  avgWeight: number | null
  avgSteps: number | null
}

export function groupByWeek(logs: DailyLog[]): WeeklyAverage[] {
  const weekMap = new Map<string, { weights: number[]; steps: number[]; label: string }>()

  for (const log of logs) {
    const date = new Date(log.date + 'T12:00:00')
    const year = getYear(date)
    const week = getISOWeek(date)
    const key = `${year}-W${String(week).padStart(2, '0')}`

    if (!weekMap.has(key)) {
      weekMap.set(key, { weights: [], steps: [], label: `שבוע ${week}` })
    }
    const entry = weekMap.get(key)!
    if (log.weight_kg !== null) entry.weights.push(log.weight_kg)
    if (log.steps !== null) entry.steps.push(log.steps)
  }

  return Array.from(weekMap.entries()).map(([week, { weights, steps, label }]) => ({
    week,
    weekLabel: label,
    avgWeight:
      weights.length > 0
        ? Math.round((weights.reduce((a, b) => a + b, 0) / weights.length) * 10) / 10
        : null,
    avgSteps:
      steps.length > 0
        ? Math.round(steps.reduce((a, b) => a + b, 0) / steps.length)
        : null,
  }))
}

export function formatDateHebrew(dateStr: string): string {
  const date = new Date(dateStr + 'T12:00:00')
  return format(date, 'dd/MM/yyyy')
}

export function todayISO(): string {
  return format(new Date(), 'yyyy-MM-dd')
}
