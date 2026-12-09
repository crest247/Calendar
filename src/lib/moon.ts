import { MoonPhase } from 'astronomy-engine'

export interface MoonShape {
  /** 交界線在圓中線上的 x（相對圓心），+27～−27 */
  t: number
  /** 暗面在交界線的哪一側 */
  darkSide: 'left' | 'right'
}

/** 台灣時間當天 24:00（＝隔天 00:00）的月相（design.md「月相」、layout-hexagon.md「月相」） */
export function moonShape(date: string): MoonShape {
  const angle = MoonPhase(new Date(Date.parse(`${date}T00:00:00+08:00`) + 86400000))
  return angle < 180
    ? { t: 27 - 0.3 * angle, darkSide: 'left' }
    : { t: 27 - 0.3 * (angle - 180), darkSide: 'right' }
}
