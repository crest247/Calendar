// calendar-systems.md「月份大字」：一律一個字，閏月在左邊以上標方式加「閏」
// 兩側是上一月、下一月按鈕（calendar-systems.md「月份切換」）
const MONTH_CHARS = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '臘']

interface Props {
  month: number
  leap: boolean
  /** 沒有上一月（超出範圍）時不傳，按鈕停用 */
  onPrev?: () => void
  onNext?: () => void
}

export default function MonthTitle({ month, leap, onPrev, onNext }: Props) {
  return (
    <div className="month-title">
      <button className="month-nav" onClick={onPrev} disabled={!onPrev} aria-label="上一月">
        ‹
      </button>
      <span className="month-char">
        {leap && <span className="month-leap">閏</span>}
        {MONTH_CHARS[month - 1]}
      </span>
      <button className="month-nav" onClick={onNext} disabled={!onNext} aria-label="下一月">
        ›
      </button>
    </div>
  )
}
