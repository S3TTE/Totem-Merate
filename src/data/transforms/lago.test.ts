import { describe, it, expect } from 'vitest'
import { transformLago } from './lago'

const RAW = [{ timestamp: '2026-05-20T14:00:00Z', ph: 8.1, ossigeno: 89.5, livello: 5.1 }]

describe('transformLago', () => {
  it('maps ph, ossigeno, livello', () => {
    const result = transformLago(RAW)
    expect(result.latest?.ph).toBe(8.1)
    expect(result.latest?.ossigeno_pct).toBe(89.5)
    expect(result.latest?.livello_cm).toBe(5.1)
  })
  it('returns null latest on empty input', () => {
    expect(transformLago([]).latest).toBeNull()
  })
})
