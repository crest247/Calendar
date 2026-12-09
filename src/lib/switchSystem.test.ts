import { describe, expect, it } from 'vitest'
import { nextMonth } from './lunar'
import { available, clampDate, monthContaining } from './switchSystem'
import { buildMonthIn } from './month'
import { lunarMonth } from './lunar'

const id = (year: number, month: number, leap = false) => ({ year, month, leap })

describe('切換月制：包含這一天的月', () => {
  it('2026-12-09（農曆 2026 冬月初一）', () => {
    expect(monthContaining('lunar', '2026-12-09')).toEqual(id(2026, 11))
    expect(monthContaining('solar', '2026-12-09')).toEqual(id(2026, 12))
    expect(monthContaining('earthly', '2026-12-09')).toEqual(id(2027, 1))
  })

  it('2025-12-07（大雪，地支月 2026-01 的第一天）', () => {
    expect(monthContaining('earthly', '2025-12-07')).toEqual(id(2026, 1))
    expect(monthContaining('solar', '2025-12-07')).toEqual(id(2025, 12))
    expect(monthContaining('earthly', '2025-12-06')).toEqual(id(2025, 12))
  })

  it('農曆閏月的日子回閏月', () => {
    expect(monthContaining('lunar', '2025-08-01')).toEqual(id(2025, 6, true))
  })

  it('太早：回最早的月', () => {
    expect(monthContaining('solar', '2025-05-05')).toEqual(id(2025, 6))
    expect(monthContaining('lunar', '2025-05-05')).toEqual(id(2025, 5))
    expect(monthContaining('earthly', '2025-05-05')).toEqual(id(2025, 6))
  })

  it('太晚：回最晚的月', () => {
    expect(monthContaining('solar', '2101-01-01')).toEqual(id(2100, 12))
    expect(monthContaining('earthly', '2101-01-01')).toEqual(id(2100, 12))
    const last = monthContaining('lunar', '2100-12-31')
    expect(available('lunar', last)).toBe(true)
    expect(available('lunar', nextMonth(last))).toBe(false)
  })
})

describe('把日期夾進月制的範圍', () => {
  it('範圍內不變', () => {
    expect(clampDate('lunar', '2026-12-09')).toBe('2026-12-09')
    expect(clampDate('solar', '2026-12-09')).toBe('2026-12-09')
    expect(clampDate('earthly', '2026-12-09')).toBe('2026-12-09')
  })

  it('太早：最早月的第一天', () => {
    expect(clampDate('solar', '2025-05-05')).toBe('2025-06-01')
    expect(clampDate('earthly', '2025-05-04')).toBe('2025-05-05')
    expect(clampDate('lunar', '2025-05-05')).toBe(lunarMonth(id(2025, 5))!.first)
  })

  it('太晚：最晚月的最後一天', () => {
    expect(clampDate('solar', '2101-01-05')).toBe('2100-12-31')
    expect(clampDate('earthly', '2101-01-01')).toBe(buildMonthIn('earthly', id(2100, 12))!.days.at(-1)!.date)
    const last = monthContaining('lunar', '2100-12-31')
    expect(clampDate('lunar', '2100-12-31')).toBe(buildMonthIn('lunar', last)!.days.at(-1)!.date)
  })

  it('夾過的日期一定在 monthContaining 找到的月裡', () => {
    for (const system of ['lunar', 'solar', 'earthly'] as const) {
      for (const date of ['2025-01-01', '2025-05-05', '2026-12-09', '2100-12-31', '2101-01-01']) {
        const a = clampDate(system, date)
        const days = buildMonthIn(system, monthContaining(system, a))!.days
        expect(days.some((d) => d.date === a)).toBe(true)
      }
    }
  })
})
