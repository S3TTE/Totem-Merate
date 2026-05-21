import { describe, it, expect } from 'vitest'
import { transformMolgora } from './molgora'

const RAW = {
  devices: [
    { name: 'MRT_S001_RIO_01', telemetry: { MIS_001: [{ ts: 1716220800000, value: 13.1 }] } },
    { name: 'MRT_S002_RIO_01', telemetry: { MIS_001: [{ ts: 1716220800000, value: 34.4 }] } },
    { name: 'MRT_S003_RIO_01', telemetry: { MIS_001: [{ ts: 1716220800000, value: 24.3 }] } },
  ],
}

describe('transformMolgora', () => {
  it('maps sorted devices to pianezzo/roncaglia/calodrone', () => {
    const result = transformMolgora(RAW)
    expect(result.latest!.pianezzo_cm).toBe(13.1)
    expect(result.latest!.roncaglia_cm).toBe(34.4)
    expect(result.latest!.calodrone_cm).toBe(24.3)
  })

  it('returns null latest and empty history on empty input', () => {
    expect(transformMolgora({}).latest).toBeNull()
    expect(transformMolgora({ devices: [] }).latest).toBeNull()
    expect(transformMolgora({ devices: [] }).history).toHaveLength(0)
  })

  it('returns history newest-first with latest === history[0]', () => {
    const raw2 = {
      devices: [
        { name: 'MRT_S001_RIO_01', telemetry: { MIS_001: [{ ts: 1000000, value: 10 }, { ts: 2000000, value: 20 }] } },
        { name: 'MRT_S002_RIO_01', telemetry: { MIS_001: [{ ts: 1000000, value: 30 }, { ts: 2000000, value: 40 }] } },
        { name: 'MRT_S003_RIO_01', telemetry: { MIS_001: [{ ts: 1000000, value: 50 }, { ts: 2000000, value: 60 }] } },
      ],
    }
    const result = transformMolgora(raw2)
    expect(result.latest?.pianezzo_cm).toBe(20)
    expect(result.history).toHaveLength(2)
    expect(result.history[0].pianezzo_cm).toBe(20)
    expect(result.history[1].pianezzo_cm).toBe(10)
  })
})
