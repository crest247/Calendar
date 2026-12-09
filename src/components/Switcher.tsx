// calendar-systems.md「切換按鈕」：兩組分段按鈕，切換月制、版面
import type { MonthSystem } from '../lib/systemParam'
import type { LayoutType } from '../lib/typeParam'

const SYSTEMS: { value: MonthSystem; label: string }[] = [
  { value: 'lunar', label: '農曆' },
  { value: 'solar', label: '國曆' },
  { value: 'earthly', label: '地支' },
]

const TYPES: { value: LayoutType; label: string }[] = [
  { value: 'hexagon', label: '六邊形' },
  { value: 'square', label: '正方形' },
]

interface Props {
  system: MonthSystem
  type: LayoutType
  onSystem: (s: MonthSystem) => void
  onType: (t: LayoutType) => void
}

function Group<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: { value: T; label: string }[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <div className="switch-group" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          className="switch-btn"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export default function Switcher({ system, type, onSystem, onType }: Props) {
  return (
    <div className="switcher">
      <Group label="月制" options={SYSTEMS} value={system} onChange={onSystem} />
      <Group label="版面" options={TYPES} value={type} onChange={onType} />
    </div>
  )
}
