import type { CategoryData, AriaInternaLatest, AriaInternaStation } from '../../types'

interface TelPoint { ts: number; value: number | string }
interface RawDevice { name: string; telemetry: Record<string, TelPoint[]> }
interface RawExport { devices?: RawDevice[] }

function toNum(v: number | string): number {
  return typeof v === 'number' ? v : parseFloat(String(v)) || 0
}

function toMap(device: RawDevice, key: string): Map<number, number> {
  return new Map((device.telemetry[key] ?? []).map(pt => [pt.ts, toNum(pt.value)]))
}

export function transformAriaInterna(raw: unknown): Pick<CategoryData<AriaInternaLatest>, 'latest' | 'history'> {
  const ex = raw as RawExport
  const devices = ex?.devices
  if (!devices?.length) return { latest: null, history: [] }

  const deviceData = devices.map(device => ({
    nome: device.name,
    co2:  toMap(device, 'CO2_001'),
    tmp:  toMap(device, 'TMP_001'),
    hum:  toMap(device, 'UMI_001'),
  }))

  const allTs = new Set<number>()
  deviceData.forEach(d => d.co2.forEach((_, ts) => allTs.add(ts)))
  const sortedTs = [...allTs].sort((a, b) => a - b)
  if (!sortedTs.length) return { latest: null, history: [] }

  const ascEntries = sortedTs.map((ts): AriaInternaLatest & { timestamp: string } => ({
    timestamp: new Date(ts).toISOString(),
    stazioni: deviceData.map((d): AriaInternaStation => ({
      nome:        d.nome,
      co2_ppm:     d.co2.get(ts) ?? 0,
      temperatura: d.tmp.get(ts) ?? 0,
      umidita:     d.hum.get(ts) ?? 0,
    })),
  }))

  const entries = [...ascEntries].reverse()
  return { latest: entries[0], history: entries }
}
