import { describe, it, expect } from 'vitest'
import { transformRumore } from './rumore'

const RAW = [{
  timestamp: '2026-05-20T14:00:00Z',
  stazioni: [{ nome: 'Piazza Eroi', db_attuale: 61.2, db_medio: 54.4, db_massimo: 73.6 }],
}]

describe('transformRumore', () => {
  it('maps db values', () => {
    const result = transformRumore(RAW)
    expect(result.latest?.stazioni[0].db_attuale).toBe(61.2)
    expect(result.latest?.stazioni[0].db_massimo).toBe(73.6)
    expect(result.history).toHaveLength(1)
  })
  it('returns null latest on empty input', () => {
    expect(transformRumore([]).latest).toBeNull()
  })
  it('sorts entries descending by timestamp', () => {
    const older = { timestamp: '2024-01-01T08:00:00Z', stazioni: [{ nome: 'Brugarolo', db_attuale: 45, db_medio: 42, db_massimo: 55 }] }
    const newer = { timestamp: '2024-01-01T09:00:00Z', stazioni: [{ nome: 'Brugarolo', db_attuale: 48, db_medio: 44, db_massimo: 58 }] }
    const result = transformRumore([older, newer])
    expect(result.latest?.timestamp).toBe('2024-01-01T09:00:00Z')
    expect(result.history[0].timestamp).toBe('2024-01-01T09:00:00Z')
    expect(result.history[1].timestamp).toBe('2024-01-01T08:00:00Z')
  })
})
