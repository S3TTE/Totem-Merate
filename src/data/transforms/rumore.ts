import type { CategoryData, RumoreLatest, RumoreStation } from '../../types'

interface TelPoint { ts: number; value: number | string }
interface RawDevice { name: string; telemetry: Record<string, TelPoint[]> }
interface RawExport { devices?: RawDevice[] }

function toNum(v: number | string): number {
  return typeof v === 'number' ? v : parseFloat(String(v)) || 0
}

function toMap(device: RawDevice, key: string): Map<number, number> {
  return new Map((device.telemetry[key] ?? []).map(pt => [pt.ts, toNum(pt.value)]))
}

export function transformRumore(raw: unknown): Pick<CategoryData<RumoreLatest>, 'latest' | 'history'> {
  const ex = raw as RawExport
  const devices = ex?.devices
  if (!devices?.length) return { latest: null, history: [] }

  const deviceData = devices.map(device => ({
    nome: device.name,
    lsi:  toMap(device, 'LSI_001'),
    lsm:  toMap(device, 'LSM_001'),
    lsx:  toMap(device, 'LSX_001'),
  }))

  const allTs = new Set<number>()
  deviceData.forEach(d => d.lsi.forEach((_, ts) => allTs.add(ts)))
  const sortedTs = [...allTs].sort((a, b) => a - b)
  if (!sortedTs.length) return { latest: null, history: [] }

  const ascEntries = sortedTs.map((ts): RumoreLatest & { timestamp: string } => ({
    timestamp: new Date(ts).toISOString(),
    stazioni: deviceData.map((d): RumoreStation => ({
      nome:       d.nome,
      db_attuale: d.lsi.get(ts) ?? 0,
      db_medio:   d.lsm.get(ts) ?? 0,
      db_massimo: d.lsx.get(ts) ?? 0,
    })),
  }))

  const entries = [...ascEntries].reverse()
  return { latest: entries[0], history: entries }
}
