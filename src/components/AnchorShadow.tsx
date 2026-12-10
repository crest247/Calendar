// 錨點那一格的陰影，兩種版面共用。用 SVG 的 filter：Safari 不一定支援 SVG 元素上的 CSS filter
export default function AnchorShadow({ id }: { id: string }) {
  return (
    <filter id={id} x="-50%" y="-50%" width="200%" height="200%">
      <feDropShadow dx={0} dy={1} stdDeviation={2.5} floodColor="#000" floodOpacity={0.45} />
    </filter>
  )
}
