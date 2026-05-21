import { describe, it, expect } from 'vitest'
import { transformMeteo } from './meteo'

const RAW = {
  devices: [{
    name: 'MRT_S001_MET_01',
    telemetry: {
      TMP_001: [{ ts: 1716220800000, value: 18.0 }],
      WIN_001: [{ ts: 1716220800000, value: 1.5 }],
      WIN_002: [{ ts: 1716220800000, value: 45 }],
      WEA_002: [{ ts: 1716220800000, value: 'Clear' }],
      UMI_001: [{ ts: 1716220800000, value: 56 }],
      RAI_001: [{ ts: 1716220800000, value: 0 }],
      PRE_001: [{ ts: 1716220800000, value: 1012 }],
    },
  }],
}

describe('transformMeteo', () => {
  it('maps latest reading correctly', () => {
    const result = transformMeteo(RAW)
    expect(result.latest?.temperatura).toBe(18.0)
    expect(result.latest?.condizione).toBe('Clear')
    expect(result.latest?.umidita).toBe(56)
  })

  it('converts wind degrees to compass direction', () => {
    expect(transformMeteo(RAW).latest?.vento_direzione).toBe('NE')
  })

  it('returns null latest on empty input', () => {
    expect(transformMeteo({}).latest).toBeNull()
    expect(transformMeteo({ devices: [] }).latest).toBeNull()
  })

  it('returns history newest-first with latest === history[0]', () => {
    const raw2 = {
      devices: [{
        name: 'MRT_S001_MET_01',
        telemetry: {
          TMP_001: [{ ts: 1000000, value: 10 }, { ts: 2000000, value: 20 }],
          WIN_001: [{ ts: 1000000, value: 1 }, { ts: 2000000, value: 2 }],
          WIN_002: [{ ts: 1000000, value: 0 }, { ts: 2000000, value: 0 }],
          WEA_002: [{ ts: 1000000, value: '' }, { ts: 2000000, value: '' }],
          UMI_001: [{ ts: 1000000, value: 0 }, { ts: 2000000, value: 0 }],
          RAI_001: [{ ts: 1000000, value: 0 }, { ts: 2000000, value: 0 }],
          PRE_001: [{ ts: 1000000, value: 0 }, { ts: 2000000, value: 0 }],
        },
      }],
    }
    const result = transformMeteo(raw2)
    expect(result.latest?.temperatura).toBe(20)
    expect(result.history).toHaveLength(2)
    expect(result.history[0].temperatura).toBe(20)
    expect(result.history[1].temperatura).toBe(10)
  })
})
