// app/page.tsx
import { redirect } from 'next/navigation'
import dynamic from 'next/dynamic'
import { createClient } from '@/lib/supabase/server'
import { groupByWeek, todayISO } from '@/lib/utils'
import { TodayInput } from '@/components/TodayInput'
import { HistoryLog } from '@/components/HistoryLog'
import { LogoutButton } from '@/components/LogoutButton'

const WeightCharts = dynamic(
  () => import('@/components/WeightCharts').then((m) => m.WeightCharts),
  { ssr: false }
)

const StepsCharts = dynamic(
  () => import('@/components/StepsCharts').then((m) => m.StepsCharts),
  { ssr: false }
)

export default async function Dashboard() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: logs } = await supabase
    .from('daily_logs')
    .select('*')
    .order('date', { ascending: true })

  const allLogs = logs ?? []
  const weeklyAverages = groupByWeek(allLogs)
  const today = todayISO()
  const todayLog = allLogs.find((l) => l.date === today) ?? null

  return (
    <main className="max-w-md mx-auto px-4 py-6 space-y-8 pb-16">
      <header className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">מעקב בריאות</h1>
        <LogoutButton />
      </header>

      <TodayInput
        initialWeight={todayLog?.weight_kg ?? null}
        initialSteps={todayLog?.steps ?? null}
      />

      <WeightCharts logs={allLogs} weeklyAverages={weeklyAverages} />

      <StepsCharts logs={allLogs} weeklyAverages={weeklyAverages} />

      <HistoryLog logs={allLogs} />
    </main>
  )
}
