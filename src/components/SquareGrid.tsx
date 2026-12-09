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
}

export default function SquareGrid({ days }: Props) {
  const startDow = new Date(`${days[0].date}T00:00:00Z`).getUTCDay()
  const dateRows = Math.ceil((startDow + days.length) / 7)
  const rows = 1 + dateRows // 含星期列

  // 第 row 排（0 = 星期列）第 col 欄的 54×54 方框左上角（正方形中心在方框中心）
  const box = (row: number, col: number) => ({
    x: SQUARE_SIDE / 2 + col * PITCH - 27,
    y: SQUARE_SIDE / 2 + row * PITCH - 27,
  })

  const w = 6 * PITCH + SQUARE_SIDE + 2 * STROKE
  const h = (rows - 1) * PITCH + SQUARE_SIDE + 2 * STROKE

  return (
    <svg viewBox={`${-STROKE} ${-STROKE} ${w} ${h}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
      {WEEKDAY_IMAGES.map((img, col) => {
        const { x, y } = box(0, col)
        return <SquareCell key={`w${col}`} x={x} y={y} image={img} />
      })}
      {days.map((d, k) => {
        const { x, y } = box(1 + Math.floor((startDow + k) / 7), (startDow + k) % 7)
        const day = Number(d.date.slice(8))
        const { light, dark } = cellColors(d.hue)
        return (
          <SquareCell
            key={d.date}
            x={x}
            y={y}
            label={String(day)}
            border={dark}
            light={light}
            dark={dark}
            moon={moonShape(d.date)}
            monthMark={day === 1 ? String(Number(d.date.slice(5, 7))) : undefined}
          />
        )
      })}
    </svg>
  )
}
