import { useId } from 'react'
import type { MoonShape } from '../lib/moon'
import { darkPath } from './moonPath'
import WeekdayText from './WeekdayText'
import AnchorShadow from './AnchorShadow'
import { ANCHOR_SCALE } from '../lib/anchorCell'
import { IMAGE_SCALE } from '../lib/weekday'

// layout-square.md「格子大小」：正方形邊長 = 六邊形的格高 54 × √3 / 2，外接圓 r = 邊長 / √2
export const SQUARE_SIDE = (54 * Math.sqrt(3)) / 2
const HALF = SQUARE_SIDE / 2
// moonPath、星期圖片都是以 r = 27、54×54 的方框畫的，放大 K 倍剛好是外接圓
const R = SQUARE_SIDE / Math.SQRT2
const K = R / 27

// 錨點的外圈：圈的中線離格邊 4px、圈寬 2.5px；之後整格連圈再放大 ANCHOR_SCALE
const RING_OFFSET = 4

interface Props {
  /** 格子中心 */
  cx: number
  cy: number
  label?: string
  /** 錨點：整格放大、加陰影，外面多畫一圈同格子深色的外圈 */
  anchor?: boolean
  /** 點格子（日期格才有） */
  onClick?: () => void
  /** 外框顏色（以格子邊緣為中線，寬 2px） */
  border?: string
  /** 淺色（亮面、暗面上的數字） */
  light?: string
  /** 深色（暗面、亮面上的數字） */
  dark?: string
  moon?: MoonShape
  /** 國曆 1 號格子上的小月份數字 */
  monthMark?: string
  /** 星期圖片：有的話只畫圖（正方形裁切）和中央的星期字（label），不畫底色 */
  image?: string
}

export default function SquareCell({ cx, cy, label, anchor, onClick, border, light = '#c9c9c9', dark = '#4c4c4c', moon, monthMark, image }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const squareClip = `sq${id}`
  const darkClip = `dark${id}`
  const shadow = `anchor${id}`

  const rect = (props: React.SVGProps<SVGRectElement>) => (
    <rect x={-HALF} y={-HALF} width={SQUARE_SIDE} height={SQUARE_SIDE} {...props} />
  )
  // 圓心在格子中心、r = 27 的 54×54 方框 → 放大 K 倍
  const moonTransform = `translate(${-R} ${-R}) scale(${K})`

  // 字級與基線和六邊形相同（六邊形基線 34.75 / 14，圓心 27 → 相對格子中心：數字 +7.75、小月份數字 −13）
  const text = (fill: string) => (
    <>
      {label && (
        <text x={0} y={7.75} textAnchor="middle" fontFamily="Oxanium" fontSize={23.5} fontWeight={700} fill={fill}>
          {label}
        </text>
      )}
      {monthMark && (
        <text x={0} y={-13} textAnchor="middle" fontFamily="Oxanium" fontSize={12} fontWeight={700} fill={fill}>
          {monthMark}
        </text>
      )}
    </>
  )

  if (image) {
    return (
      <g transform={`translate(${cx} ${cy})`}>
        <defs>
          <clipPath id={squareClip}>{rect({})}</clipPath>
        </defs>
        <image
          href={image}
          x={-R * IMAGE_SCALE}
          y={-R * IMAGE_SCALE}
          width={2 * R * IMAGE_SCALE}
          height={2 * R * IMAGE_SCALE}
          clipPath={`url(#${squareClip})`}
        />
        {label && <WeekdayText x={0} y={0} text={label} />}
      </g>
    )
  }

  return (
    <g
      transform={`translate(${cx} ${cy})${anchor ? ` scale(${ANCHOR_SCALE})` : ''}`}
      filter={anchor ? `url(#${shadow})` : undefined}
      onClick={onClick}
      style={onClick ? { cursor: 'pointer' } : undefined}
    >
      {anchor && <AnchorShadow id={shadow} />}
      {rect({ fill: light })}
      {moon && (
        <>
          <defs>
            <clipPath id={squareClip}>{rect({})}</clipPath>
            <clipPath id={darkClip}>
              <path d={darkPath(moon)} transform={moonTransform} />
            </clipPath>
          </defs>
          {text(dark)}
          <g clipPath={`url(#${squareClip})`}>
            <path d={darkPath(moon)} transform={moonTransform} fill={dark} />
          </g>
          <g clipPath={`url(#${darkClip})`}>{text(light)}</g>
        </>
      )}
      {!moon && text(dark)}
      {/* 外框最後畫、蓋在內容上：內容邊緣的反鋸齒才不會在外框內側露出一條縫 */}
      {border && rect({ fill: 'none', stroke: border, strokeWidth: 2 })}
      {anchor &&
        rect({
          x: -HALF - RING_OFFSET,
          y: -HALF - RING_OFFSET,
          width: SQUARE_SIDE + 2 * RING_OFFSET,
          height: SQUARE_SIDE + 2 * RING_OFFSET,
          fill: 'none',
          stroke: dark,
          strokeWidth: 2.5,
        })}
    </g>
  )
}
