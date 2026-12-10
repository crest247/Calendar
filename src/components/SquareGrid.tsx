import SquareCell, { SQUARE_SIDE } from './SquareCell'
import { WEEKDAY_CHARS } from '../lib/weekday'
import { anchorLast } from '../lib/anchorCell'
import type { Day } from '../lib/month'
import { moonShape } from '../lib/moon'
import { cellColors } from '../lib/colors'
import Sun from '../assets/Sun.svg'
import Mon from '../assets/Mon.svg'
import Tue from '../assets/Tue.svg'
import Wed from '../assets/Wed.svg'
import Thu from '../assets/Thu.svg'
import Fri from '../assets/Fri.svg'
import Sat from '../assets/Sat.svg'

// getUTCDay() 的順序：0 = 日；星期列固定週日到週六
const WEEKDAY_IMAGES = [Sun, Mon, Tue, Wed, Thu, Fri, Sat]

// layout-square.md「排列」：格子間距同六邊形（中心距 60 − 格高 54 × √3 / 2）
const GAP = 60 - (54 * Math.sqrt(3)) / 2
const PITCH = SQUARE_SIDE + GAP
// 格子外往外留的邊：錨點那格放大後，外圈外緣離原本的格子邊約 9.3，留 10（手機上邊欄才不會被螢幕切掉）
const PAD = 10

interface Props {
  days: Day[]
  /** 錨點（YYYY-MM-DD）：這一天的格子放大、外面畫外圈 */
  anchor: string
  /** 點日期格：換錨點 */
  onPick: (date: string) => void
  /** 1 日的格子要不要顯示小月份數字（國曆月不顯示） */
  showMonthMark: boolean
}

export default function SquareGrid({ days, anchor, onPick, showMonthMark }: Props) {
  const startDow = new Date(`${days[0].date}T00:00:00Z`).getUTCDay()
  const rows = 1 + 6 // 星期列 + 最多 6 排日期；排數少時下方留白，高度固定

  // 第 row 排（0 = 星期列）第 col 欄的格子中心
  const center = (row: number, col: number) => ({
    cx: SQUARE_SIDE / 2 + col * PITCH,
    cy: SQUARE_SIDE / 2 + row * PITCH,
  })

  const w = 6 * PITCH + SQUARE_SIDE + 2 * PAD
  const h = (rows - 1) * PITCH + SQUARE_SIDE + 2 * PAD

  return (
    <svg viewBox={`${-PAD} ${-PAD} ${w} ${h}`} style={{ display: 'block', width: '100%', height: 'auto', overflow: 'visible' }}>
      {WEEKDAY_IMAGES.map((img, col) => {
        const { cx, cy } = center(0, col)
        return <SquareCell key={`w${col}`} cx={cx} cy={cy} image={img} label={WEEKDAY_CHARS[col]} />
      })}
      {/* 錨點那格最後畫，放大後才蓋得住鄰格 */}
      {anchorLast(days, anchor).map(({ d, k }) => {
        const { cx, cy } = center(1 + Math.floor((startDow + k) / 7), (startDow + k) % 7)
        const day = Number(d.date.slice(8))
        const { light, dark } = cellColors(d.hue)
        return (
          <SquareCell
            key={d.date}
            cx={cx}
            cy={cy}
            label={String(day)}
            anchor={d.date === anchor}
            onClick={() => onPick(d.date)}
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
