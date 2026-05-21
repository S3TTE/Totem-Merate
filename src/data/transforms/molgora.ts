import type { CategoryData, MolgoraLatest } from '../../types'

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

// Devices sorted alphabetically: S001=Pianezzo, S002=Roncaglia, S003=Calodrone
export function transformMolgora(raw: unknown): Pick<CategoryData<MolgoraLatest>, 'latest' | 'history'> {
  const ex = raw as RawExport
  const devices = ex?.devices
  if (!devices?.length) return { latest: null, history: [] }

  const devs = [...devices].sort((a, b) => a.name.localeCompare(b.name))
  const pianezzo  = devs[0] ? asc(devs[0].telemetry, 'MIS_001') : []
  const roncaglia = devs[1] ? asc(devs[1].telemetry, 'MIS_001') : []
  const calodrone = devs[2] ? asc(devs[2].telemetry, 'MIS_001') : []

  const primary = pianezzo.length ? pianezzo : roncaglia.length ? roncaglia : calodrone
  if (!primary.length) return { latest: null, history: [] }

  const ascEntries = primary.map((pt, i): MolgoraLatest & { timestamp: string } => ({
    timestamp:    new Date(pt.ts).toISOString(),
    pianezzo_cm:  numAt(pianezzo, i),
    roncaglia_cm: numAt(roncaglia, i),
    calodrone_cm: numAt(calodrone, i),
  }))

  const entries = [...ascEntries].reverse()
  return { latest: entries[0], history: entries }
}
