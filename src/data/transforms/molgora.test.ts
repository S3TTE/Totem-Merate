import { describe, it, expect } from 'vitest'
import { transformMolgora } from './molgora'

const RAW = [
  { timestamp: '2026-05-20T14:00:00Z', roncaglia: 34.4, pianezzo: 13.1, calodrone: 24.3 },
  { timestamp: '2026-05-20T13:30:00Z', roncaglia: 33.0, pianezzo: 12.8, calodrone: 23.9 },
]

describe('transformMolgora', () => {
  it('returns latest reading as latest', () => {
    const result = transformMolgora(RAW)
    expect(result.latest!.roncaglia_cm).toBe(34.4)
    expect(result.latest!.pianezzo_cm).toBe(13.1)
    expect(result.latest!.calodrone_cm).toBe(24.3)
  })
  it('returns all readings as history', () => {
    const result = transformMolgora(RAW)
    expect(result.history).toHaveLength(2)
  })
  it('returns null latest and empty history on empty input', () => {
    const result = transformMolgora([])
    expect(result.latest).toBeNull()
    expect(result.history).toHaveLength(0)
  })
})
