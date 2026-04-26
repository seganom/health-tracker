'use client'

import { useState } from 'react'
import { type DailyLog, formatDateHebrew } from '@/lib/utils'

type Props = { logs: DailyLog[] }

export function HistoryLog({ logs }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const reversed = [...logs].reverse()

  if (reversed.length === 0) {
    return (
      <section>
        <h2 className="text-xl font-black text-gray-900 mb-4">היסטוריה</h2>
        <div className="bg-gray-100 rounded-3xl p-8 text-center">
          <p className="text-gray-400 text-sm">אין עדיין רשומות</p>
        </div>
      </section>
    )
  }

  return (
    <section>
      <h2 className="text-xl font-black text-gray-900 mb-4">היסטוריה</h2>
      <div className="space-y-3">
        {reversed.map((log) => {
          const isSelected = selectedId === log.id
          return (
            <div key={log.id}>
              <button
                onClick={() => setSelectedId(isSelected ? null : log.id)}
                className="w-full text-right bg-white rounded-2xl px-5 py-4 border border-gray-100 shadow-sm flex justify-between items-center hover:border-gray-200 transition-colors"
              >
                <span className="text-sm font-bold text-gray-900">
                  {formatDateHebrew(log.date)}
                </span>
                <div className="flex gap-3 text-xs text-gray-400 font-medium">
                  {log.weight_kg !== null && (
                    <span className="bg-sky-100 text-sky-600 px-2 py-1 rounded-full">{log.weight_kg} ק&quot;ג</span>
                  )}
                  {log.steps !== null && (
                    <span className="bg-pink-100 text-pink-600 px-2 py-1 rounded-full">{log.steps.toLocaleString('he-IL')} צעדים</span>
                  )}
                </div>
              </button>
              {isSelected && (
                <div className="mx-2 bg-gray-900 rounded-b-2xl px-5 py-4 -mt-2 text-white">
                  <p className="font-bold mb-2 text-sm">{formatDateHebrew(log.date)}</p>
                  {log.weight_kg !== null ? (
                    <p className="text-white/70 text-sm">משקל: {log.weight_kg} ק&quot;ג</p>
                  ) : (
                    <p className="text-white/40 text-sm">לא נרשם משקל</p>
                  )}
                  {log.steps !== null ? (
                    <p className="text-white/70 text-sm">צעדים: {log.steps.toLocaleString('he-IL')}</p>
                  ) : (
                    <p className="text-white/40 text-sm">לא נרשמו צעדים</p>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
