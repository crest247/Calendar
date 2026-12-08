// 節日與放假判定（design.md「節日與節氣」「放假判定」）
import { lunarMonth, solarTerms } from './lunar'

const DAY_MS = 86400000

function toMs(date: string) {
  return Date.parse(`${date}T00:00:00Z`)
}

function toDate(ms: number) {
  return new Date(ms).toISOString().slice(0, 10)
}

function addDays(date: string, n: number) {
  return toDate(toMs(date) + n * DAY_MS)
}

/** 星期：0 = 日 … 6 = 六 */
function weekday(date: string) {
  return new Date(toMs(date)).getUTCDay()
}

function isWeekend(date: string) {
  const w = weekday(date)
  return w === 0 || w === 6
}

function ymd(year: number, month: number, day: number) {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

// 國曆節日（固定日期）；同一天兩個節日各一筆
const SOLAR_FESTIVALS: [number, number, string][] = [
  [1, 1, '元旦'],
  [2, 14, '西洋情人節'],
  [2, 28, '和平紀念日'],
  [3, 12, '植樹節'],
  [3, 14, '白色情人節'],
  [3, 29, '青年節'],
  [4, 1, '愚人節'],
  [4, 4, '兒童節'],
  [4, 22, '世界地球日'],
  [5, 1, '勞動節'],
  [8, 8, '父親節'],
  [9, 21, '國家防災日'],
  [9, 28, '教師節'],
  [10, 10, '國慶日'],
  [10, 25, '光復節'],
  [10, 31, '萬聖節'],
  [11, 11, '光棍節'],
  [12, 24, '平安夜'],
  [12, 25, '聖誕節'],
  [12, 25, '行憲紀念日'],
]

/** 5 月第 2 個星期日 */
function mothersDay(year: number) {
  const first = ymd(year, 5, 1)
  const toSunday = (7 - weekday(first)) % 7
  return addDays(first, toSunday + 7)
}

/** 非閏月的某月某日；資料沒有回 null */
function lunarDay(year: number, month: number, day: number) {
  const lm = lunarMonth({ year, month, leap: false })
  return lm ? addDays(lm.first, day - 1) : null
}

/** 非閏月的最後一天；資料沒有回 null */
function lunarLastDay(year: number, month: number) {
  const lm = lunarMonth({ year, month, leap: false })
  return lm ? addDays(lm.first, lm.length - 1) : null
}

/** 某農曆年的農曆節日（只算非閏月） */
function lunarFestivals(year: number): { date: string; name: string }[] {
  const eve = lunarLastDay(year, 12)
  const list: [string | null, string][] = [
    [eve && addDays(eve, -1), '小年夜'],
    [eve, '除夕'],
    [lunarDay(year, 1, 1), '春節'],
    [lunarDay(year, 1, 15), '元宵節'],
    [lunarDay(year, 2, 2), '頭牙'],
    [lunarDay(year, 5, 5), '端午節'],
    [lunarDay(year, 7, 1), '鬼門開'],
    [lunarDay(year, 7, 7), '七夕情人節'],
    [lunarDay(year, 7, 15), '中元節'],
    [lunarLastDay(year, 7), '鬼門關'],
    [lunarDay(year, 8, 15), '中秋節'],
    [lunarDay(year, 9, 9), '重陽節'],
    [lunarDay(year, 10, 15), '下元節'],
    [lunarDay(year, 12, 16), '尾牙'],
  ]
  return list.filter((f): f is [string, string] => f[0] !== null).map(([date, name]) => ({ date, name }))
}

export interface Festival {
  date: string
  name: string
}

/** 國曆某年的國曆節日 */
export function solarFestivals(year: number): Festival[] {
  const list = SOLAR_FESTIVALS.map(([m, d, name]) => ({ date: ymd(year, m, d), name }))
  list.push({ date: mothersDay(year), name: '母親節' })
  return list.sort((a, b) => a.date.localeCompare(b.date))
}

/** 國曆某年內的農曆節日（臘月屬前一個農曆年，所以查兩年） */
export function lunarFestivalsIn(year: number): Festival[] {
  return [...lunarFestivals(year - 1), ...lunarFestivals(year)]
    .filter((f) => f.date.startsWith(`${year}-`))
    .sort((a, b) => a.date.localeCompare(b.date))
}

/**
 * 春節補假：依小年夜是星期幾，距小年夜的天數（design.md「春節補假」）
 * 日：後一天（五）；一：無；二：前一天；三～六：後兩天
 */
const SPRING_MAKEUP: number[][] = [[5], [], [-1], [5, 6], [5, 6], [5, 6], [5, 6]]

/**
 * 國曆某年規則算出的放假日（不含一般週末），以及每天屬於哪些節日（連假名稱用的簡稱，
 * 見 design.md「連假」）。補假、移過去的放假日算原節日。
 * 補假可能落在前後一年（例：元旦逢週六補在前一年 12/31）。
 */
export function holidayReasons(year: number): Map<string, string[]> {
  const off = new Map<string, string[]>()
  const mark = (date: string, reasons: string[]) => {
    const list = off.get(date)
    if (!list) off.set(date, [...reasons])
    else for (const r of reasons) if (!list.includes(r)) list.push(r)
  }

  // 放假的節日（各 1 天），之後套一般補假
  const days: string[] = []
  const add = (date: string | null, reason: string) => {
    if (!date) return
    if (!off.has(date)) days.push(date)
    mark(date, [reason])
  }

  add(ymd(year, 1, 1), '元旦')
  add(ymd(year, 2, 28), '228')

  // 兒童節與清明節同一天：兒童節改前一天；那天是星期四改後一天
  const children = ymd(year, 4, 4)
  const qingming = solarTerms(year).find((t) => t.name === '清明節')?.date ?? null
  if (children === qingming) add(addDays(children, weekday(children) === 4 ? 1 : -1), '清明')
  else add(children, '清明')
  add(qingming, '清明')

  add(ymd(year, 5, 1), '勞動')
  add(lunarDay(year, 5, 5), '端午')

  // 中秋節與教師節同一天：比照兒童節與清明節，教師節改前一天；星期四改後一天
  const teachers = ymd(year, 9, 28)
  const midAutumn = lunarDay(year, 8, 15)
  if (teachers === midAutumn) add(addDays(teachers, weekday(teachers) === 4 ? 1 : -1), '教師')
  add(teachers, '教師')
  add(midAutumn, '中秋')

  add(ymd(year, 10, 10), '國慶')
  add(ymd(year, 10, 25), '光復')
  add(ymd(year, 12, 25), '聖誕')

  // 春節連假：小年夜～初三，5 天，加上春節補假
  const newYear = lunarDay(year, 1, 1)
  let peaceMoved = false
  if (newYear) {
    const smallEve = addDays(newYear, -2)
    for (let i = 0; i < 5; i++) mark(addDays(smallEve, i), ['春節'])
    const wd = weekday(smallEve)
    for (const n of SPRING_MAKEUP[wd]) mark(addDays(smallEve, n), ['春節'])

    // 小年夜逢五、和平紀念日逢週末：和平紀念日的補假改在春節補假後的星期五
    const peace = ymd(year, 2, 28)
    if (wd === 5 && isWeekend(peace)) {
      mark(addDays(smallEve, 7), ['228'])
      peaceMoved = true
    }
  }

  // 一般補假：逢六補前一個上班日、逢日補次一個上班日；上班日跳過週末與其他假日
  for (const date of days.sort()) {
    const wd = weekday(date)
    if (wd !== 0 && wd !== 6) continue
    if (peaceMoved && date === ymd(year, 2, 28)) continue
    const step = wd === 6 ? -1 : 1
    let d = addDays(date, step)
    while (isWeekend(d) || off.has(d)) d = addDays(d, step)
    mark(d, off.get(date)!)
  }

  return off
}

/** 國曆某年規則算出的放假日（不含一般週末） */
export function holidays(year: number): Set<string> {
  return new Set(holidayReasons(year).keys())
}
