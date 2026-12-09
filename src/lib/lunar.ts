// 農曆查詢（資料來源：香港天文台，見 calendar-systems.md「農曆日期」）
// 年份是農曆年：以正月初一為年首，臘月仍屬前一年
import { LUNAR_MONTHS, SOLAR_TERM_DAYS } from '../data/lunar'
import type { MonthId } from './monthParam'

const DAY_MS = 86400000

function daysBetween(a: string, b: string) {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / DAY_MS)
}

interface Entry extends MonthId {
  first: string
  /** 天數；資料最後一個月不知道下個月初一，為 null */
  length: number | null
}

// 依序指定農曆年：遇到正月（非閏）年份就換成那年
const ENTRIES: Entry[] = (() => {
  let year = Number(LUNAR_MONTHS[0][0].slice(0, 4)) - 1
  return LUNAR_MONTHS.map(([first, month, leap], i) => {
    if (month === 1 && !leap) year = Number(first.slice(0, 4))
    const next = LUNAR_MONTHS[i + 1]
    return { year, month, leap, first, length: next ? daysBetween(first, next[0]) : null }
  })
})()

function indexOf({ year, month, leap }: MonthId) {
  return ENTRIES.findIndex((e) => e.year === year && e.month === month && e.leap === leap)
}

function idOf(e: Entry): MonthId {
  return { year: e.year, month: e.month, leap: e.leap }
}

/** 某個農曆月的初一與天數；查不到（或資料範圍外）回 null */
export function lunarMonth(id: MonthId): { first: string; length: number } | null {
  const e = ENTRIES[indexOf(id)]
  return e && e.length !== null ? { first: e.first, length: e.length } : null
}

/** 某天（YYYY-MM-DD）的農曆年、月、是否閏月、日；資料範圍外回 null */
export function lunarDate(date: string): (MonthId & { day: number }) | null {
  // 找最後一個「初一 ≤ date」的月
  let lo = 0
  let hi = ENTRIES.length - 1
  if (date < ENTRIES[0].first) return null
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1
    if (ENTRIES[mid].first <= date) lo = mid
    else hi = mid - 1
  }
  const e = ENTRIES[lo]
  const day = daysBetween(e.first, date) + 1
  if (e.length === null ? day > 1 : day > e.length) return null
  return { ...idOf(e), day }
}

/** 前一個農曆月；沒有資料回 null */
export function prevMonth(id: MonthId): MonthId | null {
  const i = indexOf(id)
  return i > 0 ? idOf(ENTRIES[i - 1]) : null
}

/** 下一個農曆月；沒有資料回 null */
export function nextMonth(id: MonthId): MonthId | null {
  const i = indexOf(id)
  return i >= 0 && i + 1 < ENTRIES.length ? idOf(ENTRIES[i + 1]) : null
}

// 節氣表的固定順序：第 k 個節氣在國曆 floor(k/2)+1 月
const TERM_NAMES = ['小寒', '大寒', '立春', '雨水', '驚蟄', '春分', '清明', '穀雨', '立夏', '小滿', '芒種', '夏至',
  '小暑', '大暑', '立秋', '處暑', '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至']

/** 某國曆年的 24 節氣；「清明」寫成「清明節」（design.md「節氣」） */
export function solarTerms(year: number): { date: string; name: string }[] {
  const days = SOLAR_TERM_DAYS[year]
  if (!days) return []
  return days.map((d, k) => ({
    date: `${year}-${String(Math.floor(k / 2) + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
    name: TERM_NAMES[k] === '清明' ? '清明節' : TERM_NAMES[k],
  }))
}
