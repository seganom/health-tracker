'use client'

import { WeightCharts } from './WeightCharts'
import { StepsCharts } from './StepsCharts'
import { type DailyLog, type WeeklyAverage } from '@/lib/utils'

type Props = {
  logs: DailyLog[]
  weeklyAverages: WeeklyAverage[]
}

export function DashboardCharts({ logs, weeklyAverages }: Props) {
  return (
    <>
      <WeightCharts logs={logs} weeklyAverages={weeklyAverages} />
      <StepsCharts logs={logs} weeklyAverages={weeklyAverages} />
    </>
  )
}
