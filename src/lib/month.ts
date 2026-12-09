// 組出一個農曆月要顯示的資料：每天的格子顏色、圖例項目
import type { Hue } from './colors'
import { holidayReasons, lunarFestivalsIn, solarFestivals } from './holidays'
import { lunarMonth, solarTerms } from './lunar'
import type { MonthId } from './monthParam'
import type { MonthSystem } from './systemParam'
import { solarAvailable, solarMonth } from './solar'
import { earthlyAvailable, earthlyMonth } from './earthly'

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

/** 農曆月；期間目前只有連假，特殊活動之後再加 */
export function buildMonth(id: MonthId): MonthData | null {
  const lm = lunarMonth(id)
  return lm ? { ...id, ...buildRange(lm.first, lm.length) } : null
}

/** 國曆月（?m=YYYY-MM 就是國曆幾年幾月）；超出範圍回 null */
export function buildSolarMonth(id: MonthId): MonthData | null {
  if (!solarAvailable(id)) return null
  const sm = solarMonth(id)
  return { ...id, ...buildRange(sm.first, sm.length) }
}

/** 地支月（?m=YYYY-MM 的 MM 對應見 earthly.ts）；超出範圍回 null */
export function buildEarthlyMonth(id: MonthId): MonthData | null {
  if (!earthlyAvailable(id)) return null
  const em = earthlyMonth(id)
  return em ? { ...id, ...buildRange(em.first, em.length) } : null
}

/** 依月制組出月份資料；超出範圍回 null */
export function buildMonthIn(system: MonthSystem, id: MonthId): MonthData | null {
  return { lunar: buildMonth, solar: buildSolarMonth, earthly: buildEarthlyMonth }[system](id)
}

/** 從 first 起連續 length 天的格子顏色、圖例 */
function buildRange(firstDate: string, length: number): Omit<MonthData, keyof MonthId> {
  const start = Date.parse(`${firstDate}T00:00:00Z`)
  const dates = Array.from({ length }, (_, i) => new Date(start + i * DAY_MS))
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
  const off = new Map<string, string[]>()
  for (let y = firstYear - 1; y <= lastYear + 1; y++) {
    for (const [d, reasons] of holidayReasons(y)) {
      const list = off.get(d) ?? []
      for (const r of reasons) if (!list.includes(r)) list.push(r)
      off.set(d, list)
    }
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

  const first = days[0].date
  const last = days[days.length - 1].date
  const periods = longWeekends(off, addDays(first, -15), addDays(last, 15)).filter(
    (p) => p.end >= first && p.start <= last,
  )

  return { days, events, periods }
}

function addDays(date: string, n: number) {
  return new Date(Date.parse(`${date}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10)
}

/**
 * 連假（design.md「連假」）：放假日加相連的週末，連續 3 天以上。
 * 名稱：每天所屬節日的簡稱依日期接起來（重複只寫一次）＋「連假」；
 * 2 個以上簡稱 → 黃；只有清明（節氣）→ 綠；其他 1 個 → 橙。
 */
function longWeekends(off: Map<string, string[]>, from: string, to: string): MonthPeriod[] {
  const result: MonthPeriod[] = []
  let run: string[] = []
  const flush = () => {
    if (run.length >= 3) {
      const names: string[] = []
      for (const d of run) for (const r of off.get(d) ?? []) if (!names.includes(r)) names.push(r)
      if (names.length > 0) {
        result.push({
          start: run[0],
          end: run[run.length - 1],
          name: `${names.join('')}連假`,
          hue: names.length >= 2 ? '黃' : names[0] === '清明' ? '綠' : '橙',
        })
      }
    }
    run = []
  }
  for (let d = from; d <= to; d = addDays(d, 1)) {
    const w = new Date(`${d}T00:00:00Z`).getUTCDay()
    if (w === 0 || w === 6 || off.has(d)) run.push(d)
    else flush()
  }
  flush()
  return result
}
