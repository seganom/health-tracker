// app/page.tsx
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { groupByWeek, todayISO } from '@/lib/utils'
import { TodayInput } from '@/components/TodayInput'
import { HistoryLog } from '@/components/HistoryLog'
import { LogoutButton } from '@/components/LogoutButton'
import { DashboardCharts } from '@/components/DashboardCharts'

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
    <main className="max-w-md mx-auto px-5 pt-8 pb-16 space-y-8 bg-white min-h-screen">
      <header className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-black text-gray-900">שלום! 👋</h1>
          <p className="text-gray-400 text-sm mt-1">בוא נראה איך אתה מתקדם</p>
        </div>
        <LogoutButton />
      </header>

      <TodayInput
        initialWeight={todayLog?.weight_kg ?? null}
        initialSteps={todayLog?.steps ?? null}
      />

      <DashboardCharts logs={allLogs} weeklyAverages={weeklyAverages} />

      <HistoryLog logs={allLogs} />
    </main>
  )
}
