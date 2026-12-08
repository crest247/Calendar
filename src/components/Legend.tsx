import { legendColor } from '../lib/colors'
import type { MonthEvent, MonthPeriod } from '../lib/month'

// design.md「圖例」：單日區在上，期間區在下

/** 日期「月/日」：月份上標；月、日都固定兩位寬，個位數置中 */
function MD({ date }: { date: string }) {
  return (
    <span className="md">
      <span className="md-m">
        <span className="md-mn">{Number(date.slice(5, 7))}</span>/
      </span>
      <span className="md-d">{Number(date.slice(8, 10))}</span>
    </span>
  )
}

interface Props {
  events: MonthEvent[]
  periods: MonthPeriod[]
}

export default function Legend({ events, periods }: Props) {
  return (
    <div className="legend">
      <div className="legend-events">
        {events.map((e) => (
          <div key={e.date + e.name} className="legend-event" style={{ color: legendColor(e.hue) }}>
            <MD date={e.date} />
            <span className="legend-name">
              {[...e.name].map((ch, i) => (
                <span key={i}>{ch}</span>
              ))}
            </span>
          </div>
        ))}
      </div>
      {periods.length > 0 && (
        <div className="legend-periods">
          {periods.map((p) => (
            <div key={p.start + p.name} className="legend-period" style={{ color: legendColor(p.hue) }}>
              <div>
                <MD date={p.start} />~<MD date={p.end} />
              </div>
              <div>{p.name}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
