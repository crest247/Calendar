import { describe, expect, test } from 'vitest'
import { nextMonth } from './lunar'
import { buildMonth, buildSolarMonth, type MonthPeriod } from './month'
import type { MonthId } from './monthParam'

/** 從某個農曆月起連續 n 個月的所有期間（同一段連假在多個月出現只算一次） */
function periodsFrom(id: MonthId, n: number): MonthPeriod[] {
  const seen = new Map<string, MonthPeriod>()
  let cur: MonthId | null = id
  for (let i = 0; i < n && cur; i++) {
    for (const p of buildMonth(cur)!.periods) seen.set(p.start + p.name, p)
    cur = nextMonth(cur)
  }
  return [...seen.values()].sort((a, b) => a.start.localeCompare(b.start))
}

const brief = (p: MonthPeriod) => `${p.start}～${p.end} ${p.name} ${p.hue}`

describe('連假', () => {
  test('2026 全年', () => {
    // 2025 冬月（12/20 起）到 2026 冬月，涵蓋 2026 整年
    const list = periodsFrom({ year: 2025, month: 11, leap: false }, 14)
      .filter((p) => p.start.startsWith('2026-'))
      .map(brief)
    expect(list).toEqual([
      '2026-02-14～2026-02-22 春節連假 橙',
      '2026-02-27～2026-03-01 228連假 橙',
      '2026-04-03～2026-04-06 清明連假 綠',
      '2026-05-01～2026-05-03 勞動連假 橙',
      '2026-06-19～2026-06-21 端午連假 橙',
      '2026-09-25～2026-09-28 中秋教師連假 黃',
      '2026-10-09～2026-10-11 國慶連假 橙',
      '2026-10-24～2026-10-26 光復連假 橙',
      '2026-12-25～2026-12-27 聖誕連假 橙',
    ])
  })

  test('跨月的連假在兩個月都列（2026 國慶 10/9～10/11，九月初一 10/10）', () => {
    const p8 = buildMonth({ year: 2026, month: 8, leap: false })!.periods.map(brief)
    const p9 = buildMonth({ year: 2026, month: 9, leap: false })!.periods.map(brief)
    expect(p8).toContain('2026-10-09～2026-10-11 國慶連假 橙')
    expect(p9).toEqual(['2026-10-09～2026-10-11 國慶連假 橙', '2026-10-24～2026-10-26 光復連假 橙'])
  })

  test('兩天不算連假（2061 9/27、9/28）', () => {
    const list = buildMonth({ year: 2061, month: 8, leap: false })!.periods
    expect(list.filter((p) => p.start.startsWith('2061-09'))).toEqual([])
  })

  test('2042 中秋＝教師節：9/26～9/29，簡稱依日期先後', () => {
    const list = buildMonth({ year: 2042, month: 8, leap: false })!.periods.map(brief)
    expect(list).toContain('2042-09-26～2042-09-29 教師中秋連假 黃')
  })
})

describe('國曆月', () => {
  test('2026-02：28 天，從 2/1 到 2/28，有春節與連假', () => {
    const m = buildSolarMonth({ year: 2026, month: 2, leap: false })!
    expect(m.days.length).toBe(28)
    expect(m.days[0].date).toBe('2026-02-01')
    expect(m.days[27].date).toBe('2026-02-28')
    expect(m.events.some((e) => e.date === '2026-02-17' && e.name === '春節')).toBe(true)
    expect(m.periods.map(brief)).toContain('2026-02-14～2026-02-22 春節連假 橙')
  })

  test('超出範圍或閏月 → null；邊界 2025-06、2100-12 可以建', () => {
    expect(buildSolarMonth({ year: 2025, month: 5, leap: false })).toBeNull()
    expect(buildSolarMonth({ year: 2026, month: 1, leap: true })).toBeNull()
    expect(buildSolarMonth({ year: 2025, month: 6, leap: false })!.days.length).toBe(30)
    expect(buildSolarMonth({ year: 2100, month: 12, leap: false })!.days.length).toBe(31)
  })
})
