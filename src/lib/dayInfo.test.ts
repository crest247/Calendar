import { describe, expect, it } from 'vitest'
import { dayInfo, lunarDayName } from './dayInfo'
import { buildMonthIn } from './month'

const lunar = (year: number, month: number, leap = false) => buildMonthIn('lunar', { year, month, leap })!

describe('農曆日名', () => {
  it('初一～三十', () => {
    expect([1, 9, 10, 11, 19, 20, 21, 29, 30].map(lunarDayName)).toEqual([
      '初一', '初九', '初十', '十一', '十九', '二十', '廿一', '廿九', '三十',
    ])
  })
})

describe('這一天的內容', () => {
  it('普通的一天：國曆、農曆、地支月第幾天、星期', () => {
    // 冬月初一 = 2026-12-09（週三）；大雪 2026-12-07 起算子月，所以是第 3 天
    const info = dayInfo(lunar(2026, 11), '2026-12-09')
    expect(info.solar).toEqual({ month: '12月', day: '9', text: '12/09' })
    expect(info.lunar).toEqual({ month: '冬月', day: '初一', text: '冬月初一' })
    expect(info.earthly).toEqual({ month: '子月', day: '第3天', text: '子月第3天' })
    expect(info.weekday).toBe('星期三')
    expect(info.events).toEqual([])
    expect(info.periods).toEqual([])
  })

  it('節氣：冬至', () => {
    const info = dayInfo(lunar(2026, 11), '2026-12-22')
    expect(info.events.map((e) => e.name)).toEqual(['冬至'])
    expect(info.hue).toBe(info.events[0].hue)
  })

  it('連假內：名稱與顏色來自連假', () => {
    // 2027-01-01 是週五，元旦連假 1/1～1/3
    const month = lunar(2026, 11)
    const info = dayInfo(month, '2027-01-02')
    expect(info.periods).toHaveLength(1)
    expect(info.periods[0].name).toBe('元旦連假')
    expect(info.periods[0]).toBe(month.periods.find((p) => p.name === '元旦連假'))
  })

  it('閏月：前面加「閏」', () => {
    // 2025 年閏六月初一 = 2025-07-25
    expect(dayInfo(lunar(2025, 6, true), '2025-07-25').lunar?.text).toBe('閏六月初一')
  })

  it('三種月制都能算：同一天在國曆月裡', () => {
    const solar = buildMonthIn('solar', { year: 2026, month: 12, leap: false })!
    const info = dayInfo(solar, '2026-12-09')
    expect(info.lunar?.text).toBe('冬月初一')
    expect(info.earthly?.text).toBe('子月第3天')
  })
})
