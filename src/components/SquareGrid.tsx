import SquareCell, { SQUARE_SIDE } from './SquareCell'
import type { Day } from '../lib/month'
import { moonShape } from '../lib/moon'
import { cellColors } from '../lib/colors'
import Sun from '../assets/Sun.png'
import Mon from '../assets/Mon.png'
import Tue from '../assets/Tue.png'
import Wed from '../assets/Wed.png'
import Thu from '../assets/Thu.png'
import Fri from '../assets/Fri.png'
import Sat from '../assets/Sat.png'

// getUTCDay() 的順序：0 = 日；星期列固定週日到週六
const WEEKDAY_IMAGES = [Sun, Mon, Tue, Wed, Thu, Fri, Sat]

// layout-square.md「排列」：格子間距同六角形（中心距 60 − 格高 54 × √3 / 2）
const GAP = 60 - (54 * Math.sqrt(3)) / 2
const PITCH = SQUARE_SIDE + GAP
const STROKE = 2 // 描邊往外凸出

interface Props {
  days: Day[]
  /** 1 日的格子要不要顯示小月份數字（國曆月不顯示） */
  showMonthMark: boolean
}

export default function SquareGrid({ days, showMonthMark }: Props) {
  const startDow = new Date(`${days[0].date}T00:00:00Z`).getUTCDay()
  const dateRows = Math.ceil((startDow + days.length) / 7)
  const rows = 1 + dateRows // 含星期列

  // 第 row 排（0 = 星期列）第 col 欄的格子中心
  const center = (row: number, col: number) => ({
    cx: SQUARE_SIDE / 2 + col * PITCH,
    cy: SQUARE_SIDE / 2 + row * PITCH,
  })

  const w = 6 * PITCH + SQUARE_SIDE + 2 * STROKE
  const h = (rows - 1) * PITCH + SQUARE_SIDE + 2 * STROKE

  return (
    <svg viewBox={`${-STROKE} ${-STROKE} ${w} ${h}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
      {WEEKDAY_IMAGES.map((img, col) => {
        const { cx, cy } = center(0, col)
        return <SquareCell key={`w${col}`} cx={cx} cy={cy} image={img} />
      })}
      {days.map((d, k) => {
        const { cx, cy } = center(1 + Math.floor((startDow + k) / 7), (startDow + k) % 7)
        const day = Number(d.date.slice(8))
        const { light, dark } = cellColors(d.hue)
        return (
          <SquareCell
            key={d.date}
            cx={cx}
            cy={cy}
            label={String(day)}
            border={dark}
            light={light}
            dark={dark}
            moon={moonShape(d.date)}
            monthMark={showMonthMark && day === 1 ?String(Number(d.date.slice(5, 7))) : undefined}
          />
        )
      })}
    </svg>
  )
}
