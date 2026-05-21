import { describe, it, expect } from 'vitest'
import { transformRumore } from './rumore'

const RAW = {
  devices: [{
    name: 'MRT_S010_SLS_01',
    telemetry: {
      LSI_001: [{ ts: 1716220800000, value: 61.2 }],
      LSM_001: [{ ts: 1716220800000, value: 54.4 }],
      LSX_001: [{ ts: 1716220800000, value: 73.6 }],
    },
  }],
}

describe('transformRumore', () => {
  it('maps db_attuale, db_medio, db_massimo', () => {
    const result = transformRumore(RAW)
    expect(result.latest?.stazioni[0].db_attuale).toBe(61.2)
    expect(result.latest?.stazioni[0].db_medio).toBe(54.4)
    expect(result.latest?.stazioni[0].db_massimo).toBe(73.6)
    expect(result.history).toHaveLength(1)
  })

  it('returns null latest on empty input', () => {
    expect(transformRumore({}).latest).toBeNull()
    expect(transformRumore({ devices: [] }).latest).toBeNull()
  })

  it('returns history newest-first with latest === history[0]', () => {
    const raw2 = {
      devices: [{
        name: 'MRT_S010_SLS_01',
        telemetry: {
          LSI_001: [{ ts: 1000000, value: 45 }, { ts: 2000000, value: 48 }],
          LSM_001: [{ ts: 1000000, value: 42 }, { ts: 2000000, value: 44 }],
          LSX_001: [{ ts: 1000000, value: 55 }, { ts: 2000000, value: 58 }],
        },
      }],
    }
    const result = transformRumore(raw2)
    expect(result.latest?.stazioni[0].db_attuale).toBe(48)
    expect(result.history).toHaveLength(2)
    expect(result.history[0].stazioni[0].db_attuale).toBe(48)
    expect(result.history[1].stazioni[0].db_attuale).toBe(45)
  })
})
