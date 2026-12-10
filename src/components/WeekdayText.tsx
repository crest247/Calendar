// 疊在星期圖片中央的字（design.md「星期圖片」），兩種版面共用；x、y 是格子中心

// 描邊色：各星球圖同色系的深色
const OUTLINE: Record<string, string> = {
  日: '#8a4300',
  一: '#34434f',
  二: '#6b140d',
  三: '#4a3a28',
  四: '#6e2c0c',
  五: '#7a521c',
  六: '#625214',
}

export default function WeekdayText({ x, y, text }: { x: number; y: number; text: string }) {
  return (
    <text
      x={x}
      y={y + 6}
      textAnchor="middle"
      fontFamily="Huninn"
      fontSize={17}
      fontWeight={700}
      fill="#fff"
      stroke={OUTLINE[text]}
      strokeWidth={2.5}
      paintOrder="stroke"
    >
      {text}
    </text>
  )
}
