import { useId } from 'react'
import type { MoonShape } from '../lib/moon'
import { darkPath } from './moonPath'
import WeekdayText from './WeekdayText'
import AnchorShadow from './AnchorShadow'
import { ANCHOR_SCALE } from '../lib/anchorCell'
import { IMAGE_SCALE } from '../lib/weekday'

// 平頂六邊形，放在 54×54 的方框內（頂點取自範例 SVG）
export const HEX_POINTS = '13.5,3.6173 40.5,3.6173 54,27 40.5,50.3827 13.5,50.3827 0,27'

// 錨點的外圈：六邊形往外放大，圈的中線離格邊 4px、圈寬 2.5px；是正六邊形，從中心等比放大。
// 之後整格連圈再放大 ANCHOR_SCALE
const HEX_APOTHEM = 27 * Math.cos(Math.PI / 6)
const RING_SCALE = (HEX_APOTHEM + 4) / HEX_APOTHEM
const HEX_RING_POINTS = HEX_POINTS.split(' ')
  .map((p) => {
    const [px, py] = p.split(',').map(Number)
    return `${27 + (px - 27) * RING_SCALE},${27 + (py - 27) * RING_SCALE}`
  })
  .join(' ')

interface Props {
  x: number
  y: number
  label?: string
  /** 錨點：整格放大、加陰影，外面多畫一圈同格子深色的外圈 */
  anchor?: boolean
  /** 點格子（日期格才有） */
  onClick?: () => void
  /** 外框顏色（外側 2px） */
  border?: string
  /** 淺色（亮面、暗面上的數字） */
  light?: string
  /** 深色（暗面、亮面上的數字） */
  dark?: string
  moon?: MoonShape
  /** 國曆 1 號格子上的小月份數字 */
  monthMark?: string
  /** 星期圖片：有的話只畫圖（六邊形裁切）和中央的星期字（label），不畫底色 */
  image?: string
}

export default function HexCell({ x, y, label, anchor, onClick, border, light = '#c9c9c9', dark = '#4c4c4c', moon, monthMark, image }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const hexClip = `hex${id}`
  const darkClip = `dark${id}`
  const shadow = `anchor${id}`
  // 從格子中心放大
  const zoom = anchor ? ` translate(27 27) scale(${ANCHOR_SCALE}) translate(-27 -27)` : ''

  const text = (fill: string) => (
    <>
      {label && (
        // 字級與基線量自 examples/example.png：數字高約 16.4、垂直範圍 18～35
        <text x={27} y={34.75} textAnchor="middle" fontFamily="Oxanium" fontSize={23.5} fontWeight={700} fill={fill}>
          {label}
        </text>
      )}
      {monthMark && (
        // 範例 1 號格子的小「12」：高約 8.4、垂直範圍 5～14
        <text x={27} y={14} textAnchor="middle" fontFamily="Oxanium" fontSize={12} fontWeight={700} fill={fill}>
          {monthMark}
        </text>
      )}
    </>
  )

  if (image) {
    return (
      <g transform={`translate(${x} ${y})`}>
        <defs>
          <clipPath id={hexClip}>
            <polygon points={HEX_POINTS} />
          </clipPath>
        </defs>
        <image
          href={image}
          x={27 - 27 * IMAGE_SCALE}
          y={27 - 27 * IMAGE_SCALE}
          width={54 * IMAGE_SCALE}
          height={54 * IMAGE_SCALE}
          clipPath={`url(#${hexClip})`}
        />
        {label && <WeekdayText x={27} y={27} text={label} />}
      </g>
    )
  }

  return (
    <g
      transform={`translate(${x} ${y})${zoom}`}
      filter={anchor ? `url(#${shadow})` : undefined}
      onClick={onClick}
      style={onClick ? { cursor: 'pointer' } : undefined}
    >
      {anchor && <AnchorShadow id={shadow} />}
      <polygon points={HEX_POINTS} fill={light} />
      {moon && (
        <>
          <defs>
            <clipPath id={hexClip}>
              <polygon points={HEX_POINTS} />
            </clipPath>
            <clipPath id={darkClip}>
              <path d={darkPath(moon)} />
            </clipPath>
          </defs>
          {text(dark)}
          <g clipPath={`url(#${hexClip})`}>
            <path d={darkPath(moon)} fill={dark} />
          </g>
          <g clipPath={`url(#${darkClip})`}>{text(light)}</g>
        </>
      )}
      {!moon && text(dark)}
      {/* 外框最後畫、蓋在內容上：內容邊緣的反鋸齒才不會在外框內側露出一條縫 */}
      {border && <polygon points={HEX_POINTS} fill="none" stroke={border} strokeWidth={2} />}
      {anchor && <polygon points={HEX_RING_POINTS} fill="none" stroke={dark} strokeWidth={2.5} />}
    </g>
  )
}
