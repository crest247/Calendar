// 組出一個農曆月要顯示的資料：每天的格子顏色、圖例項目
import type { Hue } from './colors'
import { lunarMonth, solarTerms } from './lunar'
import type { MonthId } from './monthParam'

export interface Day {
  /** 國曆日期 YYYY-MM-DD */
  date: string
  /** 格子顏色 */
  hue: Hue
}

/** 圖例的單日項目；hue 是當天格子的顏色 */
export interface MonthEvent {
  date: string
  name: string
  hue: Hue
}

/** 圖例的期間項目 */
export interface MonthPeriod {
  start: string
  end: string
  name: string
  hue: Hue
}

export interface MonthData extends MonthId {
  days: Day[]
  events: MonthEvent[]
  periods: MonthPeriod[]
}

const DAY_MS = 86400000

/**
 * 目前只有節氣與週末（節日、放假、特殊活動之後再加）：
 * 節氣 → 平日青、週末綠；其他 → 週末紅、平日灰
 */
export function buildMonth(id: MonthId): MonthData | null {
  const lm = lunarMonth(id)
  if (!lm) return null

  const start = Date.parse(`${lm.first}T00:00:00Z`)
  const dates = Array.from({ length: lm.length }, (_, i) => new Date(start + i * DAY_MS))
  const firstYear = dates[0].getUTCFullYear()
  const lastYear = dates[dates.length - 1].getUTCFullYear()

  // 月內的節氣（農曆月可能跨兩個國曆年）
  const terms = new Map<string, string>()
  for (let y = firstYear; y <= lastYear; y++) {
    for (const t of solarTerms(y)) terms.set(t.date, t.name)
  }

  const days: Day[] = dates.map((d) => {
    const date = d.toISOString().slice(0, 10)
    const weekend = d.getUTCDay() === 0 || d.getUTCDay() === 6
    const hue: Hue = terms.has(date) ? (weekend ? '綠' : '青') : weekend ? '紅' : '灰'
    return { date, hue }
  })

  const events: MonthEvent[] = days
    .filter((d) => terms.has(d.date))
    .map((d) => ({ date: d.date, name: terms.get(d.date)!, hue: d.hue }))

  return { ...id, days, events, periods: [] }
}
