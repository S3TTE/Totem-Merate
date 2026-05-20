import type { CategoryData, MolgoraLatest } from '../../types'

interface RawMolgoraReading {
  timestamp: string
  roncaglia: number
  pianezzo: number
  calodrone: number
}

export function transformMolgora(raw: unknown[]): Pick<CategoryData<MolgoraLatest>, 'latest' | 'history'> {
  const readings = raw as RawMolgoraReading[]
  if (!readings.length) return { latest: null, history: [] }
  const sorted = [...readings].sort((a, b) => b.timestamp.localeCompare(a.timestamp))
  const toEntry = (r: RawMolgoraReading): MolgoraLatest & { timestamp: string } => ({
    timestamp: r.timestamp,
    roncaglia_cm: r.roncaglia,
    pianezzo_cm: r.pianezzo,
    calodrone_cm: r.calodrone,
  })
  const entries = sorted.map(toEntry)
  return { latest: entries[0], history: entries }
}
