import { useId } from 'react'
import type { MoonShape } from '../lib/moon'

// 平頂六角形，放在 54×54 的方框內（頂點取自範例 SVG）
export const HEX_POINTS = '13.5,3.6173 40.5,3.6173 54,27 40.5,50.3827 13.5,50.3827 0,27'

/** 暗面路徑：圓心 (27,27)、r=27；交界線為半橢圓，橫向半軸 |t| */
function darkPath({ t, darkSide }: MoonShape) {
  const side = darkSide === 'left' ? 0 : 1
  const bulge = t > 0 ? 0 : 1
  return `M27,0 A27,27 0 0 ${side} 27,54 A${Math.abs(t)},27 0 0 ${bulge} 27,0 Z`
}

interface Props {
  x: number
  y: number
  label?: string
  /** 外框顏色（外側 2px） */
  border?: string
  /** 淺色（亮面、暗面上的數字） */
  light?: string
  /** 深色（暗面、亮面上的數字） */
  dark?: string
  moon?: MoonShape
  /** 國曆 1 號格子上的小月份數字 */
  monthMark?: string
  /** 星期圖片：有的話只畫圖（六角形裁切），不畫底色 */
  image?: string
}

export default function HexCell({ x, y, label, border, light = '#c9c9c9', dark = '#4c4c4c', moon, monthMark, image }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const hexClip = `hex${id}`
  const darkClip = `dark${id}`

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
        <image href={image} width={54} height={54} clipPath={`url(#${hexClip})`} />
      </g>
    )
  }

  return (
    <g transform={`translate(${x} ${y})`}>
      {border && <polygon points={HEX_POINTS} fill="none" stroke={border} strokeWidth={4} />}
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
    </g>
  )
}
