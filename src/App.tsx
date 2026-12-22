import { useEffect, useState } from 'react'
import HexGrid from './components/HexGrid'
import SquareGrid from './components/SquareGrid'
import { parseTypeParam, type LayoutType } from './lib/typeParam'
import { parseSystemParam, type MonthSystem } from './lib/systemParam'
import MonthTitle from './components/MonthTitle'
import YearTitle from './components/YearTitle'
import { shiftYear, yearLabel } from './lib/year'
import Legend from './components/Legend'
import DayInfo from './components/DayInfo'
import SideTabs, { type SideTab } from './components/SideTabs'
import { lunarDate, nextMonth, prevMonth } from './lib/lunar'
import { nextSolarMonth, prevSolarMonth } from './lib/solar'
import { earthlyMonthOf, nextEarthlyMonth, prevEarthlyMonth } from './lib/earthly'
import { available, clampDate, monthContaining } from './lib/switchSystem'
import Switcher from './components/Switcher'
import { buildMonthIn } from './lib/month'
import { defaultAnchor, moveAnchor } from './lib/anchor'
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

/** 嵌在 iframe 裡只覆寫瀏覽紀錄，不新增（不佔外層網站的上一頁） */
function writeUrl(state: unknown, url: string) {
  if (window.self !== window.top) history.replaceState(state, '', url)
  else history.pushState(state, '', url)
}

const typeFromUrl = () => parseTypeParam(new URLSearchParams(location.search).get('type'))
const systemFromUrl = () => parseSystemParam(new URLSearchParams(location.search).get('system'))

/** 這個月的錨點：存著的（上一頁、下一頁帶回來的）在這個月裡就用它，否則今天在這個月就是今天，否則第一天 */
function anchorFor(system: MonthSystem, id: MonthId, saved?: unknown): string {
  const days = buildMonthIn(system, id)!.days
  if (typeof saved === 'string' && days.some((d) => d.date === saved)) return saved
  return defaultAnchor(days, todayInTaiwan())
}

function App() {
  const [system, setSystem] = useState(systemFromUrl)
  const [id, setId] = useState(() => monthFromUrl(system))
  const [type, setType] = useState(typeFromUrl)
  // 錨點（框起來的那一天）：不進網址，存在 history.state，上一頁、下一頁帶得回來
  const [anchor, setAnchor] = useState(() => anchorFor(system, id))
  // 左欄頁籤：預設「本月」；點日期格切到「這一天」；換月制、換版面保留；
  // 換月份、換年：六邊形保留，正方形回「本月」；上一頁、下一頁回「本月」
  const [tab, setTab] = useState<SideTab>('month')

  // 瀏覽器上一頁、下一頁
  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      const s = systemFromUrl()
      const to = monthFromUrl(s)
      setSystem(s)
      setId(to)
      setType(typeFromUrl())
      setAnchor(anchorFor(s, to, e.state?.anchor))
      setTab('month')
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const prev = { lunar: prevMonth, solar: prevSolarMonth, earthly: prevEarthlyMonth }[system](id)
  const next = { lunar: nextMonth, solar: nextSolarMonth, earthly: nextEarthlyMonth }[system](id)
  const month = buildMonthIn(system, id)!

  // 換月份、換年：錨點跑到新月的同一個第幾天
  const go = (to: MonthId) => {
    const a = moveAnchor(month.days, buildMonthIn(system, to)!.days, anchor)
    writeUrl({ anchor: a }, urlWithMonth(to))
    setId(to)
    setAnchor(a)
    if (type !== 'hexagon') setTab('month')
  }

  // 點日期格：錨點換成那一天（網址不變），左欄切到「這一天」
  const pick = (date: string) => {
    setTab('day')
    if (date === anchor) return
    history.replaceState({ anchor: date }, '', location.href)
    setAnchor(date)
  }

  const label = { lunar: MONTH_CHARS[month.month - 1], solar: String(month.month), earthly: EARTHLY_CHARS[month.month - 1] }[system]
  const showMonthMark = system !== 'solar'
  const prevYear = shiftYear(id, -1)
  const nextYear = shiftYear(id, 1)

  // 跳到今天：網址的 m 清掉，月份換成今天所在的月，錨點換成今天，左欄切到「這一天」
  const goToday = () => {
    const today = todayInTaiwan()
    const to = currentMonth(system)
    const params = new URLSearchParams(location.search)
    setTab('day')
    // 網址沒有 m、月份和錨點都已經是今天：什麼都不用換，也不多一筆瀏覽紀錄
    if (!params.has('m') && monthKey(to) === monthKey(id) && today === anchor) return
    params.delete('m')
    const query = params.toString()
    writeUrl({ anchor: today }, location.pathname + (query ? `?${query}` : ''))
    setId(to)
    setAnchor(today)
  }

  const switchType = (t: LayoutType) => {
    if (t === type) return
    writeUrl({ anchor }, urlWith({ type: t }))
    setType(t)
  }

  // 換月制：跳到新月制裡包含錨點的月（錨點先夾進新月制的範圍）
  const switchSystem = (s: MonthSystem) => {
    if (s === system) return
    const a = clampDate(s, anchor)
    const to = monthContaining(s, a)
    // 網址原本沒有 m 就不帶：分享出去的連結，打開是當下的月份
    const changes: Record<string, string> = { system: s }
    if (new URLSearchParams(location.search).has('m')) changes.m = monthKey(to)
    writeUrl({ anchor: a }, urlWith(changes))
    setSystem(s)
    setId(to)
    setAnchor(a)
  }

  return (
    <div className="page">
      <div className={`layout layout-${type}`}>
        {/* 左欄：切換按鈕 + 年份 + 月份大字 + 圖例 */}
        <div className="side">
          <Switcher system={system} type={type} onSystem={switchSystem} onType={switchType} onToday={goToday} isToday={anchor === todayInTaiwan()} />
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
          <div className="info">
            <SideTabs value={tab} onChange={setTab} />
            {tab === 'month' ? <Legend events={month.events} periods={month.periods} /> : <DayInfo month={month} date={anchor} system={system} />}
          </div>
        </div>
        <div className="grid">
          {type === 'square' ? (
            <SquareGrid days={month.days} anchor={anchor} onPick={pick} showMonthMark={showMonthMark} />
          ) : (
            <HexGrid days={month.days} anchor={anchor} onPick={pick} showMonthMark={showMonthMark} />
          )}
        </div>
      </div>
    </div>
  )
}

export default App
