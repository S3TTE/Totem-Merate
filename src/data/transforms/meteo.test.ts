import { describe, it, expect } from 'vitest'
import { transformMeteo } from './meteo'

const RAW = [
  {
    timestamp: '2026-05-20T14:00:00Z',
    temperatura: 18.0, condizione: 'Poche nuvole',
    vento_velocita: 1.5, vento_direzione: 'NE',
    umidita: 56, precipitazioni: 0, pressione: 1012, uv: 3.2,
  },
]

describe('transformMeteo', () => {
  it('maps latest reading correctly', () => {
    const result = transformMeteo(RAW)
    expect(result.latest?.temperatura).toBe(18.0)
    expect(result.latest?.condizione).toBe('Poche nuvole')
    expect(result.latest?.umidita).toBe(56)
  })
  it('returns null latest on empty input', () => {
    expect(transformMeteo([]).latest).toBeNull()
  })
  it('sorts entries descending by timestamp', () => {
    const older = { timestamp: '2024-01-01T08:00:00Z', temperatura: 10, condizione: 'nuvoloso', vento_velocita: 5, vento_direzione: 'N', umidita: 60, precipitazioni: 0, pressione: 1012, uv: 1 }
    const newer = { timestamp: '2024-01-01T09:00:00Z', temperatura: 12, condizione: 'soleggiato', vento_velocita: 3, vento_direzione: 'SW', umidita: 55, precipitazioni: 0, pressione: 1013, uv: 3 }
    const result = transformMeteo([older, newer])
    expect(result.latest?.timestamp).toBe('2024-01-01T09:00:00Z')
    expect(result.history[0].timestamp).toBe('2024-01-01T09:00:00Z')
    expect(result.history[1].timestamp).toBe('2024-01-01T08:00:00Z')
  })
})
