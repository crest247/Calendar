// 網址參數 ?type=：版面（calendar-systems.md「版面與月制參數」）；省略或不認得 → hexagon

export type LayoutType = 'hexagon' | 'square'

export function parseTypeParam(s: string | null): LayoutType {
  return s === 'square' ? 'square' : 'hexagon'
}
