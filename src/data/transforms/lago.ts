import type { CategoryData, LagoLatest } from '../../types'

interface TelPoint { ts: number; value: number | string }
interface RawDevice { name: string; telemetry: Record<string, TelPoint[]> }
interface RawExport { devices?: RawDevice[] }

function asc(tel: Record<string, TelPoint[]>, key: string): TelPoint[] {
  return [...(tel[key] ?? [])].sort((a, b) => a.ts - b.ts)
}

function numAt(s: TelPoint[], i: number): number {
  const p = s[Math.min(i, s.length - 1)]
  if (!p) return 0
  return typeof p.value === 'number' ? p.value : parseFloat(String(p.value)) || 0
}

// Sensor codes to be confirmed when lago file is available
export function transformLago(raw: unknown): Pick<CategoryData<LagoLatest>, 'latest' | 'history'> {
  const ex = raw as RawExport
  const devices = ex?.devices
  if (!devices?.length) return { latest: null, history: [] }

  const tel = devices[0].telemetry
  const ph  = asc(tel, 'PH_001')
  const oxy = asc(tel, 'OXY_001')
  const lev = asc(tel, 'LEV_001')

  const primary = ph.length ? ph : oxy.length ? oxy : lev
  if (!primary.length) return { latest: null, history: [] }

  const ascEntries = primary.map((pt, i): LagoLatest & { timestamp: string } => ({
    timestamp:    new Date(pt.ts).toISOString(),
    ph:           numAt(ph, i),
    ossigeno_pct: numAt(oxy, i),
    livello_cm:   numAt(lev, i),
  }))

  const entries = [...ascEntries].reverse()
  return { latest: entries[0], history: entries }
}
