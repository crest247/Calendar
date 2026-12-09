import { describe, expect, it } from 'vitest'
import { LUNAR_MONTHS, SOLAR_TERM_DAYS } from '../data/lunar'
import { lunarDate, lunarMonth, nextMonth, prevMonth, solarTerms } from './lunar'

const id = (year: number, month: number, leap = false) => ({ year, month, leap })

describe('lunarMonth', () => {
  it('2026 冬月：初一 2026-12-09，30 天', () => {
    expect(lunarMonth(id(2026, 11))).toEqual({ first: '2026-12-09', length: 30 })
  })

  it('2025 閏六月：初一 2025-07-25，29 天；下個月是七月（8/23）', () => {
    expect(lunarMonth(id(2025, 6, true))).toEqual({ first: '2025-07-25', length: 29 })
    expect(nextMonth(id(2025, 6, true))).toEqual(id(2025, 7))
    expect(lunarMonth(id(2025, 7))?.first).toBe('2025-08-23')
  })

  it('2033 閏十一月（calendar-systems.md 範例）', () => {
    expect(lunarMonth(id(2033, 11, true))?.first).toBe('2033-12-22')
    expect(prevMonth(id(2033, 11, true))).toEqual(id(2033, 11))
    expect(lunarMonth(id(2033, 11))?.first).toBe('2033-11-22')
    expect(nextMonth(id(2033, 11, true))).toEqual(id(2033, 12))
    expect(lunarMonth(id(2033, 12))?.first).toBe('2034-01-20')
  })

  it('Intl 會算錯的月份', () => {
    expect(lunarMonth(id(2018, 10))?.first).toBe('2018-11-08')
    expect(lunarMonth(id(2027, 1))?.first).toBe('2027-02-06')
    expect(lunarMonth(id(2030, 1))?.first).toBe('2030-02-03')
  })

  it('臘月屬於前一個農曆年', () => {
    expect(lunarMonth(id(2026, 12))?.first).toBe('2027-01-08')
    expect(nextMonth(id(2026, 12))).toEqual(id(2027, 1))
  })

  it('不存在的月份回 null', () => {
    expect(lunarMonth(id(2026, 6, true))).toBeNull()
    expect(lunarMonth(id(2200, 1))).toBeNull()
  })
})

describe('lunarDate', () => {
  it('初一、月底、跨國曆年', () => {
    expect(lunarDate('2026-12-09')).toEqual({ ...id(2026, 11), day: 1 })
    expect(lunarDate('2027-01-07')).toEqual({ ...id(2026, 11), day: 30 })
    expect(lunarDate('2027-01-08')).toEqual({ ...id(2026, 12), day: 1 })
    expect(lunarDate('2025-08-22')).toEqual({ ...id(2025, 6, true), day: 29 })
  })

  it('資料範圍外回 null', () => {
    expect(lunarDate('1900-12-31')).toBeNull()
    expect(lunarDate('2101-01-01')).toBeNull()
  })
})

describe('solarTerms', () => {
  it('2026 年 24 個日期等於 calendar-systems.md 範例', () => {
    expect(solarTerms(2026).map((t) => Number(t.date.slice(8)))).toEqual([
      5, 20, 4, 18, 5, 20, 5, 20, 5, 21, 5, 21, 7, 23, 7, 23, 7, 23, 8, 23, 7, 22, 7, 22,
    ])
  })

  it('個別節氣', () => {
    expect(solarTerms(2025)).toContainEqual({ date: '2025-08-07', name: '立秋' })
    expect(solarTerms(2026)).toContainEqual({ date: '2026-12-22', name: '冬至' })
    expect(solarTerms(2027)).toContainEqual({ date: '2027-01-05', name: '小寒' })
  })

  it('清明寫成清明節', () => {
    const names = solarTerms(2026).map((t) => t.name)
    expect(names).toContain('清明節')
    expect(names).not.toContain('清明')
  })
})

describe('資料檔整體檢查', () => {
  it('月份表從 1901 到 2100 連續，每月 29 或 30 天', () => {
    expect(LUNAR_MONTHS[0][0].startsWith('1901-')).toBe(true)
    expect(LUNAR_MONTHS.at(-1)![0].startsWith('2100-')).toBe(true)
    for (let i = 0; i + 1 < LUNAR_MONTHS.length; i++) {
      const len = (Date.parse(LUNAR_MONTHS[i + 1][0]) - Date.parse(LUNAR_MONTHS[i][0])) / 86400000
      expect([29, 30], `${LUNAR_MONTHS[i][0]}`).toContain(len)
    }
  })

  it('月份依序遞增，閏月接在同名月份後面，每年最多一個閏月', () => {
    const leapsPerYear = new Map<number, number>()
    for (let i = 1; i < LUNAR_MONTHS.length; i++) {
      const [first, m, leap] = LUNAR_MONTHS[i]
      const [, pm] = LUNAR_MONTHS[i - 1]
      expect(m, first).toBe(leap ? pm : (pm % 12) + 1)
      if (leap) {
        const y = lunarDate(first)!.year
        leapsPerYear.set(y, (leapsPerYear.get(y) ?? 0) + 1)
      }
    }
    expect(Math.max(...leapsPerYear.values())).toBe(1)
  })

  it('每年 24 個節氣', () => {
    for (let y = 1901; y <= 2100; y++) expect(SOLAR_TERM_DAYS[y], String(y)).toHaveLength(24)
  })
})
