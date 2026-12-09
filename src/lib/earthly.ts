// 地支月（calendar-systems.md「地支月」）：從一個「節」到下一個「節」
// ?m=YYYY-MM 的 MM = 這個月結束的那個節所在的國曆月，所以 01 = 子、02 = 丑……12 = 亥
// 月份 key 和國曆月一樣是國曆年月，範圍、上一月、下一月直接用 solar.ts
import { solarTerms } from './lunar'
import { nextSolarMonth, prevSolarMonth, solarAvailable } from './solar'
import type { MonthId } from './monthParam'

export const earthlyAvailable = solarAvailable
export const prevEarthlyMonth = prevSolarMonth
export const nextEarthlyMonth = nextSolarMonth

/** 某年的第 n 個節（n = 1～12：小寒、立春……大雪）的國曆日期；沒有資料回 null */
function jie(year: number, n: number): string | null {
  return solarTerms(year)[2 * (n - 1)]?.date ?? null
}

const DAY_MS = 86400000

/** 地支月的第一天與天數；查不到（超出資料範圍）回 null */
export function earthlyMonth({ year, month }: MonthId): { first: string; length: number } | null {
  // 起點是前一個節（子月是前一年的大雪），終點是這個月的節，那天已算下個月
  const first = month === 1 ? jie(year - 1, 12) : jie(year, month - 1)
  const end = jie(year, month)
  if (!first || !end) return null
  const length = Math.round((Date.parse(`${end}T00:00:00Z`) - Date.parse(`${first}T00:00:00Z`)) / DAY_MS)
  return { first, length }
}

/** 某天（YYYY-MM-DD）所在的地支月 */
export function earthlyMonthOf(date: string): MonthId {
  const year = Number(date.slice(0, 4))
  const month = Number(date.slice(5, 7))
  // 節那天算新的月：今天比這個月的節早，還在這個節所結束的月；否則進入下一個月
  const end = jie(year, month)
  if (end && date < end) return { year, month, leap: false }
  return month === 12 ? { year: year + 1, month: 1, leap: false } : { year, month: month + 1, leap: false }
}
