import { useId } from 'react'

// 疊在星期圖片中央的字（design.md「星期圖片」），兩種版面共用；x、y 是格子中心

// 陰影色：取自各星球 SVG 的深色（二、四是圖裡原色，其餘由圖裡的顏色壓深）
const SHADOW_COLORS: Record<string, string> = {
  日: '#a84400',
  一: '#55554f',
  二: '#6f2f1b',
  三: '#4a413a',
  四: '#7f4a32',
  五: '#8a6a22',
  六: '#6e5228',
}

export default function WeekdayText({ x, y, text }: { x: number; y: number; text: string }) {
  const shadow = `shadow${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const drop = <feDropShadow dx={0} dy={0} stdDeviation={2} floodColor={SHADOW_COLORS[text]} floodOpacity={0.9} />
  return (
    <>
      {/* 陰影用 SVG 的 filter：Safari 不一定支援 SVG 元素上的 CSS filter */}
      <filter id={shadow} x="-50%" y="-50%" width="200%" height="200%">
        {/* 疊兩層：單層模糊後太淡 */}
        {drop}
        {drop}
      </filter>
      <text
        x={x}
        y={y + 6}
        textAnchor="middle"
        fontFamily="Huninn"
        fontSize={17}
        fontWeight={700}
        fill="#fff"
        filter={`url(#${shadow})`}
      >
        {text}
      </text>
    </>
  )
}
