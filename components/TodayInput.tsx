// components/TodayInput.tsx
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
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    await supabase.from('daily_logs').upsert(
      {
        user_id: user!.id,
        date: todayISO(),
        weight_kg: weight ? parseFloat(weight) : null,
        steps: steps ? parseInt(steps, 10) : null,
      },
      { onConflict: 'user_id,date' }
    )

    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
    router.refresh()
  }

  return (
    <section>
      <h2 className="text-lg font-semibold text-gray-700 mb-3">יומן היום</h2>
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl p-4 shadow-sm text-center">
            <div className="flex justify-center mb-2">
              <ScaleIllustration size={44} />
            </div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              משקל (ק&quot;ג)
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="300"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="85.0"
              className="w-full text-center px-2 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400 text-lg font-medium"
            />
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm text-center">
            <div className="flex justify-center mb-2">
              <SneakerIllustration size={44} />
            </div>
            <label className="block text-sm font-medium text-gray-600 mb-1">צעדים</label>
            <input
              type="number"
              min="0"
              max="100000"
              value={steps}
              onChange={(e) => setSteps(e.target.value)}
              placeholder="8000"
              className="w-full text-center px-2 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400 text-lg font-medium"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="mt-4 w-full py-3 bg-teal-400 text-white rounded-xl font-medium text-base hover:bg-teal-500 transition-colors disabled:opacity-50"
        >
          {saving ? 'שומר...' : saved ? '✓ נשמר!' : 'שמור היום'}
        </button>
      </form>
    </section>
  )
}
