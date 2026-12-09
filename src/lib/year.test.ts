import { describe, expect, it } from 'vitest'
import { shiftYear, yearLabel } from './year'

describe('年份', () => {
  it('國曆月：網址的年', () => {
    expect(yearLabel('solar', { year: 2026, month: 2 })).toBe('2026年')
    expect(yearLabel('solar', { year: 2100, month: 12 })).toBe('2100年')
  })

  it('農曆月：網址的年取干支', () => {
    expect(yearLabel('lunar', { year: 2025, month: 12 })).toBe('乙巳年')
    expect(yearLabel('lunar', { year: 2026, month: 1 })).toBe('丙午年')
    expect(yearLabel('lunar', { year: 2100, month: 6 })).toBe('庚申年')
  })

  it('地支月：子月、丑月（m 的月份 01、02）用前一年', () => {
    expect(yearLabel('earthly', { year: 2026, month: 1 })).toBe('乙巳年')
    expect(yearLabel('earthly', { year: 2026, month: 2 })).toBe('乙巳年')
    expect(yearLabel('earthly', { year: 2026, month: 3 })).toBe('丙午年')
    expect(yearLabel('earthly', { year: 2025, month: 6 })).toBe('乙巳年')
    expect(yearLabel('earthly', { year: 2100, month: 12 })).toBe('庚申年')
  })

  it('切換年份：月份不變，閏月變成非閏月', () => {
    expect(shiftYear({ year: 2025, month: 6, leap: true }, 1)).toEqual({ year: 2026, month: 6, leap: false })
    expect(shiftYear({ year: 2026, month: 3, leap: false }, -1)).toEqual({ year: 2025, month: 3, leap: false })
  })
})
