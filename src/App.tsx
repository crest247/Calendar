import { useEffect, useState } from 'react'
import HexGrid from './components/HexGrid'
import SquareGrid from './components/SquareGrid'
import { parseTypeParam } from './lib/typeParam'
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
  if (params.has('m')) history.replaceState(null, '', urlWithMonth(today))
  return today
}

/** 目前網址換掉 ?m=，其他參數（例如 type）保留 */
function urlWithMonth(to: MonthId) {
  const params = new URLSearchParams(location.search)
  params.set('m', monthKey(to))
  return `?${params}`
}

const typeFromUrl = () => parseTypeParam(new URLSearchParams(location.search).get('type'))

function App() {
  const [id, setId] = useState(monthFromUrl)
  const [type, setType] = useState(typeFromUrl)

  // 瀏覽器上一頁、下一頁
  useEffect(() => {
    const onPop = () => {
      setId(monthFromUrl())
      setType(typeFromUrl())
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const go = (to: MonthId) => {
    history.pushState(null, '', urlWithMonth(to))
    setId(to)
  }

  const prev = prevMonth(id)
  const next = nextMonth(id)
  const month = buildMonth(id)!

  return (
    <div className="page">
      <div className={`layout layout-${type}`}>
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
          {type === 'square' ? <SquareGrid days={month.days} /> : <HexGrid days={month.days} />}
        </div>
      </div>
    </div>
  )
}

export default App
