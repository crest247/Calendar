// 網址參數 ?system=：月制（calendar-systems.md「版面與月制參數」）；省略或不認得 → lunar

export type MonthSystem = 'lunar' | 'solar' | 'earthly'

export function parseSystemParam(s: string | null): MonthSystem {
  return s === 'solar' || s === 'earthly' ? s : 'lunar'
}
