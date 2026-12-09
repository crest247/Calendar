import { describe, expect, it } from 'vitest'
import { parseSystemParam } from './systemParam'

describe('parseSystemParam', () => {
  it('lunar、solar、earthly', () => {
    expect(parseSystemParam('lunar')).toBe('lunar')
    expect(parseSystemParam('solar')).toBe('solar')
    expect(parseSystemParam('earthly')).toBe('earthly')
  })

  it('省略或不認得 → lunar', () => {
    expect(parseSystemParam(null)).toBe('lunar')
    expect(parseSystemParam('')).toBe('lunar')
    expect(parseSystemParam('branch')).toBe('lunar')
  })
})
