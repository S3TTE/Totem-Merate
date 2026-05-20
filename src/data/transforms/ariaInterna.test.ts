import { describe, it, expect } from 'vitest'
import { transformAriaInterna } from './ariaInterna'

const RAW = [{
  timestamp: '2026-05-20T14:00:00Z',
  stazioni: [{ nome: '2° Piano Comune', co2: 458, temperatura: 28.7, umidita: 50 }],
}]

describe('transformAriaInterna', () => {
  it('maps station fields', () => {
    const result = transformAriaInterna(RAW)
    expect(result.latest?.stazioni[0].co2_ppm).toBe(458)
    expect(result.latest?.stazioni[0].temperatura).toBe(28.7)
    expect(result.latest?.stazioni[0].umidita).toBe(50)
    expect(result.history).toHaveLength(1)
  })
  it('returns null latest on empty input', () => {
    expect(transformAriaInterna([]).latest).toBeNull()
  })
  it('sorts entries descending by timestamp', () => {
    const older = { timestamp: '2024-01-01T08:00:00Z', stazioni: [{ nome: '1° Piano', co2: 450, temperatura: 21, umidita: 50 }] }
    const newer = { timestamp: '2024-01-01T09:00:00Z', stazioni: [{ nome: '1° Piano', co2: 460, temperatura: 22, umidita: 48 }] }
    const result = transformAriaInterna([older, newer])
    expect(result.latest?.timestamp).toBe('2024-01-01T09:00:00Z')
    expect(result.history[0].timestamp).toBe('2024-01-01T09:00:00Z')
    expect(result.history[1].timestamp).toBe('2024-01-01T08:00:00Z')
  })
})
