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
})
