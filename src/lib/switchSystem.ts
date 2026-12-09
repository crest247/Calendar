// 月份是否在範圍內；切換月制時找「包含某一天的月」（calendar-systems.md「切換按鈕」）
import { lunarDate, lunarMonth, nextMonth } from './lunar'
import { earthlyAvailable, earthlyMonth, earthlyMonthOf } from './earthly'
import { solarAvailable, solarMonth } from './solar'
import type { MonthSystem } from './systemParam'
import type { MonthId } from './monthParam'

const monthId = (year: number, month: number): MonthId => ({ year, month, leap: false })

// 只支援 2025 年農曆五月（含）以後（design.md「適用範圍」）
const LUNAR_START = monthId(2025, 5)
const MIN_FIRST = lunarMonth(LUNAR_START)!.first

export function available(system: MonthSystem, id: MonthId | null): id is MonthId {
  if (id === null) return false
  if (system === 'solar') return solarAvailable(id)
  if (system === 'earthly') return earthlyAvailable(id)
  const lm = lunarMonth(id)
  return lm !== null && lm.first >= MIN_FIRST
}

// 各月制最早的月
const EARLIEST: Record<MonthSystem, MonthId> = {
  lunar: LUNAR_START,
  solar: monthId(2025, 6),
  earthly: monthId(2025, 6),
}

/** 各月制最晚的月：國曆、地支是 2100-12，農曆是資料裡最後一個完整的月 */
function latest(system: MonthSystem): MonthId {
  if (system !== 'lunar') return monthId(2100, 12)
  let m = LUNAR_START
  for (let n = nextMonth(m); available('lunar', n); n = nextMonth(m)) m = n
  return m
}

/** 某月的第一天 */
function firstDate(system: MonthSystem, id: MonthId) {
  if (system === 'solar') return solarMonth(id).first
  if (system === 'earthly') return earthlyMonth(id)!.first
  return lunarMonth(id)!.first
}

/**
 * 該月制裡包含這一天（YYYY-MM-DD）的月；
 * 這一天不在範圍內時，回最近的邊界月（太早回最早的月，太晚回最晚的月）
 */
export function monthContaining(system: MonthSystem, date: string): MonthId {
  let id: MonthId | null
  if (system === 'solar') id = monthId(Number(date.slice(0, 4)), Number(date.slice(5, 7)))
  else if (system === 'earthly') id = earthlyMonthOf(date)
  else {
    const ld = lunarDate(date)
    id = ld && { year: ld.year, month: ld.month, leap: ld.leap }
  }
  if (available(system, id)) return id
  return date < firstDate(system, EARLIEST[system]) ? EARLIEST[system] : latest(system)
}
