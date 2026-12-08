import HexGrid from './components/HexGrid'
import MonthTitle from './components/MonthTitle'
import Legend from './components/Legend'
import { mockMonths, winter2026 } from './mock/months'
import { monthKey, parseMonthParam } from './lib/monthParam'

// 網址 ?m= 指定的月份；沒帶、格式不對、沒資料 → 2026 冬月
function pickMonth() {
  const id = parseMonthParam(new URLSearchParams(location.search).get('m'))
  const key = id && monthKey(id)
  return mockMonths.find((m) => monthKey(m) === key) ?? winter2026
}

function App() {
  const month = pickMonth()
  return (
    <div className="page">
      <div className="layout">
        {/* 左欄：月份大字 + 圖例 */}
        <div className="side">
          <MonthTitle month={month.month} leap={month.leap} />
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
