import { describe, it, expect } from 'vitest'
import { transformAriaInterna } from './ariaInterna'

const RAW = {
  devices: [{
    name: 'MRT_S008_SAL_01',
    telemetry: {
      CO2_001: [{ ts: 1716220800000, value: 458 }],
      TMP_001: [{ ts: 1716220800000, value: 28.7 }],
      UMI_001: [{ ts: 1716220800000, value: 50 }],
    },
  }],
}

describe('transformAriaInterna', () => {
  it('maps co2_ppm, temperatura, umidita', () => {
    const result = transformAriaInterna(RAW)
    expect(result.latest?.stazioni[0].co2_ppm).toBe(458)
    expect(result.latest?.stazioni[0].temperatura).toBe(28.7)
    expect(result.latest?.stazioni[0].umidita).toBe(50)
    expect(result.history).toHaveLength(1)
  })

  it('returns null latest on empty input', () => {
    expect(transformAriaInterna({}).latest).toBeNull()
    expect(transformAriaInterna({ devices: [] }).latest).toBeNull()
  })

  it('returns history newest-first with latest === history[0]', () => {
    const raw2 = {
      devices: [{
        name: 'MRT_S008_SAL_01',
        telemetry: {
          CO2_001: [{ ts: 1000000, value: 400 }, { ts: 2000000, value: 500 }],
          TMP_001: [{ ts: 1000000, value: 20 },  { ts: 2000000, value: 22 }],
          UMI_001: [{ ts: 1000000, value: 50 },  { ts: 2000000, value: 48 }],
        },
      }],
    }
    const result = transformAriaInterna(raw2)
    expect(result.latest?.stazioni[0].co2_ppm).toBe(500)
    expect(result.history).toHaveLength(2)
    expect(result.history[0].stazioni[0].co2_ppm).toBe(500)
    expect(result.history[1].stazioni[0].co2_ppm).toBe(400)
  })
})
