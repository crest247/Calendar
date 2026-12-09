// calendar-systems.md「月份大字」：一律一個字，閏月在左邊以上標方式加「閏」
// 兩側是上一月、下一月按鈕（calendar-systems.md「月份切換」）
interface Props {
  /** 要顯示的月份大字（農曆查 MONTH_CHARS，國曆是數字 1～12） */
  label: string
  leap: boolean
  /** 沒有上一月（超出範圍）時不傳，按鈕停用 */
  onPrev?: () => void
  onNext?: () => void
}

export default function MonthTitle({ label, leap, onPrev, onNext }: Props) {
  return (
    <div className="month-title">
      <button className="month-nav" onClick={onPrev} disabled={!onPrev} aria-label="上一月">
        ‹
      </button>
      <span className="month-char">
        {leap && <span className="month-leap">閏</span>}
        {label}
      </span>
      <button className="month-nav" onClick={onNext} disabled={!onNext} aria-label="下一月">
        ›
      </button>
    </div>
  )
}
