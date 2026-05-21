import { describe, it, expect } from 'vitest'
import { transformLago } from './lago'

const RAW = {
  devices: [{
    name: 'MRT_LAGO_01',
    telemetry: {
      PH_001:  [{ ts: 1716220800000, value: 8.1 }],
      OXY_001: [{ ts: 1716220800000, value: 89.5 }],
      LEV_001: [{ ts: 1716220800000, value: 5.1 }],
    },
  }],
}

describe('transformLago', () => {
  it('maps ph, ossigeno_pct, livello_cm', () => {
    const result = transformLago(RAW)
    expect(result.latest?.ph).toBe(8.1)
    expect(result.latest?.ossigeno_pct).toBe(89.5)
    expect(result.latest?.livello_cm).toBe(5.1)
  })

  it('returns null latest on empty input', () => {
    expect(transformLago({}).latest).toBeNull()
    expect(transformLago({ devices: [] }).latest).toBeNull()
  })

  it('returns history newest-first with latest === history[0]', () => {
    const raw2 = {
      devices: [{
        name: 'MRT_LAGO_01',
        telemetry: {
          PH_001:  [{ ts: 1000000, value: 7.0 }, { ts: 2000000, value: 7.5 }],
          OXY_001: [{ ts: 1000000, value: 80 },  { ts: 2000000, value: 85 }],
          LEV_001: [{ ts: 1000000, value: 5 },   { ts: 2000000, value: 6 }],
        },
      }],
    }
    const result = transformLago(raw2)
    expect(result.latest?.ph).toBe(7.5)
    expect(result.history).toHaveLength(2)
    expect(result.history[0].ph).toBe(7.5)
    expect(result.history[1].ph).toBe(7.0)
  })
})
