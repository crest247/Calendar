import { describe, expect, it } from 'vitest'
import { parseTypeParam } from './typeParam'

describe('parseTypeParam', () => {
  it('square 和 hexagon', () => {
    expect(parseTypeParam('square')).toBe('square')
    expect(parseTypeParam('hexagon')).toBe('hexagon')
  })

  it('省略或不認得 → hexagon', () => {
    expect(parseTypeParam(null)).toBe('hexagon')
    expect(parseTypeParam('')).toBe('hexagon')
    expect(parseTypeParam('circle')).toBe('hexagon')
  })
})
