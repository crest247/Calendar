import { describe, expect, it } from 'vitest'
import { earthlyMonth, earthlyMonthOf, nextEarthlyMonth } from './earthly'
import type { MonthId } from './monthParam'

const id = (year: number, month: number): MonthId => ({ year, month, leap: false })

describe('地支月', () => {
  it('2026-01 是子月：2025-12-07（大雪）～2026-01-04', () => {
    expect(earthlyMonth(id(2026, 1))).toEqual({ first: '2025-12-07', length: 29 })
  })

  it('2025-06 是巳月：2025-05-05（立夏）～2025-06-04', () => {
    expect(earthlyMonth(id(2025, 6))).toEqual({ first: '2025-05-05', length: 31 })
  })

  it('整個範圍：相鄰月份首尾相接，天數 29～32', () => {
    let cur: MonthId | null = id(2025, 6)
    let prevEnd: string | null = null
    let count = 0
    while (cur) {
      const m = earthlyMonth(cur)!
      expect(m).not.toBeNull()
      expect(m.length).toBeGreaterThanOrEqual(29)
      expect(m.length).toBeLessThanOrEqual(32)
      if (prevEnd) expect(m.first).toBe(prevEnd)
      prevEnd = new Date(Date.parse(`${m.first}T00:00:00Z`) + m.length * 86400000).toISOString().slice(0, 10)
      cur = nextEarthlyMonth(cur)
      count++
    }
    expect(count).toBe((2100 - 2025) * 12 + 7) // 2025-06 到 2100-12
  })

  it('某天所在的地支月：節那天算新的月', () => {
    expect(earthlyMonthOf('2025-12-06')).toEqual(id(2025, 12)) // 亥月
    expect(earthlyMonthOf('2025-12-07')).toEqual(id(2026, 1)) // 大雪起是子月
    expect(earthlyMonthOf('2026-01-04')).toEqual(id(2026, 1))
    expect(earthlyMonthOf('2026-01-05')).toEqual(id(2026, 2)) // 小寒起是丑月
    expect(earthlyMonthOf('2026-12-09')).toEqual(id(2027, 1)) // 2026-12-07 大雪後
  })
})
