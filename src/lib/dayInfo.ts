// 「這一天」頁籤要顯示的內容（錨點那一天）
import type { Hue } from './colors'
import { earthlyMonth, earthlyMonthOf } from './earthly'
import { lunarDate } from './lunar'
import type { MonthData, MonthEvent, MonthPeriod } from './month'
import { EARTHLY_CHARS, MONTH_CHARS } from './monthChars'

/** 一種月制的日期：大字分兩行（month 在上、day 在下），小字一行用 text */
export interface DatePart {
  month: string
  day: string
  text: string
}

export interface DayInfo {
  /** 當天格子的色相，國曆、農曆、地支月、星期、節日、節氣都用這個顏色 */
  hue: Hue
  /** 國曆：大字「12月／9」，小字「12/09」 */
  solar: DatePart
  /** 農曆：「冬月／初一」；資料範圍外是 null */
  lunar: DatePart | null
  /** 地支月：「子月／第3天」；資料範圍外是 null */
  earthly: DatePart | null
  /** 星期「星期三」 */
  weekday: string
  /** 當天的節日、節氣 */
  events: MonthEvent[]
  /** 涵蓋當天的連假 */
  periods: MonthPeriod[]
}

const DAY_MS = 86400000
const DIGITS = '一二三四五六七八九'

/** 農曆日名：初一～初十、十一～十九、二十、廿一～廿九、三十 */
export function lunarDayName(day: number): string {
  if (day <= 10) return day === 10 ? '初十' : `初${DIGITS[day - 1]}`
  if (day < 20) return `十${DIGITS[day - 11]}`
  if (day === 20) return '二十'
  if (day < 30) return `廿${DIGITS[day - 21]}`
  return '三十'
}

/** 農曆、地支月的小字就是兩行接起來 */
function part(month: string, day: string): DatePart {
  return { month, day, text: month + day }
}

function daysBetween(from: string, to: string) {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS)
}

/** date 必須在 month 裡（錨點一定在目前顯示的月） */
export function dayInfo(month: MonthData, date: string): DayInfo {
  const ld = lunarDate(date)
  const em = earthlyMonthOf(date)
  const first = earthlyMonth(em)?.first
  return {
    hue: month.days.find((d) => d.date === date)!.hue,
    solar: {
      month: `${Number(date.slice(5, 7))}月`,
      day: String(Number(date.slice(8, 10))),
      text: `${date.slice(5, 7)}/${date.slice(8, 10)}`,
    },
    lunar: ld && part(`${ld.leap ? '閏' : ''}${MONTH_CHARS[ld.month - 1]}月`, lunarDayName(ld.day)),
    earthly: first ? part(`${EARTHLY_CHARS[em.month - 1]}月`, `第${daysBetween(first, date) + 1}天`) : null,
    weekday: `星期${'日一二三四五六'[new Date(`${date}T00:00:00Z`).getUTCDay()]}`,
    events: month.events.filter((e) => e.date === date),
    periods: month.periods.filter((p) => p.start <= date && date <= p.end),
  }
}
