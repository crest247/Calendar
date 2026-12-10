// 左欄圖例處的頁籤：「本月」是整個月的圖例，「這一天」是錨點那一天的內容
export type SideTab = 'month' | 'day'

const TABS: { value: SideTab; label: string }[] = [
  { value: 'month', label: '本月' },
  { value: 'day', label: '這一天' },
]

interface Props {
  value: SideTab
  onChange: (t: SideTab) => void
}

export default function SideTabs({ value, onChange }: Props) {
  return (
    <div className="switch-group side-tabs" role="group" aria-label="左欄內容">
      {TABS.map((t) => (
        <button key={t.value} className="switch-btn" aria-pressed={t.value === value} onClick={() => onChange(t.value)}>
          {t.label}
        </button>
      ))}
    </div>
  )
}
