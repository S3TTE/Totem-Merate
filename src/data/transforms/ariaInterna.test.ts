import { describe, it, expect } from 'vitest'
import { transformAriaInterna } from './ariaInterna'

const RAW = [{
  timestamp: '2026-05-20T14:00:00Z',
  stazioni: [{ nome: '2° Piano Comune', co2: 458, temperatura: 28.7, umidita: 36.5 }],
}]

describe('transformAriaInterna', () => {
  it('maps station fields', () => {
    const result = transformAriaInterna(RAW)
    expect(result.latest?.stazioni[0].co2_ppm).toBe(458)
    expect(result.latest?.stazioni[0].temperatura).toBe(28.7)
  })
  it('returns null latest on empty input', () => {
    expect(transformAriaInterna([]).latest).toBeNull()
  })
})
