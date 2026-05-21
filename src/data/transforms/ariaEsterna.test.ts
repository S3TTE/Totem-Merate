import { describe, it, expect } from 'vitest'
import { transformAriaEsterna } from './ariaEsterna'

const RAW = {
  devices: [
    { name: 'MRT_S016_SAN_01', telemetry: { CO2_001: [{ ts: 1716220800000, value: 246 }] } },
    { name: 'MRT_S017_SAN_01', telemetry: { CO2_001: [{ ts: 1716220800000, value: 280 }] } },
  ],
}

describe('transformAriaEsterna', () => {
  it('populates stations dynamically from devices', () => {
    const result = transformAriaEsterna(RAW)
    expect(result.latest?.stazioni).toHaveLength(2)
    expect(result.latest?.stazioni[0].co2).toBe(246)
    expect(result.history).toHaveLength(1)
  })

  it('returns null latest on empty input', () => {
    expect(transformAriaEsterna({}).latest).toBeNull()
    expect(transformAriaEsterna({ devices: [] }).latest).toBeNull()
  })

  it('returns history newest-first with latest === history[0]', () => {
    const raw2 = {
      devices: [{
        name: 'MRT_S016_SAN_01',
        telemetry: { CO2_001: [{ ts: 1000000, value: 400 }, { ts: 2000000, value: 450 }] },
      }],
    }
    const result = transformAriaEsterna(raw2)
    expect(result.latest?.stazioni[0].co2).toBe(450)
    expect(result.history).toHaveLength(2)
    expect(result.history[0].stazioni[0].co2).toBe(450)
    expect(result.history[1].stazioni[0].co2).toBe(400)
  })
})
