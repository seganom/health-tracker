// components/HistoryLog.tsx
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
        <h2 className="text-lg font-semibold text-gray-700 mb-3">היסטוריה</h2>
        <p className="text-gray-400 text-sm text-center py-8">אין עדיין רשומות</p>
      </section>
    )
  }

  return (
    <section>
      <h2 className="text-lg font-semibold text-gray-700 mb-3">היסטוריה</h2>
      <div className="space-y-2">
        {reversed.map((log) => {
          const isSelected = selectedId === log.id
          return (
            <div key={log.id}>
              <button
                onClick={() => setSelectedId(isSelected ? null : log.id)}
                className="w-full text-right bg-white rounded-xl px-4 py-3 shadow-sm flex justify-between items-center hover:bg-gray-50 transition-colors"
              >
                <span className="text-teal-500 text-sm font-medium">
                  {formatDateHebrew(log.date)}
                </span>
                <div className="flex gap-4 text-sm text-gray-500">
                  {log.weight_kg !== null && <span>{log.weight_kg} ק&quot;ג</span>}
                  {log.steps !== null && (
                    <span>{log.steps.toLocaleString('he-IL')} צעדים</span>
                  )}
                </div>
              </button>
              {isSelected && (
                <div className="mx-1 bg-teal-50 rounded-b-xl px-4 py-3 -mt-1 border-t border-teal-100">
                  <p className="font-medium text-gray-700 mb-1">
                    {formatDateHebrew(log.date)}
                  </p>
                  {log.weight_kg !== null ? (
                    <p className="text-gray-600 text-sm">משקל: {log.weight_kg} ק&quot;ג</p>
                  ) : (
                    <p className="text-gray-400 text-sm">לא נרשם משקל</p>
                  )}
                  {log.steps !== null ? (
                    <p className="text-gray-600 text-sm">
                      צעדים: {log.steps.toLocaleString('he-IL')}
                    </p>
                  ) : (
                    <p className="text-gray-400 text-sm">לא נרשמו צעדים</p>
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
