// calendar-systems.md「切換按鈕」：月制、版面都是膠囊開關，版面用圖示；右邊一顆圓形「今」跳到今天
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

interface Props {
  system: MonthSystem
  type: LayoutType
  onSystem: (s: MonthSystem) => void
  onType: (t: LayoutType) => void
  onToday: () => void
}

export default function Switcher({ system, type, onSystem, onType, onToday }: Props) {
  return (
    <div className="switcher">
      <div className="pill" role="group" aria-label="月制">
        {SYSTEMS.map((o) => (
          <button key={o.value} className="pill-btn" aria-pressed={o.value === system} onClick={() => onSystem(o.value)}>
            {o.label}
          </button>
        ))}
      </div>
      <div className="pill" role="group" aria-label="版面">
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
      <button className="today-btn" aria-label="跳到今天" onClick={onToday}>
        今
      </button>
    </div>
  )
}
