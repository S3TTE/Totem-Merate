import type { CategoryData, AriaInternaLatest, AriaInternaStation } from '../../types'

interface RawStation { nome: string; co2: number; temperatura: number; umidita: number }
interface RawAriaInterna { timestamp: string; stazioni: RawStation[] }

export function transformAriaInterna(raw: unknown[]): Pick<CategoryData<AriaInternaLatest>, 'latest' | 'history'> {
  const readings = raw as RawAriaInterna[]
  if (!readings.length) return { latest: null, history: [] }
  const sorted = [...readings].sort((a, b) => b.timestamp.localeCompare(a.timestamp))
  const toEntry = (r: RawAriaInterna): AriaInternaLatest & { timestamp: string } => ({
    timestamp: r.timestamp,
    stazioni: r.stazioni.map((s): AriaInternaStation => ({
      nome: s.nome, co2_ppm: s.co2, temperatura: s.temperatura, umidita: s.umidita,
    })),
  })
  const entries = sorted.map(toEntry)
  return { latest: entries[0], history: entries }
}
