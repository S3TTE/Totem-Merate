import type { CategoryData, MeteoLatest } from '../../types'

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

function strAt(s: TelPoint[], i: number): string {
  const p = s[Math.min(i, s.length - 1)]
  return p ? String(p.value) : ''
}

function degreesToCompass(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'] as const
  const n = ((deg % 360) + 360) % 360
  return dirs[Math.round(n / 45) % 8]
}

export function transformMeteo(raw: unknown): Pick<CategoryData<MeteoLatest>, 'latest' | 'history'> {
  const ex = raw as RawExport
  const devices = ex?.devices
  if (!devices?.length) return { latest: null, history: [] }

  const tel = devices[0].telemetry
  const tmp  = asc(tel, 'TMP_001')
  if (!tmp.length) return { latest: null, history: [] }

  const wSpd = asc(tel, 'WIN_001')
  const wDir = asc(tel, 'WIN_002')
  const wea  = asc(tel, 'WEA_002')
  const rain = asc(tel, 'RAI_001')
  const hum  = asc(tel, 'UMI_001')
  const pres = asc(tel, 'PRE_001')

  const ascEntries = tmp.map((pt, i): MeteoLatest & { timestamp: string } => ({
    timestamp:       new Date(pt.ts).toISOString(),
    temperatura:     numAt(tmp, i),
    vento_velocita:  numAt(wSpd, i),
    vento_direzione: degreesToCompass(numAt(wDir, i)),
    condizione:      strAt(wea, i),
    precipitazioni:  numAt(rain, i),
    umidita:         numAt(hum, i),
    pressione:       numAt(pres, i),
    uv:              0,
  }))

  const entries = [...ascEntries].reverse()
  return { latest: entries[0], history: entries }
}
