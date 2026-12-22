// calendar-systems.md「切換按鈕」：月制、版面都是膠囊開關（選中的白底是一塊會滑動的滑塊），版面用圖示；右邊一顆圓形「今」跳到今天
import type { MonthSystem } from '../lib/systemParam'
import type { LayoutType } from '../lib/typeParam'

const SYSTEMS: { value: MonthSystem; label: string }[] = [
  { value: 'lunar', label: '農曆' },
  { value: 'solar', label: '國曆' },
  { value: 'earthly', label: '地支' },
]

// 版面圖示不顯示字，label 只給螢幕報讀
const TYPES: { value: LayoutType; label: string; shape: React.ReactNode }[] = [
  { value: 'hexagon', label: '六邊形', shape: <path d="M8 4h12l6 10-6 10H8L2 14z" /> },
  { value: 'square', label: '正方形', shape: <rect x="5" y="5" width="18" height="18" rx="2" /> },
]

/** 滑塊在第 i 顆（共 n 顆）：寬度和位置都由 CSS 用這兩個變數算 */
const pillStyle = (i: number, n: number) => ({ '--i': i, '--n': n }) as React.CSSProperties

interface Props {
  system: MonthSystem
  type: LayoutType
  onSystem: (s: MonthSystem) => void
  onType: (t: LayoutType) => void
  onToday: () => void
  /** 選定的日期是不是今天：是的話「今」是選取態 */
  isToday: boolean
}

export default function Switcher({ system, type, onSystem, onType, onToday, isToday }: Props) {
  return (
    <div className="switcher">
      <div className="pill" role="group" aria-label="月制" style={pillStyle(SYSTEMS.findIndex((o) => o.value === system), SYSTEMS.length)}>
        <span className="pill-thumb" aria-hidden="true" />
        {SYSTEMS.map((o) => (
          <button key={o.value} className="pill-btn" aria-pressed={o.value === system} onClick={() => onSystem(o.value)}>
            {o.label}
          </button>
        ))}
      </div>
      <div className="pill" role="group" aria-label="版面" style={pillStyle(TYPES.findIndex((o) => o.value === type), TYPES.length)}>
        <span className="pill-thumb" aria-hidden="true" />
        {TYPES.map((o) => (
          <button
            key={o.value}
            className="pill-btn icon-btn"
            aria-label={o.label}
            aria-pressed={o.value === type}
            onClick={() => onType(o.value)}
          >
            <svg viewBox="0 0 28 28" aria-hidden="true">
              {o.shape}
            </svg>
          </button>
        ))}
      </div>
      <button className="today-btn" aria-label="跳到今天" aria-pressed={isToday} onClick={onToday}>
        <span className="today-face">今</span>
      </button>
    </div>
  )
}
