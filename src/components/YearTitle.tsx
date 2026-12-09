// calendar-systems.md「年份」：月份大字上方一列「‹ 丙午年 ›」，左右切換年
interface Props {
  label: string
  /** 另一年沒有對應的月份（超出範圍）時不傳，按鈕停用 */
  onPrev?: () => void
  onNext?: () => void
}

export default function YearTitle({ label, onPrev, onNext }: Props) {
  return (
    <div className="year-title">
      <button className="year-nav" onClick={onPrev} disabled={!onPrev} aria-label="上一年">
        ‹
      </button>
      <span className="year-label">{label}</span>
      <button className="year-nav" onClick={onNext} disabled={!onNext} aria-label="下一年">
        ›
      </button>
    </div>
  )
}
