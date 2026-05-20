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
  })
  it('returns null latest on empty input', () => {
    expect(transformRumore([]).latest).toBeNull()
  })
})
