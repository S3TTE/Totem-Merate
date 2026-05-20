import type { CategoryData, AriaEsternaLatest, AriaEsternaStation } from '../../types'

interface RawStation { nome: string; pm25: number; pm10: number; co2: number }
interface RawAriaEsterna { timestamp: string; stazioni: RawStation[] }

export function transformAriaEsterna(raw: unknown[]): Pick<CategoryData<AriaEsternaLatest>, 'latest' | 'history'> {
  const readings = raw as RawAriaEsterna[]
  if (!readings.length) return { latest: null, history: [] }
  const sorted = [...readings].sort((a, b) => b.timestamp.localeCompare(a.timestamp))
  const toEntry = (r: RawAriaEsterna): AriaEsternaLatest & { timestamp: string } => ({
    timestamp: r.timestamp,
    stazioni: r.stazioni.map((s): AriaEsternaStation => ({
      nome: s.nome, pm25: s.pm25, pm10: s.pm10, co2: s.co2,
    })),
  })
  const entries = sorted.map(toEntry)
  return { latest: entries[0], history: entries }
}
