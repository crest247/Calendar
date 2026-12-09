import { describe, expect, it } from 'vitest'
import { nextMonth } from './lunar'
import { available, monthContaining } from './switchSystem'

const id = (year: number, month: number, leap = false) => ({ year, month, leap })

describe('切換月制：包含這一天的月', () => {
  it('2026-12-10（農曆 2026 冬月初一）', () => {
    expect(monthContaining('lunar', '2026-12-10')).toEqual(id(2026, 11))
    expect(monthContaining('solar', '2026-12-10')).toEqual(id(2026, 12))
    expect(monthContaining('earthly', '2026-12-10')).toEqual(id(2027, 1))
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
