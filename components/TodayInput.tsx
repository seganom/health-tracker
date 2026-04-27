'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { todayISO } from '@/lib/utils'
import { ScaleIllustration } from './illustrations/ScaleIllustration'
import { SneakerIllustration } from './illustrations/SneakerIllustration'

type Props = {
  initialWeight: number | null
  initialSteps: number | null
}

export function TodayInput({ initialWeight, initialSteps }: Props) {
  const [weight, setWeight] = useState(initialWeight?.toString() ?? '')
  const [steps, setSteps] = useState(initialSteps?.toString() ?? '')
  const [savingWeight, setSavingWeight] = useState(false)
  const [savedWeight, setSavedWeight] = useState(false)
  const [savingSteps, setSavingSteps] = useState(false)
  const [savedSteps, setSavedSteps] = useState(false)
  const router = useRouter()

  async function upsert(fields: { weight_kg?: number | null; steps?: number | null }) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    await supabase.from('daily_logs').upsert(
      { user_id: user!.id, date: todayISO(), ...fields },
      { onConflict: 'user_id,date' }
    )
    router.refresh()
  }

  async function handleWeightSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSavingWeight(true)
    await upsert({ weight_kg: weight ? parseFloat(weight) : null })
    setSavingWeight(false)
    setSavedWeight(true)
    setTimeout(() => setSavedWeight(false), 2000)
  }

  async function handleStepsSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSavingSteps(true)
    await upsert({ steps: steps ? parseInt(steps, 10) : null })
    setSavingSteps(false)
    setSavedSteps(true)
    setTimeout(() => setSavedSteps(false), 2000)
  }

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-black text-gray-900">יומן היום</h2>

      {/* Weight — morning */}
      <form onSubmit={handleWeightSubmit}>
        <div className="bg-gray-900 rounded-3xl p-5 text-white">
          <p className="text-white/40 text-xs font-semibold uppercase tracking-widest mb-4">בוקר · משקל</p>
          <div className="flex items-center gap-4 mb-5">
            <div className="bg-white/10 rounded-2xl p-3">
              <ScaleIllustration size={40} />
            </div>
            <input
              type="number"
              step="0.1"
              min="0"
              max="300"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="85.0"
              className="flex-1 bg-transparent text-white text-4xl font-black focus:outline-none placeholder-white/20 w-0"
            />
            <span className="text-white/40 text-sm font-medium">ק&quot;ג</span>
          </div>
          <button
            type="submit"
            disabled={savingWeight}
            className="w-full py-3 bg-white text-gray-900 rounded-full font-bold text-sm hover:bg-gray-100 transition-colors disabled:opacity-50"
          >
            {savingWeight ? 'שומר...' : savedWeight ? '✓ נשמר!' : 'שמור משקל'}
          </button>
        </div>
      </form>

      {/* Steps — evening */}
      <form onSubmit={handleStepsSubmit}>
        <div className="bg-sky-950 rounded-3xl p-5 text-white">
          <p className="text-white/40 text-xs font-semibold uppercase tracking-widest mb-4">ערב · צעדים</p>
          <div className="flex items-center gap-4 mb-5">
            <div className="bg-white/10 rounded-2xl p-3">
              <SneakerIllustration size={40} />
            </div>
            <input
              type="number"
              min="0"
              max="100000"
              value={steps}
              onChange={(e) => setSteps(e.target.value)}
              placeholder="8,000"
              className="flex-1 bg-transparent text-white text-4xl font-black focus:outline-none placeholder-white/20 w-0"
            />
            <span className="text-white/40 text-sm font-medium">צעדים</span>
          </div>
          <button
            type="submit"
            disabled={savingSteps}
            className="w-full py-3 bg-white text-gray-900 rounded-full font-bold text-sm hover:bg-gray-100 transition-colors disabled:opacity-50"
          >
            {savingSteps ? 'שומר...' : savedSteps ? '✓ נשמר!' : 'שמור צעדים'}
          </button>
        </div>
      </form>
    </section>
  )
}
