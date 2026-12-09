// design.md「顏色 › OKLCH 數值」

export type Hue = '紅' | '橙' | '黃' | '綠' | '青' | '藍' | '紫' | '灰'

// 色相順序：H = 345° + k × 360/7
const HUE_ORDER: Hue[] = ['紅', '橙', '黃', '綠', '青', '藍', '紫']

function hueAngle(hue: Hue) {
  return (345 + (HUE_ORDER.indexOf(hue) * 360) / 7) % 360
}

/**
 * design.md「遠期計畫 › 特殊活動的格子顏色 › 期間活動」：格子原本的顏色套上期間色後的顏色。
 * 原本的顏色已代表「是否假日」與「有沒有節日或節氣」：
 * - 灰：平日・沒有；紅：假日・沒有（含補假）
 * - 紫、青、藍：平日・有；橙、綠、黃：假日・有
 * 只有紫、藍期間會影響格子，其他期間色原色不變。
 */
export function applyPeriod(base: Hue, period: Hue): Hue {
  if (period !== '紫' && period !== '藍') return base
  const holiday = base === '紅' || base === '橙' || base === '綠' || base === '黃'
  const hasFestival = base !== '灰' && base !== '紅'
  if (period === '紫' && !hasFestival) return holiday ? '橙' : '紫'
  return holiday ? '黃' : '藍'
}

/** 圖例文字色（L 74.4%、C 0.08，灰色 C 0） */
export function legendColor(hue: Hue) {
  return hue === '灰' ? 'oklch(74.4% 0 0)' : `oklch(74.4% 0.08 ${+hueAngle(hue).toFixed(2)})`
}

/** 格子的淺色（L 83.5%）、深色（L 41.7%）；C 0.04，灰色 C 0 */
export function cellColors(hue: Hue) {
  const c = hue === '灰' ? 0 : 0.04
  const h = hue === '灰' ? 0 : +hueAngle(hue).toFixed(2)
  return {
    light: `oklch(83.5% ${c} ${h})`,
    dark: `oklch(41.7% ${c} ${h})`,
  }
}
