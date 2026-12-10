import HexCell from './HexCell'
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

// getUTCDay() 的順序：0 = 日
const WEEKDAY_IMAGES = [Sun, Mon, Tue, Wed, Thu, Fri, Sat]

// 範例座標（595×420 版面中的日期區）
const TOP_X = [239, 343, 447] // 每週上排 3 格
const BOTTOM_X = [187, 291, 395, 499] // 每週下排 4 格
const FIRST_Y = 57 // 第一排（星期列）上排的 y
const ROW_OFFSET = 30 // 上下排差
const WEEK_STEP = 60 // 週與週的差

// 第 row 排（0 = 星期列）第 i 格（0～6）的左上角座標
function slot(row: number, i: number) {
  const y = FIRST_Y + row * WEEK_STEP
  return i < 3 ? { x: TOP_X[i], y } : { x: BOTTOM_X[i - 3], y: y + ROW_OFFSET }
}

// 日期區範圍：格子 x 187～553，再加上錨點的外圈往外凸出（尖角約 5.8px、邊 5px）：
// 左邊最外的格子外圈到 x ≈ 181.2、右邊到 ≈ 558.8，上下各留約 1.7px；
// y 從 57（星期列上緣）到第 5 排日期的上排下緣的外圈（≈ 412.4）加邊 → 414（最多 31 天）；
// 32 天會用到第 5 排的下排，高度多 ROW_OFFSET。高度一律留成 32 天的高度，天數少時下方留白
// 錨點那格放大後會超出一點，靠 overflow: visible 畫出來，範圍不另外加大
const VIEW = { x: 176.5, y: 57, w: 387, h: 414 - 57 + ROW_OFFSET }

interface Props {
  days: Day[]
  /** 錨點（YYYY-MM-DD）：這一天的格子放大、外面畫外圈 */
  anchor: string
  /** 點日期格：換錨點 */
  onPick: (date: string) => void
  /** 1 日的格子要不要顯示小月份數字（國曆月不顯示） */
  showMonthMark: boolean
}

export default function HexGrid({ days, anchor, onPick, showMonthMark }: Props) {
  return (
    <svg
      viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
      style={{ display: 'block', width: '100%', height: 'auto', overflow: 'visible' }}
    >
      {/* 星期列：第 i 格 = 第 i 天的星期（從初一的星期開始輪） */}
      {days.slice(0, 7).map((d, i) => {
        const { x, y } = slot(0, i)
        const weekday = new Date(`${d.date}T00:00:00Z`).getUTCDay()
        return <HexCell key={`w${i}`} x={x} y={y} image={WEEKDAY_IMAGES[weekday]} label={WEEKDAY_CHARS[weekday]} />
      })}
      {/* 日期格：農曆日 1～30 依序 */}
      {/* 錨點那格最後畫，放大後才蓋得住鄰格 */}
      {anchorLast(days, anchor).map(({ d, k }) => {
        const { x, y } = slot(1 + Math.floor(k / 7), k % 7)
        const day = Number(d.date.slice(8))
        const { light, dark } = cellColors(d.hue)
        return (
          <HexCell
            key={d.date}
            x={x}
            y={y}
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
