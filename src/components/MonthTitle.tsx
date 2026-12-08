// design.md「月份大字」：一律一個字，閏月在左邊以上標方式加「閏」
const MONTH_CHARS = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '臘']

interface Props {
  month: number
  leap: boolean
}

export default function MonthTitle({ month, leap }: Props) {
  return (
    <div className="month-title">
      <span className="month-char">
        {leap && <span className="month-leap">閏</span>}
        {MONTH_CHARS[month - 1]}
      </span>
    </div>
  )
}
