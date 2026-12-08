// 讀香港天文台「公曆與農曆日期對照表」1901～2100，輸出 src/data/lunar.ts
// 用法：pnpm build:lunar（需要網路；只在要重產資料時跑）
import { writeFileSync, mkdirSync } from 'node:fs'

const FIRST_YEAR = 1901
const LAST_YEAR = 2100
const SOURCE = (y) => `https://www.hko.gov.hk/tc/gts/time/calendar/text/files/T${y}c.txt`
const OUT = new URL('../src/data/lunar.ts', import.meta.url)

const MONTHS = { 正月: 1, 二月: 2, 三月: 3, 四月: 4, 五月: 5, 六月: 6, 七月: 7, 八月: 8, 九月: 9, 十月: 10, 十一月: 11, 十二月: 12 }
// 節氣表的固定順序（每個節氣所在的國曆月份固定）
const TERMS = ['小寒', '大寒', '立春', '雨水', '驚蟄', '春分', '清明', '穀雨', '立夏', '小滿', '芒種', '夏至',
  '小暑', '大暑', '立秋', '處暑', '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至']

async function download(y) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(SOURCE(y))
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return await res.text()
    } catch (e) {
      if (attempt >= 3) throw new Error(`下載 ${y} 失敗：${e.message}`)
    }
  }
}

const pad = (n) => String(n).padStart(2, '0')

const texts = {}
const years = Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i)
for (let i = 0; i < years.length; i += 10) {
  await Promise.all(years.slice(i, i + 10).map(async (y) => (texts[y] = await download(y))))
}

const months = [] // [初一, 月份, 是否閏月]
const terms = {} // 年 → 24 個「幾號」
for (const y of years) {
  const dayOf = new Array(24).fill(0)
  for (const line of texts[y].split(/\r?\n/)) {
    const m = line.match(/^(\d{4})年(\d+)月(\d+)日\s+(\S+)\s+\S+\s*(\S*)/)
    if (!m) continue
    const [, yy, mo, d, lunar, term] = m
    const date = `${yy}-${pad(mo)}-${pad(d)}`
    if (lunar.endsWith('月')) {
      const leap = lunar.startsWith('閏')
      const month = MONTHS[lunar.replace('閏', '')]
      if (!month) throw new Error(`看不懂的月份：${line}`)
      months.push([date, month, leap])
    }
    if (term) {
      const k = TERMS.indexOf(term)
      if (k < 0) throw new Error(`看不懂的節氣：${line}`)
      if (Number(mo) !== Math.floor(k / 2) + 1) throw new Error(`節氣月份不符：${line}`)
      dayOf[k] = Number(d)
    }
  }
  if (dayOf.includes(0)) throw new Error(`${y} 年節氣不足 24 個`)
  terms[y] = dayOf
}

const out = [
  '// 由 scripts/build-lunar-data.mjs 從香港天文台資料產生，請勿手改',
  '',
  '/** 農曆月份表：每月一筆 [初一的國曆日期, 月份, 是否閏月] */',
  'export const LUNAR_MONTHS: [string, number, boolean][] = [',
  ...months.map(([d, m, l]) => `  ['${d}', ${m}, ${l}],`),
  ']',
  '',
  '/** 節氣表：每年 24 個「幾號」，依小寒、大寒、立春……冬至的順序 */',
  'export const SOLAR_TERM_DAYS: Record<number, number[]> = {',
  ...years.map((y) => `  ${y}: [${terms[y].join(', ')}],`),
  '}',
  '',
]
mkdirSync(new URL('../src/data/', import.meta.url), { recursive: true })
writeFileSync(OUT, out.join('\n'))
console.log(`農曆月份 ${months.length} 筆（${months[0][0]} ～ ${months.at(-1)[0]}），節氣 ${years.length} 年`)
