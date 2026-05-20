import type { CategoryData, RumoreLatest, RumoreStation } from '../../types'

interface RawStation { nome: string; db_attuale: number; db_medio: number; db_massimo: number }
interface RawRumore { timestamp: string; stazioni: RawStation[] }

export function transformRumore(raw: unknown[]): Pick<CategoryData<RumoreLatest>, 'latest' | 'history'> {
  const readings = raw as RawRumore[]
  if (!readings.length) return { latest: null, history: [] }
  const sorted = [...readings].sort((a, b) => b.timestamp.localeCompare(a.timestamp))
  const toEntry = (r: RawRumore): RumoreLatest & { timestamp: string } => ({
    timestamp: r.timestamp,
    stazioni: r.stazioni.map((s): RumoreStation => ({
      nome: s.nome, db_attuale: s.db_attuale, db_medio: s.db_medio, db_massimo: s.db_massimo,
    })),
  })
  const entries = sorted.map(toEntry)
  return { latest: entries[0], history: entries }
}
