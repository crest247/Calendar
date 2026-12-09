import { describe, expect, it } from 'vitest'
import { nextSolarMonth, prevSolarMonth, solarAvailable, solarMonth } from './solar'

const id = (year: number, month: number, leap = false) => ({ year, month, leap })

describe('國曆月', () => {
  it('1 日與天數', () => {
    expect(solarMonth(id(2026, 1))).toEqual({ first: '2026-01-01', length: 31 })
    expect(solarMonth(id(2026, 2))).toEqual({ first: '2026-02-01', length: 28 })
    expect(solarMonth(id(2028, 2))).toEqual({ first: '2028-02-01', length: 29 })
    expect(solarMonth(id(2026, 4))).toEqual({ first: '2026-04-01', length: 30 })
  })

  it('範圍：2025-06 到 2100-12', () => {
    expect(solarAvailable(id(2025, 5))).toBe(false)
    expect(solarAvailable(id(2025, 6))).toBe(true)
    expect(solarAvailable(id(2100, 12))).toBe(true)
    expect(solarAvailable(id(2101, 1))).toBe(false)
    expect(solarAvailable(id(2026, 1, true))).toBe(false)
  })

  it('上一月、下一月跨年；邊界回 null', () => {
    expect(prevSolarMonth(id(2026, 1))).toEqual(id(2025, 12))
    expect(nextSolarMonth(id(2025, 12))).toEqual(id(2026, 1))
    expect(prevSolarMonth(id(2025, 6))).toBeNull()
    expect(nextSolarMonth(id(2100, 12))).toBeNull()
  })
})
