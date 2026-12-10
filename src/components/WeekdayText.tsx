// 疊在星期圖片中央的字（design.md「星期圖片」），兩種版面共用；x、y 是格子中心

export default function WeekdayText({ x, y, text }: { x: number; y: number; text: string }) {
  return (
    <text
      x={x}
      y={y + 8}
      textAnchor="middle"
      fontFamily="Huninn"
      fontSize={22}
      fontWeight={700}
      fill="#fff"
      stroke="#000"
      strokeWidth={3}
      paintOrder="stroke"
    >
      {text}
    </text>
  )
}
