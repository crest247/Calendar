import { useEffect, useState } from 'react'
import HexGrid from './components/HexGrid'
import SquareGrid from './components/SquareGrid'
import { parseTypeParam } from './lib/typeParam'
import { parseSystemParam, type MonthSystem } from './lib/systemParam'
import MonthTitle from './components/MonthTitle'
import YearTitle from './components/YearTitle'
import { shiftYear, yearLabel } from './lib/year'
import Legend from './components/Legend'
import { lunarDate, lunarMonth, nextMonth, prevMonth } from './lib/lunar'
import { nextSolarMonth, prevSolarMonth, solarAvailable } from './lib/solar'
import { earthlyAvailable, earthlyMonthOf, nextEarthlyMonth, prevEarthlyMonth } from './lib/earthly'
import { buildEarthlyMonth, buildMonth, buildSolarMonth } from './lib/month'
import { EARTHLY_CHARS, MONTH_CHARS } from './lib/monthChars'
import { monthKey, parseMonthParam, type MonthId } from './lib/monthParam'

// 只支援 2025 年農曆五月（含）以後（design.md「適用範圍」）
const MIN_FIRST = lunarMonth({ year: 2025, month: 5, leap: false })!.first

function available(system: MonthSystem, id: MonthId | null): id is MonthId {
  if (id === null) return false
  if (system === 'solar') return solarAvailable(id)
  if (system === 'earthly') return earthlyAvailable(id)
  const lm = lunarMonth(id)
  return lm !== null && lm.first >= MIN_FIRST
}

/** 台灣時間的今天 YYYY-MM-DD */
function todayInTaiwan() {
  return new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10)
}

/** 今天所在的月（農曆月、國曆月或地支月） */
function currentMonth(system: MonthSystem): MonthId {
  const today = todayInTaiwan()
  if (system === 'earthly') return earthlyMonthOf(today)
  if (system === 'solar') return { year: Number(today.slice(0, 4)), month: Number(today.slice(5, 7)), leap: false }
  const { year, month, leap } = lunarDate(today)!
  return { year, month, leap }
}

/**
 * 網址 ?m= 指定的月份；沒有 ?m= → 今天所在的月；
 * ?m= 不合法或超出範圍 → 網址重新導向到今天所在的月
 */
function monthFromUrl(system: MonthSystem): MonthId {
  const params = new URLSearchParams(location.search)
  const id = parseMonthParam(params.get('m'))
  if (available(system, id)) return id
  const today = currentMonth(system)
  if (params.has('m')) history.replaceState(null, '', urlWithMonth(today))
  return today
}

/** 目前網址換掉 ?m=，其他參數（例如 type、system）保留 */
function urlWithMonth(to: MonthId) {
  const params = new URLSearchParams(location.search)
  params.set('m', monthKey(to))
  return `?${params}`
}

const typeFromUrl = () => parseTypeParam(new URLSearchParams(location.search).get('type'))
const systemFromUrl = () => parseSystemParam(new URLSearchParams(location.search).get('system'))

function App() {
  const [system, setSystem] = useState(systemFromUrl)
  const [id, setId] = useState(() => monthFromUrl(system))
  const [type, setType] = useState(typeFromUrl)

  // 瀏覽器上一頁、下一頁
  useEffect(() => {
    const onPop = () => {
      const s = systemFromUrl()
      setSystem(s)
      setId(monthFromUrl(s))
      setType(typeFromUrl())
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const go = (to: MonthId) => {
    history.pushState(null, '', urlWithMonth(to))
    setId(to)
  }

  const prev = { lunar: prevMonth, solar: prevSolarMonth, earthly: prevEarthlyMonth }[system](id)
  const next = { lunar: nextMonth, solar: nextSolarMonth, earthly: nextEarthlyMonth }[system](id)
  const month = { lunar: buildMonth, solar: buildSolarMonth, earthly: buildEarthlyMonth }[system](id)!
  const label = { lunar: MONTH_CHARS[month.month - 1], solar: String(month.month), earthly: EARTHLY_CHARS[month.month - 1] }[system]
  const showMonthMark = system !== 'solar'
  const prevYear = shiftYear(id, -1)
  const nextYear = shiftYear(id, 1)

  return (
    <div className="page">
      <div className={`layout layout-${type}`}>
        {/* 左欄：年份 + 月份大字 + 圖例 */}
        <div className="side">
          <YearTitle
            label={yearLabel(system, month)}
            onPrev={available(system, prevYear) ? () => go(prevYear) : undefined}
            onNext={available(system, nextYear) ? () => go(nextYear) : undefined}
          />
          <MonthTitle
            label={label}
            leap={month.leap}
            onPrev={available(system, prev) ? () => go(prev) : undefined}
            onNext={available(system, next) ? () => go(next) : undefined}
          />
          <Legend events={month.events} periods={month.periods} />
        </div>
        <div className="grid">
          {type === 'square' ? (
            <SquareGrid days={month.days} showMonthMark={showMonthMark} />
          ) : (
            <HexGrid days={month.days} showMonthMark={showMonthMark} />
          )}
        </div>
      </div>
    </div>
  )
}

export default App
