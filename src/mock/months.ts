import { applyPeriod, type Hue } from '../lib/colors'

// 寫死的月份（農曆資料、節日判定做好之前先用）

export interface MockDay {
  /** 國曆日期 YYYY-MM-DD */
  date: string
  /** 格子顏色（原本的顏色先寫死，再套上期間色） */
  hue: Hue
}

/** 圖例的單日項目；hue 是當天格子的顏色 */
export interface MockEvent {
  date: string
  name: string
  hue: Hue
}

/** 圖例的期間項目 */
export interface MockPeriod {
  start: string
  end: string
  name: string
  hue: Hue
}

export interface MockMonth {
  year: number
  month: number
  leap: boolean
  days: MockDay[]
  events: MockEvent[]
  periods: MockPeriod[]
}

interface MonthSpec {
  year: number
  month: number
  leap: boolean
  /** 初一 YYYY-MM-DD */
  first: string
  length: number
  /** 有節日或節氣的日子原本的顏色；其他日子週六日紅、平日灰 */
  special: Record<string, Hue>
  /** 圖例單日項目（顏色取當天格子） */
  events: { date: string; name: string }[]
  periods: MockPeriod[]
}

function makeMonth({ year, month, leap, first, length, special, events, periods }: MonthSpec): MockMonth {
  const start = Date.parse(`${first}T00:00:00Z`)
  const days = Array.from({ length }, (_, i): MockDay => {
    const d = new Date(start + i * 86400000)
    const date = d.toISOString().slice(0, 10)
    const weekend = d.getUTCDay() === 0 || d.getUTCDay() === 6
    const base: Hue = special[date] ?? (weekend ? '紅' : '灰')
    // 依序套上涵蓋當天的期間
    const hue = periods
      .filter((p) => p.start <= date && date <= p.end)
      .reduce((h, p) => applyPeriod(h, p.hue), base)
    return { date, hue }
  })
  const hueOf = (date: string) => days.find((d) => d.date === date)?.hue ?? '灰'
  return {
    year,
    month,
    leap,
    days,
    events: events.map((e) => ({ ...e, hue: hueOf(e.date) })),
    periods,
  }
}

// 2026 冬月：初一 2026-12-09（三）～ 三十 2027-01-07（四），共 30 天
export const winter2026 = makeMonth({
  year: 2026,
  month: 11,
  leap: false,
  first: '2026-12-09',
  length: 30,
  special: {
    '2026-12-22': '青', // 冬至（節氣・平日）
    '2026-12-24': '紫', // 平安夜（節日・平日）
    '2026-12-25': '黃', // 聖誕節、行憲紀念日（兩個節日・假日）
    '2027-01-01': '橙', // 元旦（節日・假日）
    '2027-01-05': '青', // 小寒（節氣・平日）
  },
  // 圖例：照冬月範例圖
  events: [
    { date: '2026-12-22', name: '冬至' },
    { date: '2026-12-24', name: '平安夜' },
    { date: '2026-12-25', name: '聖誕節' },
    { date: '2026-12-25', name: '行憲紀念日' },
    { date: '2027-01-01', name: '元旦' },
    { date: '2027-01-05', name: '小寒' },
  ],
  periods: [
    { start: '2026-12-21', end: '2026-12-24', name: '期末考週', hue: '灰' },
    { start: '2026-12-28', end: '2027-02-14', name: '寒假', hue: '灰' },
    { start: '2026-12-28', end: '2026-12-31', name: '初選第一階段', hue: '灰' },
    { start: '2027-01-04', end: '2027-01-06', name: '初選第二階段', hue: '灰' },
  ],
})

// 2025 閏六月：初一 2025-07-25（五）～ 二十九 2025-08-22（五），共 29 天
export const leap6of2025 = makeMonth({
  year: 2025,
  month: 6,
  leap: true,
  first: '2025-07-25',
  length: 29,
  special: {
    '2025-08-07': '青', // 立秋（節氣・平日）
    '2025-08-08': '紫', // 父親節（節日・平日）
  },
  events: [
    { date: '2025-08-07', name: '立秋' },
    { date: '2025-08-08', name: '父親節' },
  ],
  periods: [],
})

export const mockMonths: MockMonth[] = [leap6of2025, winter2026]
