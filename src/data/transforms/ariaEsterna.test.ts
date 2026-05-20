import { describe, it, expect } from 'vitest'
import { transformAriaEsterna } from './ariaEsterna'

const RAW = [{
  timestamp: '2026-05-20T14:00:00Z',
  stazioni: [
    { nome: 'Cassina', pm25: 3.0, pm10: 13.7, co2: 246 },
    { nome: 'Viale Verdi', pm25: 3.7, pm10: 6.4, co2: 280 },
  ],
}]

describe('transformAriaEsterna', () => {
  it('returns all stations in latest', () => {
    const result = transformAriaEsterna(RAW)
    expect(result.latest?.stazioni).toHaveLength(2)
    expect(result.latest?.stazioni[0].nome).toBe('Cassina')
    expect(result.latest?.stazioni[0].pm25).toBe(3.0)
    expect(result.history).toHaveLength(1)
  })
  it('returns null latest on empty input', () => {
    expect(transformAriaEsterna([]).latest).toBeNull()
  })
  it('sorts entries descending by timestamp', () => {
    const older = { timestamp: '2024-01-01T08:00:00Z', stazioni: [{ nome: 'Cassina', pm25: 10, pm10: 20, co2: 400 }] }
    const newer = { timestamp: '2024-01-01T09:00:00Z', stazioni: [{ nome: 'Cassina', pm25: 12, pm10: 22, co2: 410 }] }
    const result = transformAriaEsterna([older, newer])
    expect(result.latest?.timestamp).toBe('2024-01-01T09:00:00Z')
    expect(result.history[0].timestamp).toBe('2024-01-01T09:00:00Z')
    expect(result.history[1].timestamp).toBe('2024-01-01T08:00:00Z')
  })
})
