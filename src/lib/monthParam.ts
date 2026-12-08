// 網址參數 ?m=：YYYY-MM（月份兩位數），閏月後面加大寫 L，例：2026-11、2025-06L

export interface MonthId {
  year: number
  month: number
  leap: boolean
}

export function parseMonthParam(s: string | null): MonthId | null {
  const m = s?.match(/^(\d{4})-(0[1-9]|1[0-2])(L?)$/)
  if (!m) return null
  return { year: Number(m[1]), month: Number(m[2]), leap: m[3] === 'L' }
}

export function monthKey({ year, month, leap }: MonthId) {
  return `${year}-${String(month).padStart(2, '0')}${leap ? 'L' : ''}`
}
