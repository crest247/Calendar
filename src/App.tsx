import { useEffect, useState } from 'react'
import HexGrid from './components/HexGrid'
import SquareGrid from './components/SquareGrid'
import { parseTypeParam, type LayoutType } from './lib/typeParam'
import { parseSystemParam, type MonthSystem } from './lib/systemParam'
import MonthTitle from './components/MonthTitle'
import YearTitle from './components/YearTitle'
import { shiftYear, yearLabel } from './lib/year'
import Legend from './components/Legend'
import { lunarDate, nextMonth, prevMonth } from './lib/lunar'
import { nextSolarMonth, prevSolarMonth } from './lib/solar'
import { earthlyMonthOf, nextEarthlyMonth, prevEarthlyMonth } from './lib/earthly'
import { available, monthContaining } from './lib/switchSystem'
import Switcher from './components/Switcher'
import { buildEarthlyMonth, buildMonth, buildSolarMonth } from './lib/month'
import { EARTHLY_CHARS, MONTH_CHARS } from './lib/monthChars'
import { monthKey, parseMonthParam, type MonthId } from './lib/monthParam'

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

/** 目前網址換掉指定的參數，其他參數保留 */
function urlWith(changes: Record<string, string>) {
  const params = new URLSearchParams(location.search)
  for (const [key, value] of Object.entries(changes)) params.set(key, value)
  return `?${params}`
}

const urlWithMonth = (to: MonthId) => urlWith({ m: monthKey(to) })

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

  const switchType = (t: LayoutType) => {
    if (t === type) return
    history.pushState(null, '', urlWith({ type: t }))
    setType(t)
  }

  // 換月制：跳到新月制裡包含目前這個月第一天的月
  const switchSystem = (s: MonthSystem) => {
    if (s === system) return
    const to = monthContaining(s, month.days[0].date)
    history.pushState(null, '', urlWith({ system: s, m: monthKey(to) }))
    setSystem(s)
    setId(to)
  }

  return (
    <div className="page">
      <div className={`layout layout-${type}`}>
        {/* 左欄：切換按鈕 + 年份 + 月份大字 + 圖例 */}
        <div className="side">
          <Switcher system={system} type={type} onSystem={switchSystem} onType={switchType} />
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
            <SquareGrid days={month.days} today={todayInTaiwan()} showMonthMark={showMonthMark} />
          ) : (
            <HexGrid days={month.days} today={todayInTaiwan()} showMonthMark={showMonthMark} />
          )}
        </div>
      </div>
    </div>
  )
}

export default App
