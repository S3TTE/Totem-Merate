import type { CategoryData, LagoLatest } from '../../types'

interface RawLagoReading {
  timestamp: string
  ph: number
  ossigeno: number
  livello: number
}

export function transformLago(raw: unknown[]): Pick<CategoryData<LagoLatest>, 'latest' | 'history'> {
  const readings = raw as RawLagoReading[]
  if (!readings.length) return { latest: null, history: [] }
  const sorted = [...readings].sort((a, b) => b.timestamp.localeCompare(a.timestamp))
  const toEntry = (r: RawLagoReading): LagoLatest & { timestamp: string } => ({
    timestamp: r.timestamp,
    ph: r.ph,
    ossigeno_pct: r.ossigeno,
    livello_cm: r.livello,
  })
  const entries = sorted.map(toEntry)
  return { latest: entries[0], history: entries }
}
