// lib/utils.test.ts
import { groupByWeek, formatDateHebrew, todayISO, type DailyLog } from './utils'

const mockLog = (date: string, weight_kg: number | null, steps: number | null): DailyLog => ({
  id: date,
  user_id: 'user1',
  date,
  weight_kg,
  steps,
  created_at: date,
})

describe('groupByWeek', () => {
  it('returns empty array for empty input', () => {
    expect(groupByWeek([])).toEqual([])
  })

  it('groups three logs in the same week into one entry with correct averages', () => {
    const logs = [
      mockLog('2026-04-20', 80.0, 8000),
      mockLog('2026-04-21', 80.5, 9000),
      mockLog('2026-04-22', 79.5, 7000),
    ]
    const result = groupByWeek(logs)
    expect(result).toHaveLength(1)
    expect(result[0].avgWeight).toBe(80.0)
    expect(result[0].avgSteps).toBe(8000)
  })

  it('returns two entries for logs in different weeks', () => {
    const logs = [
      mockLog('2026-04-20', 80.0, 8000),
      mockLog('2026-04-27', 79.0, 9000),
    ]
    const result = groupByWeek(logs)
    expect(result).toHaveLength(2)
  })

  it('computes avgWeight from non-null values only, ignoring null', () => {
    const logs = [
      mockLog('2026-04-20', null, 8000),
      mockLog('2026-04-21', 80.0, null),
    ]
    const result = groupByWeek(logs)
    expect(result[0].avgWeight).toBe(80.0)
    expect(result[0].avgSteps).toBe(8000)
  })

  it('returns null averages when all values in week are null', () => {
    const logs = [mockLog('2026-04-20', null, null)]
    const result = groupByWeek(logs)
    expect(result[0].avgWeight).toBeNull()
    expect(result[0].avgSteps).toBeNull()
  })
})

describe('formatDateHebrew', () => {
  it('formats ISO date string as dd/MM/yyyy', () => {
    expect(formatDateHebrew('2026-04-26')).toBe('26/04/2026')
  })

  it('pads single-digit day and month', () => {
    expect(formatDateHebrew('2026-01-05')).toBe('05/01/2026')
  })
})

describe('todayISO', () => {
  it('returns a string matching YYYY-MM-DD format', () => {
    expect(todayISO()).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})
