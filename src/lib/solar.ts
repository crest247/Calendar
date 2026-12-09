// 國曆月（calendar-systems.md「國曆月」）：?m=YYYY-MM 就是國曆幾年幾月
import type { MonthId } from './monthParam'

// 範圍：2025-06 起，到資料最後一年（2100）的 12 月
const MIN = 2025 * 12 + 5
const MAX = 2100 * 12 + 11

const ordinal = ({ year, month }: MonthId) => year * 12 + month - 1
const fromOrdinal = (n: number): MonthId => ({ year: Math.floor(n / 12), month: (n % 12) + 1, leap: false })

/** 這個國曆月在範圍內嗎 */
export function solarAvailable(id: MonthId) {
  const n = ordinal(id)
  return !id.leap && n >= MIN && n <= MAX
}

/** 國曆月的 1 日與天數 */
export function solarMonth({ year, month }: MonthId) {
  const first = `${year}-${String(month).padStart(2, '0')}-01`
  const length = new Date(Date.UTC(year, month, 0)).getUTCDate()
  return { first, length }
}

/** 前一個國曆月；超出範圍回 null */
export function prevSolarMonth(id: MonthId): MonthId | null {
  const n = ordinal(id) - 1
  return n >= MIN ? fromOrdinal(n) : null
}

/** 下一個國曆月；超出範圍回 null */
export function nextSolarMonth(id: MonthId): MonthId | null {
  const n = ordinal(id) + 1
  return n <= MAX ? fromOrdinal(n) : null
}
