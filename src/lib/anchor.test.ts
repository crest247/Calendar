import { describe, expect, it } from 'vitest'
import { defaultAnchor, moveAnchor } from './anchor'
import { buildMonthIn } from './month'

const days = (system: 'lunar' | 'solar' | 'earthly', year: number, month: number) =>
  buildMonthIn(system, { year, month, leap: false })!.days

describe('錨點', () => {
  it('載入時：今天在這個月就是今天，否則是第一天', () => {
    const lunar = days('lunar', 2026, 11) // 2026-12-09～2027-01-07
    expect(defaultAnchor(lunar, '2026-12-25')).toBe('2026-12-25')
    expect(defaultAnchor(lunar, '2027-01-07')).toBe('2027-01-07')
    expect(defaultAnchor(lunar, '2027-01-08')).toBe('2026-12-09')
    expect(defaultAnchor(lunar, '2026-12-08')).toBe('2026-12-09')
  })

  it('換月份：同一個第幾天', () => {
    const from = days('lunar', 2026, 11)
    const to = days('lunar', 2026, 12) // 2027-01-08 起
    expect(moveAnchor(from, to, '2026-12-09')).toBe('2027-01-08')
    expect(moveAnchor(from, to, '2026-12-20')).toBe('2027-01-19')
  })

  it('換月份：新月天數不夠取最後一天', () => {
    const from = days('earthly', 2027, 8) // 2027-07-07～2027-08-07，32 天
    const to = days('earthly', 2027, 9)
    expect(from).toHaveLength(32)
    expect(to.length).toBeLessThan(32)
    expect(moveAnchor(from, to, '2027-08-07')).toBe(to.at(-1)!.date)
  })

  it('往下一月再回上一月：天數夠時回到原來的位置', () => {
    const a = days('solar', 2026, 3)
    const b = days('solar', 2026, 4)
    const there = moveAnchor(a, b, '2026-03-15')
    expect(there).toBe('2026-04-15')
    expect(moveAnchor(b, a, there)).toBe('2026-03-15')
  })
})
