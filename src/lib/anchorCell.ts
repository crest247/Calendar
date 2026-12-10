// 錨點（選定日期）那一格整格放大的倍數（layout-hexagon.md、layout-square.md「選定的格子」）
export const ANCHOR_SCALE = 1.14

// 日期格的畫圖順序：錨點那格排到最後（SVG 後畫的在上面）；k 是原本第幾天（從 0）
export function anchorLast<T extends { date: string }>(days: T[], anchor: string) {
  return days.map((d, k) => ({ d, k })).sort((a, b) => Number(a.d.date === anchor) - Number(b.d.date === anchor))
}
