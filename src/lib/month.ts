// 組出一個農曆月要顯示的資料：每天的格子顏色、圖例項目
import type { Hue } from './colors'
import { holidays, lunarFestivalsIn, solarFestivals } from './holidays'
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
 * 依日期類型選色（design.md「依日期類型選色」）：
 * 節日、節氣合計 0 → 灰／紅；1 個節日 → 紫／橙；1 個節氣 → 青／綠；2 個以上 → 藍／黃
 */
function dayHue(festivals: number, terms: number, off: boolean): Hue {
  const n = festivals + terms
  if (n === 0) return off ? '紅' : '灰'
  if (n >= 2) return off ? '黃' : '藍'
  if (festivals === 1) return off ? '橙' : '紫'
  return off ? '綠' : '青'
}

/** 特殊活動之後再加 */
export function buildMonth(id: MonthId): MonthData | null {
  const lm = lunarMonth(id)
  if (!lm) return null

  const start = Date.parse(`${lm.first}T00:00:00Z`)
  const dates = Array.from({ length: lm.length }, (_, i) => new Date(start + i * DAY_MS))
  const firstYear = dates[0].getUTCFullYear()
  const lastYear = dates[dates.length - 1].getUTCFullYear()

  // 同一天的單日項目，依國曆節日、農曆節日、節氣的順序
  const festivals = new Map<string, string[]>()
  const terms = new Map<string, string[]>()
  const push = (map: Map<string, string[]>, date: string, name: string) => {
    const list = map.get(date)
    if (list) list.push(name)
    else map.set(date, [name])
  }
  for (let y = firstYear; y <= lastYear; y++) {
    for (const f of solarFestivals(y)) push(festivals, f.date, f.name)
    for (const f of lunarFestivalsIn(y)) push(festivals, f.date, f.name)
    for (const t of solarTerms(y)) push(terms, t.date, t.name)
  }

  // 補假可能跨年，前後各多查一年
  const off = new Set<string>()
  for (let y = firstYear - 1; y <= lastYear + 1; y++) {
    for (const d of holidays(y)) off.add(d)
  }

  const days: Day[] = dates.map((d) => {
    const date = d.toISOString().slice(0, 10)
    const weekend = d.getUTCDay() === 0 || d.getUTCDay() === 6
    const f = festivals.get(date)?.length ?? 0
    const t = terms.get(date)?.length ?? 0
    return { date, hue: dayHue(f, t, weekend || off.has(date)) }
  })

  const events: MonthEvent[] = days.flatMap((d) =>
    [...(festivals.get(d.date) ?? []), ...(terms.get(d.date) ?? [])].map((name) => ({
      date: d.date,
      name,
      hue: d.hue,
    })),
  )

  return { ...id, days, events, periods: [] }
}
