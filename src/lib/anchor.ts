// 錨點：畫面上框起來的那一天（calendar-systems.md「錨點」）
import type { Day } from './month'

/** 載入時的錨點：今天在這個月就是今天，否則是這個月的第一天 */
export function defaultAnchor(days: Day[], today: string): string {
  return days.some((d) => d.date === today) ? today : days[0].date
}

/** 換月份：錨點在原本那個月是第 k 天，新月就取第 k 天；新月天數不夠取最後一天 */
export function moveAnchor(from: Day[], to: Day[], anchor: string): string {
  const k = Math.max(0, from.findIndex((d) => d.date === anchor))
  return to[Math.min(k, to.length - 1)].date
}
