import { useEffect, useState } from 'react'
import HexGrid from './components/HexGrid'
import MonthTitle from './components/MonthTitle'
import Legend from './components/Legend'
import { lunarDate, lunarMonth, nextMonth, prevMonth } from './lib/lunar'
import { buildMonth } from './lib/month'
import { monthKey, parseMonthParam, type MonthId } from './lib/monthParam'

// 只支援 2025 年農曆五月（含）以後（design.md「適用範圍」）
const MIN_FIRST = lunarMonth({ year: 2025, month: 5, leap: false })!.first

function available(id: MonthId | null): id is MonthId {
  if (id === null) return false
  const lm = lunarMonth(id)
  return lm !== null && lm.first >= MIN_FIRST
}

/** 台灣時間的今天 YYYY-MM-DD */
function todayInTaiwan() {
  return new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10)
}

/**
 * 網址 ?m= 指定的月份；沒有 ?m= → 今天所在的農曆月；
 * ?m= 不合法或超出範圍 → 網址重新導向到今天所在的農曆月
 */
function monthFromUrl(): MonthId {
  const params = new URLSearchParams(location.search)
  const id = parseMonthParam(params.get('m'))
  if (available(id)) return id
  const { year, month, leap } = lunarDate(todayInTaiwan())!
  const today = { year, month, leap }
  if (params.has('m')) history.replaceState(null, '', `?m=${monthKey(today)}`)
  return today
}

function App() {
  const [id, setId] = useState(monthFromUrl)

  // 瀏覽器上一頁、下一頁
  useEffect(() => {
    const onPop = () => setId(monthFromUrl())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const go = (to: MonthId) => {
    history.pushState(null, '', `?m=${monthKey(to)}`)
    setId(to)
  }

  const prev = prevMonth(id)
  const next = nextMonth(id)
  const month = buildMonth(id)!

  return (
    <div className="page">
      <div className="layout">
        {/* 左欄：月份大字 + 圖例 */}
        <div className="side">
          <MonthTitle
            month={month.month}
            leap={month.leap}
            onPrev={available(prev) ? () => go(prev) : undefined}
            onNext={available(next) ? () => go(next) : undefined}
          />
          <Legend events={month.events} periods={month.periods} />
        </div>
        <div className="grid">
          <HexGrid days={month.days} />
        </div>
      </div>
    </div>
  )
}

export default App
