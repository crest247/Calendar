import type { MoonShape } from '../lib/moon'

/** 暗面路徑：圓心 (27,27)、r=27；交界線為半橢圓，橫向半軸 |t|（六邊形、正方形共用） */
export function darkPath({ t, darkSide }: MoonShape) {
  const side = darkSide === 'left' ? 0 : 1
  const bulge = t > 0 ? 0 : 1
  return `M27,0 A27,27 0 0 ${side} 27,54 A${Math.abs(t)},27 0 0 ${bulge} 27,0 Z`
}
