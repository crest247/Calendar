// 網址參數 ?system=：月制（calendar-systems.md「版面與月制參數」）；省略或不認得 → lunar
// earthly（地支月）還沒做，目前也當 lunar

export type MonthSystem = 'lunar' | 'solar'

export function parseSystemParam(s: string | null): MonthSystem {
  return s === 'solar' ? 'solar' : 'lunar'
}
