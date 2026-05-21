import type { CategoryData, AriaEsternaLatest, AriaEsternaStation } from '../../types'

interface TelPoint { ts: number; value: number | string }
interface RawDevice { name: string; telemetry: Record<string, TelPoint[]> }
interface RawExport { devices?: RawDevice[] }

function toNum(v: number | string): number {
  return typeof v === 'number' ? v : parseFloat(String(v)) || 0
}

export function transformAriaEsterna(raw: unknown): Pick<CategoryData<AriaEsternaLatest>, 'latest' | 'history'> {
  const ex = raw as RawExport
  const devices = ex?.devices
  if (!devices?.length) return { latest: null, history: [] }

  const deviceMaps = devices.map(device => ({
    nome: device.name,
    co2:  new Map((device.telemetry['CO2_001'] ?? []).map(pt => [pt.ts, toNum(pt.value)])),
  }))

  const allTs = new Set<number>()
  deviceMaps.forEach(d => d.co2.forEach((_, ts) => allTs.add(ts)))
  const sortedTs = [...allTs].sort((a, b) => a - b)
  if (!sortedTs.length) return { latest: null, history: [] }

  const ascEntries = sortedTs.map((ts): AriaEsternaLatest & { timestamp: string } => ({
    timestamp: new Date(ts).toISOString(),
    stazioni: deviceMaps.map((d): AriaEsternaStation => ({
      nome: d.nome,
      co2:  d.co2.get(ts) ?? 0,
    })),
  }))

  const entries = [...ascEntries].reverse()
  return { latest: entries[0], history: entries }
}
