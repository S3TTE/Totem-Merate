import type { CategoryData, MeteoLatest } from '../../types'

interface RawMeteoReading {
  timestamp: string
  temperatura: number
  condizione: string
  vento_velocita: number
  vento_direzione: string
  umidita: number
  precipitazioni: number
  pressione: number
  uv: number
}

export function transformMeteo(raw: unknown[]): Pick<CategoryData<MeteoLatest>, 'latest' | 'history'> {
  const readings = raw as RawMeteoReading[]
  if (!readings.length) return { latest: null, history: [] }
  const sorted = [...readings].sort((a, b) => b.timestamp.localeCompare(a.timestamp))
  const toEntry = (r: RawMeteoReading): MeteoLatest & { timestamp: string } => ({
    timestamp: r.timestamp,
    temperatura: r.temperatura,
    condizione: r.condizione,
    vento_velocita: r.vento_velocita,
    vento_direzione: r.vento_direzione,
    umidita: r.umidita,
    precipitazioni: r.precipitazioni,
    pressione: r.pressione,
    uv: r.uv,
  })
  const entries = sorted.map(toEntry)
  return { latest: entries[0], history: entries }
}
