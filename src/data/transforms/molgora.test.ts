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
  it('sorts entries descending by timestamp', () => {
    const older = { timestamp: '2024-01-01T08:00:00Z', roncaglia: 10, pianezzo: 20, calodrone: 30 }
    const newer = { timestamp: '2024-01-01T09:00:00Z', roncaglia: 11, pianezzo: 21, calodrone: 31 }
    const result = transformMolgora([older, newer])
    expect(result.latest?.timestamp).toBe('2024-01-01T09:00:00Z')
    expect(result.history[0].timestamp).toBe('2024-01-01T09:00:00Z')
    expect(result.history[1].timestamp).toBe('2024-01-01T08:00:00Z')
  })
})
