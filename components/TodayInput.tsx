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
      <h2 className="text-xl font-black text-gray-900 mb-4">יומן היום</h2>

      {/* Dark featured card */}
      <div className="bg-gray-900 rounded-3xl p-5 text-white">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-4 mb-5">

            {/* Weight input */}
            <div className="bg-white/10 rounded-2xl p-4 text-center">
              <div className="flex justify-center mb-3">
                <ScaleIllustration size={44} />
              </div>
              <p className="text-white/60 text-xs font-medium mb-2">משקל (ק&quot;ג)</p>
              <input
                type="number"
                step="0.1"
                min="0"
                max="300"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="85.0"
                className="w-full text-center bg-transparent text-white text-2xl font-black focus:outline-none placeholder-white/30"
              />
            </div>

            {/* Steps input */}
            <div className="bg-sky-400/20 rounded-2xl p-4 text-center">
              <div className="flex justify-center mb-3">
                <SneakerIllustration size={44} />
              </div>
              <p className="text-white/60 text-xs font-medium mb-2">צעדים</p>
              <input
                type="number"
                min="0"
                max="100000"
                value={steps}
                onChange={(e) => setSteps(e.target.value)}
                placeholder="8000"
                className="w-full text-center bg-transparent text-white text-2xl font-black focus:outline-none placeholder-white/30"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-4 bg-white text-gray-900 rounded-full font-bold text-base hover:bg-gray-100 transition-colors disabled:opacity-50"
          >
            {saving ? 'שומר...' : saved ? '✓ נשמר!' : 'שמור היום'}
          </button>
        </form>
      </div>
    </section>
  )
}
