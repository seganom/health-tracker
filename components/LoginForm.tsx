'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const supabase = createClient()
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password })

    if (authError) {
      setError('אימייל או סיסמה שגויים')
      setLoading(false)
      return
    }

    router.push('/')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">אימייל</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-4 py-3 bg-gray-100 rounded-2xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
          required
        />
      </div>
      <div>
        <label className="block text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">סיסמה</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-4 py-3 bg-gray-100 rounded-2xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
          required
        />
      </div>
      {error && <p className="text-red-500 text-sm text-center">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="w-full py-4 bg-gray-900 text-white rounded-full font-bold text-base hover:bg-gray-800 transition-colors disabled:opacity-50 mt-2"
      >
        {loading ? 'מתחבר...' : 'התחבר'}
      </button>
    </form>
  )
}
