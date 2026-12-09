// calendar-systems.md「年份」：國曆月顯示 2026年，農曆月、地支月顯示干支年（丙午年）
import { EARTHLY_CHARS } from './monthChars'
import type { MonthSystem } from './systemParam'
import type { MonthId } from './monthParam'

const STEM_CHARS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']

/** 干支年：2025=乙巳、2026=丙午 */
function ganzhi(year: number) {
  return STEM_CHARS[(year - 4) % 10] + EARTHLY_CHARS[(year - 4) % 12]
}

/**
 * 畫面上的年份：用網址 ?m= 的年。
 * 地支月只有子月、丑月（m 的月份 01、02）是立春前，還在前一年的干支年。
 */
export function yearLabel(system: MonthSystem, { year, month }: Pick<MonthId, 'year' | 'month'>) {
  if (system === 'solar') return `${year}年`
  if (system === 'earthly' && month <= 2) return `${ganzhi(year - 1)}年`
  return `${ganzhi(year)}年`
}

/** 切換年份：月份不變，閏月切到另一年的非閏月（另一年沒有那個閏月） */
export function shiftYear(id: MonthId, delta: number): MonthId {
  return { year: id.year + delta, month: id.month, leap: false }
}
