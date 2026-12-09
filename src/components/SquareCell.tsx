import { useId } from 'react'
import type { MoonShape } from '../lib/moon'
import { darkPath } from './moonPath'

// layout-square.md「格子大小」：圓 r = 27（放在 54×54 的方框內），正方形內接於圓，邊長 54 / √2
export const SQUARE_SIDE = 54 / Math.SQRT2
const A = 27 - SQUARE_SIDE / 2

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
  /** 星期圖片：有的話只畫圖（正方形裁切），不畫底色 */
  image?: string
}

/** (x, y) 是 54×54 方框的左上角；正方形在方框正中央 */
export default function SquareCell({ x, y, label, border, light = '#c9c9c9', dark = '#4c4c4c', moon, monthMark, image }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const squareClip = `sq${id}`
  const darkClip = `dark${id}`

  const rect = (props: React.SVGProps<SVGRectElement>) => (
    <rect x={A} y={A} width={SQUARE_SIDE} height={SQUARE_SIDE} {...props} />
  )

  // 字級與基線暫時沿用六角形的數值（layout-square.md「格子內的數字」待量）
  const text = (fill: string) => (
    <>
      {label && (
        <text x={27} y={34.75} textAnchor="middle" fontFamily="Oxanium" fontSize={23.5} fontWeight={700} fill={fill}>
          {label}
        </text>
      )}
      {monthMark && (
        <text x={27} y={17} textAnchor="middle" fontFamily="Oxanium" fontSize={10} fontWeight={700} fill={fill}>
          {monthMark}
        </text>
      )}
    </>
  )

  if (image) {
    return (
      <g transform={`translate(${x} ${y})`}>
        <defs>
          <clipPath id={squareClip}>{rect({})}</clipPath>
        </defs>
        <image href={image} width={54} height={54} clipPath={`url(#${squareClip})`} />
      </g>
    )
  }

  return (
    <g transform={`translate(${x} ${y})`}>
      {rect({ fill: light })}
      {moon && (
        <>
          <defs>
            <clipPath id={squareClip}>{rect({})}</clipPath>
            <clipPath id={darkClip}>
              <path d={darkPath(moon)} />
            </clipPath>
          </defs>
          {text(dark)}
          <g clipPath={`url(#${squareClip})`}>
            <path d={darkPath(moon)} fill={dark} />
          </g>
          <g clipPath={`url(#${darkClip})`}>{text(light)}</g>
        </>
      )}
      {!moon && text(dark)}
      {/* 外框最後畫、蓋在內容上：內容邊緣的反鋸齒才不會在外框內側露出一條縫 */}
      {border && rect({ fill: 'none', stroke: border, strokeWidth: 2 })}
    </g>
  )
}
