import { useId } from 'react'

// 疊在星期圖片中央的字（design.md「星期圖片」），兩種版面共用；x、y 是格子中心
export default function WeekdayText({ x, y, text }: { x: number; y: number; text: string }) {
  const shadow = `shadow${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  return (
    <>
      {/* 陰影用 SVG 的 filter：Safari 不一定支援 SVG 元素上的 CSS filter */}
      {/* 疊兩層：單層模糊後太淡 */}
      <filter id={shadow} x="-50%" y="-50%" width="200%" height="200%">
        <feDropShadow dx={0} dy={0} stdDeviation={2} floodColor="#000" floodOpacity={0.9} />
        <feDropShadow dx={0} dy={0} stdDeviation={2} floodColor="#000" floodOpacity={0.9} />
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
