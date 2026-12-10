import { Fragment } from 'react'
import { legendColor } from '../lib/colors'
import { dayInfo } from '../lib/dayInfo'
import type { MonthData } from '../lib/month'
import type { MonthSystem } from '../lib/systemParam'

// 「這一天」頁籤（design.md「頁籤與「這一天」」）：
// 大字是目前月制的日期，下面是另外兩種月制、星期、節日節氣、連假
// 顏色同圖例：日期、節日、節氣用那天格子的色相，連假用連假的色相

const ORDER: MonthSystem[] = ['solar', 'lunar', 'earthly']
// 地支月的小字不加標籤（「子月第19天」本身就看得出來）
const LABELS: Partial<Record<MonthSystem, string>> = { solar: '國曆', lunar: '農曆' }

interface Props {
  month: MonthData
  date: string
  system: MonthSystem
}

export default function DayInfo({ month, date, system }: Props) {
  const info = dayInfo(month, date)
  const big = info[system]
  const others = ORDER.filter((s) => s !== system)
  const labeled = others.filter((s) => LABELS[s] && info[s])
  return (
    <div className="legend day-info" style={{ color: legendColor(info.hue) }}>
      {/* 寬版時 day-top、day-others、day-events 不成框（照原順序往下排）；窄版才分左右 */}
      <div className="day-top">
        {big && (
          <div className="day-big">
            <div className="day-big-month">{big.month}</div>
            <div className="day-big-day">{big.day}</div>
          </div>
        )}
        <div className="day-weekday">{info.weekday}</div>
        {/* 星期下面的線只有寬版有（窄版這裡是左右分） */}
        <div className="day-rule day-rule-top" />
        <div className="day-others">
          <div className="day-labeled">
            {labeled.map((s) => (
              <Fragment key={s}>
                <span>{LABELS[s]}</span>
                {/* 一字一個 span：寬版要把字平均分散在日期欄裡 */}
                <span className="day-date">
                  {[...info[s]!.text].map((ch, i) => (
                    <span key={i}>{ch}</span>
                  ))}
                </span>
              </Fragment>
            ))}
          </div>
          {others.includes('earthly') && info.earthly && <div>{info.earthly.text}</div>}
        </div>
      </div>
      {(info.events.length > 0 || info.periods.length > 0) && <div className="day-rule" />}
      <div className="day-events">
        {info.events.map((e) => (
          <div key={e.name}>{e.name}</div>
        ))}
        {info.periods.map((p) => (
          <div key={p.start + p.name} className="day-period" style={{ color: legendColor(p.hue) }}>
            {p.name}
          </div>
        ))}
      </div>
    </div>
  )
}
