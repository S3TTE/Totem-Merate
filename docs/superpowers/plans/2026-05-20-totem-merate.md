# Totem Merate — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** React app per totem touchscreen portrait che mostra 6 categorie di dati ambientali in una griglia 2×3, con pagine di dettaglio con grafici storici 24h, dati da file JSON su Google Drive pubblico.

**Architecture:** `DashboardPage` (griglia) e 6 `DetailPage` collegate da React Router. Un `DataStoreContext` centralizza il fetch e polling ogni 30 min. Ogni categoria ha un transform puro che normalizza il JSON grezzo al modello interno — unico punto da modificare quando arriva il JSON reale.

**Tech Stack:** React 18, Vite 5, TypeScript 5, React Router v6 (HashRouter), Framer Motion 11, Recharts 2, CSS Modules, Vitest + React Testing Library.

---

## File Map

```
src/
├── types/index.ts                    — tipi condivisi per tutte le categorie
├── config/
│   ├── features.ts                   — NAVIGATION_ENABLED, REFRESH_INTERVAL_MS
│   └── dataSources.ts                — Google Drive file IDs per categoria
├── data/
│   ├── fetcher.ts                    — fetch generico con retry e localStorage fallback
│   ├── transforms/
│   │   ├── meteo.ts
│   │   ├── molgora.ts
│   │   ├── lago.ts
│   │   ├── ariaEsterna.ts
│   │   ├── ariaInterna.ts
│   │   └── rumore.ts
│   └── useDataStore.ts               — context + hook: polling, stato, esposizione dati
├── styles/
│   ├── global.css                    — reset, font-face, variabili CSS
│   └── theme.css                     — colori per categoria, --ok/--warn/--danger
├── components/
│   ├── layout/
│   │   ├── Header.tsx + .module.css  — logo, live pill, ora
│   │   └── Footer.tsx + .module.css  — sensori attivi, data
│   ├── ui/
│   │   ├── LivePill.tsx              — dot animato + "LIVE"
│   │   ├── SkeletonBlock.tsx         — skeleton per blocco in loading
│   │   └── SensorBar.tsx             — barra proporzionale animata (usata da Molgora)
│   └── blocks/
│       ├── BlockShell.tsx + .module.css — wrapper comune con striscia colore + glow
│       ├── MeteoBlock.tsx
│       ├── MolgoraBlock.tsx
│       ├── LagoBlock.tsx
│       ├── AriaEsternaBlock.tsx
│       ├── AriaInternaBlock.tsx
│       └── RumoreBlock.tsx
├── pages/
│   ├── DashboardPage.tsx + .module.css — griglia 2×3 staggered
│   └── detail/
│       ├── DetailLayout.tsx + .module.css — back button, header, footer comune
│       ├── MeteoDetail.tsx
│       ├── MolgoraDetail.tsx
│       ├── LagoDetail.tsx
│       ├── AriaEsternaDetail.tsx
│       ├── AriaInternaDetail.tsx
│       └── RumoreDetail.tsx
├── App.tsx                           — router + DataStoreProvider
└── main.tsx
```

---

## Task 1: Scaffold progetto

**Files:**
- Create: progetto root con Vite

- [ ] **Crea il progetto Vite + React + TypeScript**

```bash
cd "C:/Users/danig/Desktop/DEV/Totem-Merate"
npm create vite@latest . -- --template react-ts
```
Rispondi "y" se chiede di sovrascrivere.

- [ ] **Installa dipendenze**

```bash
npm install
npm install react-router-dom@^6 framer-motion@^11 recharts@^2
npm install -D vitest @vitest/coverage-v8 @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
```

- [ ] **Configura Vitest in `vite.config.ts`**

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test-setup.ts',
  },
})
```

- [ ] **Crea `src/test-setup.ts`**

```ts
import '@testing-library/jest-dom'
```

- [ ] **Aggiungi script in `package.json`**

```json
"scripts": {
  "dev": "vite",
  "build": "tsc && vite build",
  "test": "vitest",
  "test:run": "vitest run"
}
```

- [ ] **Pulisci il boilerplate Vite**

Elimina `src/App.css`, `src/assets/react.svg`, `public/vite.svg`.
Svuota `src/App.tsx` (lascia solo `export default function App() { return <div /> }`).
Svuota `src/index.css`.

- [ ] **Verifica**

```bash
npm run dev
```
Apri `http://localhost:5173` — deve caricare senza errori.

- [ ] **Commit**

```bash
git init
git add .
git commit -m "feat: scaffold Vite + React + TS project"
```

---

## Task 2: Tipi condivisi e configurazione

**Files:**
- Create: `src/types/index.ts`
- Create: `src/config/features.ts`
- Create: `src/config/dataSources.ts`

- [ ] **Crea `src/types/index.ts`**

```ts
export interface Reading {
  timestamp: string // ISO 8601
  [key: string]: string | number
}

export interface CategoryData<T> {
  status: 'loading' | 'ok' | 'error' | 'stale'
  lastUpdated: Date | null
  latest: T | null
  history: Array<T & { timestamp: string }> // timestamp necessario per i grafici 24h
}

export interface MeteoLatest {
  temperatura: number
  condizione: string
  vento_velocita: number
  vento_direzione: string
  umidita: number
  precipitazioni: number
  pressione: number
  uv: number
}

export interface MolgoraLatest {
  roncaglia_cm: number
  pianezzo_cm: number
  calodrone_cm: number
}

export interface LagoLatest {
  ph: number
  ossigeno_pct: number
  livello_cm: number
}

export interface AriaEsternaStation {
  nome: string
  pm25: number
  pm10: number
  co2: number
}

export interface AriaEsternaLatest {
  stazioni: AriaEsternaStation[]
}

export interface AriaInternaStation {
  nome: string
  co2_ppm: number
  temperatura: number
  umidita: number
}

export interface AriaInternaLatest {
  stazioni: AriaInternaStation[]
}

export interface RumoreStation {
  nome: string
  db_attuale: number
  db_medio: number
  db_massimo: number
}

export interface RumoreLatest {
  stazioni: RumoreStation[]
}

export type AllData = {
  meteo: CategoryData<MeteoLatest>
  molgora: CategoryData<MolgoraLatest>
  lago: CategoryData<LagoLatest>
  ariaEsterna: CategoryData<AriaEsternaLatest>
  ariaInterna: CategoryData<AriaInternaLatest>
  rumore: CategoryData<RumoreLatest>
}
```

- [ ] **Crea `src/config/features.ts`**

```ts
export const NAVIGATION_ENABLED = false // cambia a true per abilitare tap sui blocchi
export const REFRESH_INTERVAL_MS = 30 * 60 * 1000 // 30 minuti
export const STALE_THRESHOLD_MS = 2 * 60 * 60 * 1000 // 2 ore → badge "dato non aggiornato"
```

- [ ] **Crea `src/config/dataSources.ts`**

```ts
// Inserisci gli ID file Google Drive per ogni categoria
// URL di download: https://drive.google.com/uc?export=download&id=<FILE_ID>
export const DATA_SOURCES = {
  meteo:       { driveFileId: 'INSERIRE_ID_METEO' },
  molgora:     { driveFileId: 'INSERIRE_ID_MOLGORA' },
  lago:        { driveFileId: 'INSERIRE_ID_LAGO' },
  ariaEsterna: { driveFileId: 'INSERIRE_ID_ARIA_ESTERNA' },
  ariaInterna: { driveFileId: 'INSERIRE_ID_ARIA_INTERNA' },
  rumore:      { driveFileId: 'INSERIRE_ID_RUMORE' },
} as const

export type CategoryKey = keyof typeof DATA_SOURCES

export function driveUrl(fileId: string): string {
  return `https://drive.google.com/uc?export=download&id=${fileId}`
}
```

- [ ] **Commit**

```bash
git add src/types src/config
git commit -m "feat: add shared types and config"
```

---

## Task 3: Data fetcher con retry e fallback localStorage

**Files:**
- Create: `src/data/fetcher.ts`
- Test: `src/data/fetcher.test.ts`

- [ ] **Scrivi il test**

```ts
// src/data/fetcher.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { fetchWithFallback } from './fetcher'

beforeEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})

describe('fetchWithFallback', () => {
  it('returns parsed JSON on success', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [{ timestamp: '2026-05-20T12:00:00Z', value: 42 }],
    } as Response)

    const result = await fetchWithFallback('cat', 'http://example.com/file')
    expect(result).toEqual([{ timestamp: '2026-05-20T12:00:00Z', value: 42 }])
  })

  it('returns localStorage fallback on fetch failure', async () => {
    const cached = [{ timestamp: '2026-05-20T10:00:00Z', value: 10 }]
    localStorage.setItem('totem_cache_cat', JSON.stringify(cached))
    global.fetch = vi.fn().mockRejectedValue(new Error('Network error'))

    const result = await fetchWithFallback('cat', 'http://example.com/file')
    expect(result).toEqual(cached)
  })

  it('throws when fetch fails and no cache exists', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('Network error'))
    await expect(fetchWithFallback('cat', 'http://example.com/file')).rejects.toThrow()
  })

  it('saves successful fetch to localStorage', async () => {
    const data = [{ timestamp: '2026-05-20T12:00:00Z', v: 1 }]
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => data,
    } as Response)

    await fetchWithFallback('cat', 'http://example.com/file')
    const stored = JSON.parse(localStorage.getItem('totem_cache_cat') ?? '[]')
    expect(stored).toEqual(data)
  })
})
```

- [ ] **Esegui il test — deve fallire**

```bash
npm run test -- fetcher
```

- [ ] **Implementa `src/data/fetcher.ts`**

```ts
const CACHE_PREFIX = 'totem_cache_'

export async function fetchWithFallback(
  categoryKey: string,
  url: string,
): Promise<unknown[]> {
  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data: unknown[] = await res.json()
    localStorage.setItem(`${CACHE_PREFIX}${categoryKey}`, JSON.stringify(data))
    return data
  } catch {
    const cached = localStorage.getItem(`${CACHE_PREFIX}${categoryKey}`)
    if (cached) return JSON.parse(cached) as unknown[]
    throw new Error(`Fetch failed for ${categoryKey} and no cache available`)
  }
}
```

- [ ] **Esegui il test — deve passare**

```bash
npm run test -- fetcher
```

Expected: 4 tests PASS

- [ ] **Commit**

```bash
git add src/data/fetcher.ts src/data/fetcher.test.ts
git commit -m "feat: add data fetcher with localStorage fallback"
```

---

## Task 4: Transforms per ogni categoria

**Files:**
- Create: `src/data/transforms/meteo.ts` + `.test.ts`
- Create: `src/data/transforms/molgora.ts` + `.test.ts`
- Create: `src/data/transforms/lago.ts` + `.test.ts`
- Create: `src/data/transforms/ariaEsterna.ts` + `.test.ts`
- Create: `src/data/transforms/ariaInterna.ts` + `.test.ts`
- Create: `src/data/transforms/rumore.ts` + `.test.ts`

> **NOTA:** I nomi dei campi nei test sono ipotizzati sulla base della struttura più comune. Quando arriva il JSON reale, adatta solo il transform — i tipi e il resto dell'app non cambiano.

- [ ] **Scrivi i test per tutti i transform**

```ts
// src/data/transforms/molgora.test.ts
import { describe, it, expect } from 'vitest'
import { transformMolgora } from './molgora'

const RAW = [
  { timestamp: '2026-05-20T14:00:00Z', roncaglia: 34.4, pianezzo: 13.1, calodrone: 24.3 },
  { timestamp: '2026-05-20T13:30:00Z', roncaglia: 33.0, pianezzo: 12.8, calodrone: 23.9 },
]

describe('transformMolgora', () => {
  it('returns latest reading as latest', () => {
    const result = transformMolgora(RAW)
    expect(result.latest.roncaglia_cm).toBe(34.4)
    expect(result.latest.pianezzo_cm).toBe(13.1)
    expect(result.latest.calodrone_cm).toBe(24.3)
  })

  it('returns all readings as history', () => {
    const result = transformMolgora(RAW)
    expect(result.history).toHaveLength(2)
  })

  it('returns empty latest and history on empty input', () => {
    const result = transformMolgora([])
    expect(result.latest).toBeNull()
    expect(result.history).toHaveLength(0)
  })
})
```

```ts
// src/data/transforms/meteo.test.ts
import { describe, it, expect } from 'vitest'
import { transformMeteo } from './meteo'

const RAW = [
  {
    timestamp: '2026-05-20T14:00:00Z',
    temperatura: 18.0,
    condizione: 'Poche nuvole',
    vento_velocita: 1.5,
    vento_direzione: 'NE',
    umidita: 56,
    precipitazioni: 0,
    pressione: 1012,
    uv: 3.2,
  },
]

describe('transformMeteo', () => {
  it('maps latest reading correctly', () => {
    const result = transformMeteo(RAW)
    expect(result.latest?.temperatura).toBe(18.0)
    expect(result.latest?.condizione).toBe('Poche nuvole')
    expect(result.latest?.umidita).toBe(56)
  })
})
```

```ts
// src/data/transforms/lago.test.ts
import { describe, it, expect } from 'vitest'
import { transformLago } from './lago'

const RAW = [
  { timestamp: '2026-05-20T14:00:00Z', ph: 8.1, ossigeno: 89.5, livello: 5.1 },
]

describe('transformLago', () => {
  it('maps ph, ossigeno, livello', () => {
    const result = transformLago(RAW)
    expect(result.latest?.ph).toBe(8.1)
    expect(result.latest?.ossigeno_pct).toBe(89.5)
    expect(result.latest?.livello_cm).toBe(5.1)
  })
})
```

```ts
// src/data/transforms/ariaEsterna.test.ts
import { describe, it, expect } from 'vitest'
import { transformAriaEsterna } from './ariaEsterna'

const RAW = [
  {
    timestamp: '2026-05-20T14:00:00Z',
    stazioni: [
      { nome: 'Cassina', pm25: 3.0, pm10: 13.7, co2: 246 },
      { nome: 'Viale Verdi', pm25: 3.7, pm10: 6.4, co2: 280 },
    ],
  },
]

describe('transformAriaEsterna', () => {
  it('returns all stations in latest', () => {
    const result = transformAriaEsterna(RAW)
    expect(result.latest?.stazioni).toHaveLength(2)
    expect(result.latest?.stazioni[0].nome).toBe('Cassina')
    expect(result.latest?.stazioni[0].pm25).toBe(3.0)
  })
})
```

```ts
// src/data/transforms/ariaInterna.test.ts
import { describe, it, expect } from 'vitest'
import { transformAriaInterna } from './ariaInterna'

const RAW = [
  {
    timestamp: '2026-05-20T14:00:00Z',
    stazioni: [
      { nome: '2° Piano Comune', co2: 458, temperatura: 28.7, umidita: 36.5 },
    ],
  },
]

describe('transformAriaInterna', () => {
  it('maps station fields', () => {
    const result = transformAriaInterna(RAW)
    expect(result.latest?.stazioni[0].co2_ppm).toBe(458)
    expect(result.latest?.stazioni[0].temperatura).toBe(28.7)
  })
})
```

```ts
// src/data/transforms/rumore.test.ts
import { describe, it, expect } from 'vitest'
import { transformRumore } from './rumore'

const RAW = [
  {
    timestamp: '2026-05-20T14:00:00Z',
    stazioni: [
      { nome: 'Piazza Eroi', db_attuale: 61.2, db_medio: 54.4, db_massimo: 73.6 },
    ],
  },
]

describe('transformRumore', () => {
  it('maps db values', () => {
    const result = transformRumore(RAW)
    expect(result.latest?.stazioni[0].db_attuale).toBe(61.2)
    expect(result.latest?.stazioni[0].db_massimo).toBe(73.6)
  })
})
```

- [ ] **Esegui i test — devono fallire**

```bash
npm run test -- transforms
```

- [ ] **Implementa tutti i transform**

```ts
// src/data/transforms/molgora.ts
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
```

```ts
// src/data/transforms/meteo.ts
import type { CategoryData, MeteoLatest } from '../../types'

interface RawMeteoReading {
  timestamp: string
  temperatura: number
  condizione: string
  vento_velocita: number
  vento_direzione: string
  umidita: number
  precipitazioni: number
  pressione: number
  uv: number
}

export function transformMeteo(raw: unknown[]): Pick<CategoryData<MeteoLatest>, 'latest' | 'history'> {
  const readings = raw as RawMeteoReading[]
  if (!readings.length) return { latest: null, history: [] }
  const sorted = [...readings].sort((a, b) => b.timestamp.localeCompare(a.timestamp))
  const toLatest = (r: RawMeteoReading): MeteoLatest => ({
    temperatura: r.temperatura,
    condizione: r.condizione,
    vento_velocita: r.vento_velocita,
    vento_direzione: r.vento_direzione,
    umidita: r.umidita,
    precipitazioni: r.precipitazioni,
    pressione: r.pressione,
    uv: r.uv,
  })
  return { latest: toLatest(sorted[0]), history: sorted.map(toLatest) }
}
```

```ts
// src/data/transforms/lago.ts
import type { CategoryData, LagoLatest } from '../../types'

interface RawLagoReading {
  timestamp: string
  ph: number
  ossigeno: number
  livello: number
}

export function transformLago(raw: unknown[]): Pick<CategoryData<LagoLatest>, 'latest' | 'history'> {
  const readings = raw as RawLagoReading[]
  if (!readings.length) return { latest: null, history: [] }
  const sorted = [...readings].sort((a, b) => b.timestamp.localeCompare(a.timestamp))
  const toLatest = (r: RawLagoReading): LagoLatest => ({
    ph: r.ph,
    ossigeno_pct: r.ossigeno,
    livello_cm: r.livello,
  })
  return { latest: toLatest(sorted[0]), history: sorted.map(toLatest) }
}
```

```ts
// src/data/transforms/ariaEsterna.ts
import type { CategoryData, AriaEsternaLatest, AriaEsternaStation } from '../../types'

interface RawStation { nome: string; pm25: number; pm10: number; co2: number }
interface RawAriaEsterna { timestamp: string; stazioni: RawStation[] }

export function transformAriaEsterna(raw: unknown[]): Pick<CategoryData<AriaEsternaLatest>, 'latest' | 'history'> {
  const readings = raw as RawAriaEsterna[]
  if (!readings.length) return { latest: null, history: [] }
  const sorted = [...readings].sort((a, b) => b.timestamp.localeCompare(a.timestamp))
  const toLatest = (r: RawAriaEsterna): AriaEsternaLatest => ({
    stazioni: r.stazioni.map((s): AriaEsternaStation => ({
      nome: s.nome, pm25: s.pm25, pm10: s.pm10, co2: s.co2,
    })),
  })
  return { latest: toLatest(sorted[0]), history: sorted.map(toLatest) }
}
```

```ts
// src/data/transforms/ariaInterna.ts
import type { CategoryData, AriaInternaLatest, AriaInternaStation } from '../../types'

interface RawStation { nome: string; co2: number; temperatura: number; umidita: number }
interface RawAriaInterna { timestamp: string; stazioni: RawStation[] }

export function transformAriaInterna(raw: unknown[]): Pick<CategoryData<AriaInternaLatest>, 'latest' | 'history'> {
  const readings = raw as RawAriaInterna[]
  if (!readings.length) return { latest: null, history: [] }
  const sorted = [...readings].sort((a, b) => b.timestamp.localeCompare(a.timestamp))
  const toLatest = (r: RawAriaInterna): AriaInternaLatest => ({
    stazioni: r.stazioni.map((s): AriaInternaStation => ({
      nome: s.nome, co2_ppm: s.co2, temperatura: s.temperatura, umidita: s.umidita,
    })),
  })
  return { latest: toLatest(sorted[0]), history: sorted.map(toLatest) }
}
```

```ts
// src/data/transforms/rumore.ts
import type { CategoryData, RumoreLatest, RumoreStation } from '../../types'

interface RawStation { nome: string; db_attuale: number; db_medio: number; db_massimo: number }
interface RawRumore { timestamp: string; stazioni: RawStation[] }

export function transformRumore(raw: unknown[]): Pick<CategoryData<RumoreLatest>, 'latest' | 'history'> {
  const readings = raw as RawRumore[]
  if (!readings.length) return { latest: null, history: [] }
  const sorted = [...readings].sort((a, b) => b.timestamp.localeCompare(a.timestamp))
  const toLatest = (r: RawRumore): RumoreLatest => ({
    stazioni: r.stazioni.map((s): RumoreStation => ({
      nome: s.nome, db_attuale: s.db_attuale, db_medio: s.db_medio, db_massimo: s.db_massimo,
    })),
  })
  return { latest: toLatest(sorted[0]), history: sorted.map(toLatest) }
}
```

- [ ] **Esegui i test — devono passare**

```bash
npm run test -- transforms
```

Expected: tutti i test PASS.

- [ ] **Commit**

```bash
git add src/data/transforms
git commit -m "feat: add data transforms for all 6 categories"
```

---

## Task 5: DataStore context e polling hook

**Files:**
- Create: `src/data/useDataStore.ts`
- Test: `src/data/useDataStore.test.ts`

- [ ] **Scrivi il test**

```ts
// src/data/useDataStore.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { DataStoreProvider, useDataStore } from './useDataStore'

vi.mock('./fetcher', () => ({
  fetchWithFallback: vi.fn().mockResolvedValue([]),
}))

describe('useDataStore', () => {
  beforeEach(() => localStorage.clear())

  it('initializes all categories as loading', () => {
    const { result } = renderHook(() => useDataStore(), {
      wrapper: DataStoreProvider,
    })
    expect(result.current.meteo.status).toBe('loading')
    expect(result.current.molgora.status).toBe('loading')
  })

  it('moves to ok after fetch resolves', async () => {
    const { result } = renderHook(() => useDataStore(), {
      wrapper: DataStoreProvider,
    })
    await waitFor(() => {
      expect(result.current.meteo.status).not.toBe('loading')
    })
  })
})
```

- [ ] **Esegui il test — deve fallire**

```bash
npm run test -- useDataStore
```

- [ ] **Implementa `src/data/useDataStore.ts`**

```ts
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { AllData, CategoryData } from '../types'
import { DATA_SOURCES, driveUrl } from '../config/dataSources'
import { REFRESH_INTERVAL_MS, STALE_THRESHOLD_MS } from '../config/features'
import { fetchWithFallback } from './fetcher'
import { transformMeteo } from './transforms/meteo'
import { transformMolgora } from './transforms/molgora'
import { transformLago } from './transforms/lago'
import { transformAriaEsterna } from './transforms/ariaEsterna'
import { transformAriaInterna } from './transforms/ariaInterna'
import { transformRumore } from './transforms/rumore'

function loadingCategory<T>(): CategoryData<T> {
  return { status: 'loading', lastUpdated: null, latest: null, history: [] }
}

const initialData: AllData = {
  meteo:       loadingCategory(),
  molgora:     loadingCategory(),
  lago:        loadingCategory(),
  ariaEsterna: loadingCategory(),
  ariaInterna: loadingCategory(),
  rumore:      loadingCategory(),
}

const DataStoreContext = createContext<AllData>(initialData)

export function DataStoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AllData>(initialData)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const fetchAll = useCallback(async () => {
    const results = await Promise.allSettled([
      fetchWithFallback('meteo',       driveUrl(DATA_SOURCES.meteo.driveFileId)),
      fetchWithFallback('molgora',     driveUrl(DATA_SOURCES.molgora.driveFileId)),
      fetchWithFallback('lago',        driveUrl(DATA_SOURCES.lago.driveFileId)),
      fetchWithFallback('ariaEsterna', driveUrl(DATA_SOURCES.ariaEsterna.driveFileId)),
      fetchWithFallback('ariaInterna', driveUrl(DATA_SOURCES.ariaInterna.driveFileId)),
      fetchWithFallback('rumore',      driveUrl(DATA_SOURCES.rumore.driveFileId)),
    ])

    const resolve = <T,>(
      result: PromiseSettledResult<unknown[]>,
      transform: (raw: unknown[]) => Pick<CategoryData<T>, 'latest' | 'history'>,
      prev: CategoryData<T>,
    ): CategoryData<T> => {
      if (result.status === 'fulfilled') {
        const { latest, history } = transform(result.value)
        const now = new Date()
        return { status: 'ok', lastUpdated: now, latest, history }
      }
      // fetch failed — if we have stale data, mark as stale
      if (prev.lastUpdated) {
        const age = Date.now() - prev.lastUpdated.getTime()
        return { ...prev, status: age > STALE_THRESHOLD_MS ? 'stale' : 'ok' }
      }
      return { ...prev, status: 'error' }
    }

    setData(prev => ({
      meteo:       resolve(results[0], transformMeteo,       prev.meteo),
      molgora:     resolve(results[1], transformMolgora,     prev.molgora),
      lago:        resolve(results[2], transformLago,        prev.lago),
      ariaEsterna: resolve(results[3], transformAriaEsterna, prev.ariaEsterna),
      ariaInterna: resolve(results[4], transformAriaInterna, prev.ariaInterna),
      rumore:      resolve(results[5], transformRumore,      prev.rumore),
    }))
  }, [])

  useEffect(() => {
    void fetchAll()
    timerRef.current = setInterval(() => void fetchAll(), REFRESH_INTERVAL_MS)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [fetchAll])

  return (
    <DataStoreContext.Provider value={data}>
      {children}
    </DataStoreContext.Provider>
  )
}

export function useDataStore(): AllData {
  return useContext(DataStoreContext)
}
```

- [ ] **Esegui il test — deve passare**

```bash
npm run test -- useDataStore
```

- [ ] **Commit**

```bash
git add src/data/useDataStore.ts src/data/useDataStore.test.ts
git commit -m "feat: add DataStore context with 30-min polling"
```

---

## Task 6: Stili globali e tema

**Files:**
- Create: `src/styles/global.css`
- Create: `src/styles/theme.css`
- Modify: `src/main.tsx`

- [ ] **Crea `src/styles/theme.css`**

```css
:root {
  /* Backgrounds */
  --bg:   #060810;
  --bg2:  #0C0F1D;
  --bg3:  #111627;
  --border:  rgba(255,255,255,0.06);
  --border2: rgba(255,255,255,0.11);

  /* Category accent colors */
  --c-meteo:     #60A5FA;
  --c-molgora:   #34D399;
  --c-lago:      #22D3EE;
  --c-aria-ext:  #A78BFA;
  --c-aria-int:  #FB923C;
  --c-rumore:    #F472B6;

  /* Semantic */
  --ok:     #4ADE80;
  --warn:   #FBBF24;
  --danger: #F87171;

  /* Text */
  --t1: #F1F5F9;
  --t2: #94A3B8;
  --t3: #475569;

  /* Typography */
  --font-display: 'Syne', sans-serif;
  --font-body:    'DM Sans', sans-serif;
  --font-mono:    'DM Mono', monospace;
}
```

- [ ] **Crea `src/styles/global.css`**

```css
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&family=DM+Mono:wght@300;400;500&display=swap');
@import './theme.css';

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

html, body, #root {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

body {
  background: var(--bg);
  color: var(--t1);
  font-family: var(--font-body);
  -webkit-font-smoothing: antialiased;
}

#root {
  display: flex;
  flex-direction: column;
}
```

- [ ] **Importa gli stili in `src/main.tsx`**

```tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import './styles/global.css'
import App from './App'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
```

- [ ] **Commit**

```bash
git add src/styles src/main.tsx
git commit -m "feat: add global styles and theme variables"
```

---

## Task 7: Header e Footer

**Files:**
- Create: `src/components/layout/Header.tsx` + `Header.module.css`
- Create: `src/components/layout/Footer.tsx` + `Footer.module.css`
- Create: `src/components/ui/LivePill.tsx`

- [ ] **Crea `src/components/ui/LivePill.tsx`**

```tsx
import { motion } from 'framer-motion'
import styles from './LivePill.module.css'

export function LivePill() {
  return (
    <div className={styles.pill}>
      <motion.span
        className={styles.dot}
        animate={{ opacity: [1, 0.3, 1], boxShadow: ['0 0 6px var(--ok)', '0 0 2px var(--ok)', '0 0 6px var(--ok)'] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
      />
      LIVE
    </div>
  )
}
```

```css
/* src/components/ui/LivePill.module.css */
.pill {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  background: rgba(74, 222, 128, 0.08);
  border: 1px solid rgba(74, 222, 128, 0.2);
  border-radius: 20px;
  font-family: var(--font-mono);
  font-size: 9px;
  color: var(--ok);
  letter-spacing: 1.5px;
}
.dot {
  display: block;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--ok);
  flex-shrink: 0;
}
```

- [ ] **Crea `src/components/layout/Header.tsx`**

```tsx
import { useEffect, useState } from 'react'
import { LivePill } from '../ui/LivePill'
import styles from './Header.module.css'

export function Header() {
  const [time, setTime] = useState(() => formatTime(new Date()))

  useEffect(() => {
    const id = setInterval(() => setTime(formatTime(new Date())), 10_000)
    return () => clearInterval(id)
  }, [])

  return (
    <header className={styles.header}>
      <div className={styles.logo}>
        Merate<span className={styles.accent}>·ENV</span>
      </div>
      <div className={styles.right}>
        <span className={styles.time}>{time}</span>
        <LivePill />
      </div>
    </header>
  )
}

function formatTime(d: Date): string {
  return d.toLocaleString('it-IT', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
  })
}
```

```css
/* src/components/layout/Header.module.css */
.header {
  height: 44px;
  flex-shrink: 0;
  background: var(--bg2);
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
}
.logo {
  font-family: var(--font-display);
  font-size: 15px;
  font-weight: 800;
  letter-spacing: -0.3px;
  color: var(--t1);
}
.accent { color: var(--c-meteo); }
.right { display: flex; align-items: center; gap: 10px; }
.time {
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--t3);
  letter-spacing: 0.5px;
}
```

- [ ] **Crea `src/components/layout/Footer.tsx`**

```tsx
import { useDataStore } from '../../data/useDataStore'
import styles from './Footer.module.css'

export function Footer() {
  const data = useDataStore()
  const total = 6
  const active = Object.values(data).filter(c => c.status === 'ok').length

  return (
    <footer className={styles.footer}>
      <span className={styles.text}>Comune di Merate</span>
      <span className={styles.sensors}>
        Sensori attivi{' '}
        <strong className={styles.count}>{active}</strong>/{total}
      </span>
    </footer>
  )
}
```

```css
/* src/components/layout/Footer.module.css */
.footer {
  height: 36px;
  flex-shrink: 0;
  background: var(--bg2);
  border-top: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
}
.text, .sensors {
  font-family: var(--font-mono);
  font-size: 9px;
  color: var(--t3);
  letter-spacing: 0.5px;
}
.count { color: var(--ok); }
```

- [ ] **Commit**

```bash
git add src/components
git commit -m "feat: add Header, Footer, LivePill components"
```

---

## Task 8: BlockShell — wrapper comune per i 6 blocchi

**Files:**
- Create: `src/components/blocks/BlockShell.tsx` + `BlockShell.module.css`
- Create: `src/components/ui/SkeletonBlock.tsx`
- Create: `src/components/ui/SensorBar.tsx`

- [ ] **Crea `src/components/blocks/BlockShell.tsx`**

```tsx
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { NAVIGATION_ENABLED } from '../../config/features'
import styles from './BlockShell.module.css'

interface Props {
  color: string      // var(--c-meteo) ecc.
  route: string      // es. '/meteo'
  index: number      // per lo stagger delay
  children: React.ReactNode
}

export function BlockShell({ color, route, index, children }: Props) {
  const navigate = useNavigate()

  const handleClick = () => {
    if (NAVIGATION_ENABLED) navigate(route)
  }

  return (
    <motion.div
      className={styles.shell}
      style={{ '--accent': color } as React.CSSProperties}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
      onClick={handleClick}
      role={NAVIGATION_ENABLED ? 'button' : undefined}
      tabIndex={NAVIGATION_ENABLED ? 0 : undefined}
    >
      {children}
    </motion.div>
  )
}
```

```css
/* src/components/blocks/BlockShell.module.css */
.shell {
  background: var(--bg2);
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 13px 13px 14px;
  cursor: default;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}
.shell[role="button"] { cursor: pointer; }
.shell[role="button"]:active { background: var(--bg3); }

/* striscia colorata in cima */
.shell::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 2px;
  background: linear-gradient(90deg, var(--accent) 0%, transparent 80%);
}

/* glow angolo */
.shell::after {
  content: '';
  position: absolute;
  top: -40px; left: -20px;
  width: 100px; height: 100px;
  border-radius: 50%;
  background: var(--accent);
  opacity: 0.04;
  pointer-events: none;
}
```

- [ ] **Crea `src/components/ui/SkeletonBlock.tsx`**

```tsx
import { motion } from 'framer-motion'

export function SkeletonBlock() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '13px 13px 14px', flex: 1 }}>
      {[60, 40, 80, 40].map((w, i) => (
        <motion.div
          key={i}
          style={{ height: 12, borderRadius: 6, background: 'var(--bg3)', width: `${w}%` }}
          animate={{ opacity: [0.4, 0.8, 0.4] }}
          transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </div>
  )
}
```

- [ ] **Crea `src/components/ui/SensorBar.tsx`**

```tsx
import { motion } from 'framer-motion'

interface Props {
  value: number   // 0–100 percentuale
  color: string   // CSS color
}

export function SensorBar({ value, color }: Props) {
  return (
    <div style={{ height: 3, background: 'rgba(255,255,255,0.06)', borderRadius: 2, overflow: 'hidden' }}>
      <motion.div
        style={{ height: '100%', borderRadius: 2, background: color, transformOrigin: 'left' }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 1.2, delay: 0.6, ease: [0.4, 0, 0.2, 1] }}
      />
      {/* width set via inline style after animation */}
      <motion.div
        style={{ height: '100%', borderRadius: 2, background: color, width: `${value}%`, marginTop: -3 }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8, duration: 0.01 }}
      />
    </div>
  )
}
```

> **Nota tecnica:** `SensorBar` usa un trick a due fasi: prima anima `scaleX` da 0 a 1 sul colore di sfondo (effetto fill), poi swappa al `width` reale. Questo dà l'effetto "barra che cresce" senza richiedere calcoli di larghezza durante l'animazione.

- [ ] **Commit**

```bash
git add src/components/blocks/BlockShell.tsx src/components/blocks/BlockShell.module.css src/components/ui
git commit -m "feat: add BlockShell wrapper and shared UI primitives"
```

---

## Task 9: I 6 blocchi della griglia

**Files:**
- Create: `src/components/blocks/MeteoBlock.tsx`
- Create: `src/components/blocks/MolgoraBlock.tsx`
- Create: `src/components/blocks/LagoBlock.tsx`
- Create: `src/components/blocks/AriaEsternaBlock.tsx`
- Create: `src/components/blocks/AriaInternaBlock.tsx`
- Create: `src/components/blocks/RumoreBlock.tsx`
- Create: `src/components/blocks/blocks.module.css` — stili condivisi per tutti i blocchi

- [ ] **Crea `src/components/blocks/blocks.module.css`**

```css
/* Label categoria sopra il titolo */
.label {
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  color: var(--t3);
}
/* Titolo blocco */
.title {
  font-family: var(--font-display);
  font-size: 13px;
  font-weight: 700;
  color: var(--t1);
  line-height: 1.2;
  margin-top: 2px;
}
/* Header blocco con titolo + dot status */
.blockHeader {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 6px;
}
/* Valore numerico grande */
.bigVal {
  font-family: var(--font-display);
  font-size: 40px;
  font-weight: 700;
  letter-spacing: -2px;
  line-height: 1;
  color: var(--t1);
}
.bigValUnit {
  font-size: 15px;
  color: var(--t2);
  font-weight: 400;
}
/* Row sensore (Molgora) */
.sensorRow {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 8px;
  background: var(--bg3);
  border-radius: 7px;
  border: 1px solid var(--border);
}
.sensorRowName {
  font-size: 9px;
  color: var(--t3);
  letter-spacing: 0.5px;
  flex: 1;
  text-transform: uppercase;
}
.sensorRowVal {
  font-family: var(--font-display);
  font-size: 16px;
  font-weight: 700;
  line-height: 1;
}
.sensorRowUnit { font-size: 9px; color: var(--t3); }
/* Card interna (Lago) */
.innerCard {
  background: var(--bg3);
  border-radius: 7px;
  border: 1px solid var(--border);
  padding: 7px 9px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.innerCardLabel {
  font-size: 9px;
  color: var(--t3);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  width: 40px;
  flex-shrink: 0;
}
.innerCardVal {
  font-family: var(--font-display);
  font-size: 18px;
  font-weight: 700;
  flex: 1;
  line-height: 1;
}
.innerCardUnit { font-size: 9px; color: var(--t3); }
/* Riga aria esterna */
.airRow {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 5px 7px;
  background: var(--bg3);
  border-radius: 6px;
  border: 1px solid var(--border);
}
.airDot { width: 5px; height: 5px; border-radius: 50%; flex-shrink: 0; }
.airName { font-size: 8px; color: var(--t3); flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.airVals { display: flex; gap: 6px; }
.airChip { text-align: center; min-width: 28px; }
.airNum { font-family: var(--font-mono); font-size: 10px; font-weight: 500; display: block; }
.airKey { font-size: 7px; color: var(--t3); display: block; letter-spacing: 0.3px; margin-top: 1px; text-transform: uppercase; }
/* Stazione interna */
.intStation {
  background: var(--bg3);
  border-radius: 8px;
  border: 1px solid var(--border);
  padding: 8px 9px;
  flex: 1;
}
.intStationName { font-size: 9px; font-weight: 500; margin-bottom: 6px; letter-spacing: 0.3px; }
.intVals { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; }
.intVal { text-align: center; padding: 4px 3px; background: rgba(255,255,255,0.03); border-radius: 5px; }
.intValNum { font-family: var(--font-mono); font-size: 11px; font-weight: 500; display: block; line-height: 1; }
.intValKey { font-size: 7px; color: var(--t3); display: block; margin-top: 2px; text-transform: uppercase; letter-spacing: 0.3px; }
/* Stazione rumore */
.noiseStation {
  background: var(--bg3);
  border-radius: 8px;
  border: 1px solid var(--border);
  border-left: 2px solid var(--c-rumore);
  padding: 8px 9px;
  flex: 1;
}
.noiseStationName { font-size: 8px; color: var(--t3); margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.noiseVals { display: grid; grid-template-columns: repeat(3, 1fr); }
.noiseValItem { text-align: center; }
.noiseNum { font-family: var(--font-display); font-size: 16px; font-weight: 700; display: block; line-height: 1; color: var(--t1); }
.noiseKey { font-size: 7px; color: var(--t3); display: block; margin-top: 2px; text-transform: uppercase; letter-spacing: 0.3px; }
```

- [ ] **Crea `src/components/blocks/MeteoBlock.tsx`**

```tsx
import { useDataStore } from '../../data/useDataStore'
import { SkeletonBlock } from '../ui/SkeletonBlock'
import { BlockShell } from './BlockShell'
import styles from './blocks.module.css'

export function MeteoBlock({ index }: { index: number }) {
  const { meteo } = useDataStore()

  return (
    <BlockShell color="var(--c-meteo)" route="/meteo" index={index}>
      <div className={styles.blockHeader}>
        <div>
          <div className={styles.label}>Meteo</div>
          <div className={styles.title}>Condizioni<br />Atmosferiche</div>
        </div>
      </div>

      {meteo.status === 'loading' && <SkeletonBlock />}

      {meteo.status !== 'loading' && meteo.latest && (
        <>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6 }}>
            <div className={styles.bigVal}>{meteo.latest.temperatura.toFixed(0)}</div>
            <div className={styles.bigValUnit}>°C</div>
          </div>
          <div style={{ fontSize: 11, color: 'var(--t2)', lineHeight: 1.5 }}>
            <strong style={{ color: 'var(--t1)', fontWeight: 500 }}>{meteo.latest.condizione}</strong><br />
            Vento {meteo.latest.vento_direzione} · {meteo.latest.vento_velocita} m/s
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, marginTop: 'auto' }}>
            {[
              { k: 'Umid.', v: `${meteo.latest.umidita}%` },
              { k: 'Prec.', v: `${meteo.latest.precipitazioni} mm` },
              { k: 'Press.', v: `${meteo.latest.pressione}` },
              { k: 'UV', v: `${meteo.latest.uv}` },
            ].map(({ k, v }) => (
              <div key={k} style={{ background: 'var(--bg3)', borderRadius: 6, padding: '5px 7px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 9, color: 'var(--t3)', letterSpacing: '0.5px' }}>{k}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--c-meteo)', fontWeight: 500 }}>{v}</span>
              </div>
            ))}
          </div>
        </>
      )}

      {meteo.status === 'error' && (
        <div style={{ color: 'var(--t3)', fontSize: 11, marginTop: 8 }}>⚠ Dato non disponibile</div>
      )}
    </BlockShell>
  )
}
```

- [ ] **Crea `src/components/blocks/MolgoraBlock.tsx`**

```tsx
import { useDataStore } from '../../data/useDataStore'
import { SensorBar } from '../ui/SensorBar'
import { SkeletonBlock } from '../ui/SkeletonBlock'
import { BlockShell } from './BlockShell'
import styles from './blocks.module.css'

const MAX_CM = 150 // livello massimo di riferimento per la barra

export function MolgoraBlock({ index }: { index: number }) {
  const { molgora } = useDataStore()

  return (
    <BlockShell color="var(--c-molgora)" route="/molgora" index={index}>
      <div className={styles.blockHeader}>
        <div>
          <div className={styles.label}>Idrometria</div>
          <div className={styles.title}>Torrente<br />Molgora</div>
        </div>
      </div>

      {molgora.status === 'loading' && <SkeletonBlock />}

      {molgora.status !== 'loading' && molgora.latest && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5, flex: 1, justifyContent: 'center' }}>
          {([
            ['Roncaglia', molgora.latest.roncaglia_cm],
            ['Pianezzo',  molgora.latest.pianezzo_cm],
            ['Calodrone', molgora.latest.calodrone_cm],
          ] as [string, number][]).map(([name, val]) => (
            <div key={name} className={styles.sensorRow}>
              <div className={styles.sensorRowName}>{name}</div>
              <div className={styles.sensorRowVal} style={{ color: 'var(--c-molgora)' }}>{val.toFixed(1)}</div>
              <div className={styles.sensorRowUnit}>cm</div>
              <SensorBar value={Math.min((val / MAX_CM) * 100, 100)} color="var(--c-molgora)" />
            </div>
          ))}
        </div>
      )}

      {molgora.status === 'error' && (
        <div style={{ color: 'var(--t3)', fontSize: 11 }}>⚠ Dato non disponibile</div>
      )}
    </BlockShell>
  )
}
```

- [ ] **Crea `src/components/blocks/LagoBlock.tsx`**

```tsx
import { useDataStore } from '../../data/useDataStore'
import { SkeletonBlock } from '../ui/SkeletonBlock'
import { BlockShell } from './BlockShell'
import styles from './blocks.module.css'

export function LagoBlock({ index }: { index: number }) {
  const { lago } = useDataStore()

  return (
    <BlockShell color="var(--c-lago)" route="/lago" index={index}>
      <div className={styles.blockHeader}>
        <div>
          <div className={styles.label}>Qualità acque</div>
          <div className={styles.title}>Lago<br />Sartirana</div>
        </div>
      </div>

      {lago.status === 'loading' && <SkeletonBlock />}

      {lago.status !== 'loading' && lago.latest && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5, flex: 1, justifyContent: 'center' }}>
          {([
            { label: 'pH',     val: lago.latest.ph.toFixed(1),            unit: '/ 14' },
            { label: 'O₂',     val: lago.latest.ossigeno_pct.toFixed(1),  unit: '% sat.' },
            { label: 'Livello',val: `${lago.latest.livello_cm > 0 ? '+' : ''}${lago.latest.livello_cm.toFixed(1)}`, unit: 'cm' },
          ]).map(({ label, val, unit }) => (
            <div key={label} className={styles.innerCard}>
              <div className={styles.innerCardLabel}>{label}</div>
              <div className={styles.innerCardVal} style={{ color: 'var(--c-lago)' }}>{val}</div>
              <div style={{ textAlign: 'right' }}>
                <div className={styles.innerCardUnit}>{unit}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {lago.status === 'error' && (
        <div style={{ color: 'var(--t3)', fontSize: 11 }}>⚠ Dato non disponibile</div>
      )}
    </BlockShell>
  )
}
```

- [ ] **Crea `src/components/blocks/AriaEsternaBlock.tsx`**

```tsx
import { useDataStore } from '../../data/useDataStore'
import { SkeletonBlock } from '../ui/SkeletonBlock'
import { BlockShell } from './BlockShell'
import styles from './blocks.module.css'

export function AriaEsternaBlock({ index }: { index: number }) {
  const { ariaEsterna } = useDataStore()

  return (
    <BlockShell color="var(--c-aria-ext)" route="/aria-esterna" index={index}>
      <div className={styles.blockHeader}>
        <div>
          <div className={styles.label}>5 postazioni</div>
          <div className={styles.title}>Aria<br />Esterna</div>
        </div>
      </div>

      {ariaEsterna.status === 'loading' && <SkeletonBlock />}

      {ariaEsterna.status !== 'loading' && ariaEsterna.latest && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
          {ariaEsterna.latest.stazioni.map(s => (
            <div key={s.nome} className={styles.airRow}>
              <div className={styles.airDot} style={{ background: 'var(--c-aria-ext)' }} />
              <div className={styles.airName}>{s.nome}</div>
              <div className={styles.airVals}>
                {([
                  { v: s.pm25.toFixed(1), k: 'PM2.5' },
                  { v: s.pm10.toFixed(1), k: 'PM10' },
                  { v: String(s.co2),     k: 'CO₂' },
                ]).map(({ v, k }) => (
                  <div key={k} className={styles.airChip}>
                    <span className={styles.airNum} style={{ color: 'var(--c-aria-ext)' }}>{v}</span>
                    <span className={styles.airKey}>{k}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {ariaEsterna.status === 'error' && (
        <div style={{ color: 'var(--t3)', fontSize: 11 }}>⚠ Dato non disponibile</div>
      )}
    </BlockShell>
  )
}
```

- [ ] **Crea `src/components/blocks/AriaInternaBlock.tsx`**

```tsx
import { useDataStore } from '../../data/useDataStore'
import { SkeletonBlock } from '../ui/SkeletonBlock'
import { BlockShell } from './BlockShell'
import styles from './blocks.module.css'

export function AriaInternaBlock({ index }: { index: number }) {
  const { ariaInterna } = useDataStore()

  return (
    <BlockShell color="var(--c-aria-int)" route="/aria-interna" index={index}>
      <div className={styles.blockHeader}>
        <div>
          <div className={styles.label}>2 postazioni</div>
          <div className={styles.title}>Qualità<br />Interna</div>
        </div>
      </div>

      {ariaInterna.status === 'loading' && <SkeletonBlock />}

      {ariaInterna.status !== 'loading' && ariaInterna.latest && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
          {ariaInterna.latest.stazioni.map(s => (
            <div key={s.nome} className={styles.intStation}>
              <div className={styles.intStationName} style={{ color: 'var(--c-aria-int)' }}>{s.nome}</div>
              <div className={styles.intVals}>
                {([
                  { v: String(s.co2_ppm), k: 'CO₂ ppm' },
                  { v: s.temperatura.toFixed(1), k: '°C' },
                  { v: s.umidita.toFixed(1), k: '% umid.' },
                ]).map(({ v, k }) => (
                  <div key={k} className={styles.intVal}>
                    <span className={styles.intValNum} style={{ color: 'var(--c-aria-int)' }}>{v}</span>
                    <span className={styles.intValKey}>{k}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {ariaInterna.status === 'error' && (
        <div style={{ color: 'var(--t3)', fontSize: 11 }}>⚠ Dato non disponibile</div>
      )}
    </BlockShell>
  )
}
```

- [ ] **Crea `src/components/blocks/RumoreBlock.tsx`**

```tsx
import { useDataStore } from '../../data/useDataStore'
import { SkeletonBlock } from '../ui/SkeletonBlock'
import { BlockShell } from './BlockShell'
import styles from './blocks.module.css'

export function RumoreBlock({ index }: { index: number }) {
  const { rumore } = useDataStore()

  return (
    <BlockShell color="var(--c-rumore)" route="/rumore" index={index}>
      <div className={styles.blockHeader}>
        <div>
          <div className={styles.label}>Acustica</div>
          <div className={styles.title}>Inquinamento<br />Acustico</div>
        </div>
      </div>

      {rumore.status === 'loading' && <SkeletonBlock />}

      {rumore.status !== 'loading' && rumore.latest && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
          {rumore.latest.stazioni.map(s => (
            <div key={s.nome} className={styles.noiseStation}>
              <div className={styles.noiseStationName}>{s.nome}</div>
              <div className={styles.noiseVals}>
                {([
                  { v: s.db_attuale.toFixed(1), k: 'Attuale' },
                  { v: s.db_medio.toFixed(1),   k: 'Medio' },
                  { v: s.db_massimo.toFixed(1), k: 'Max dB' },
                ]).map(({ v, k }) => (
                  <div key={k} className={styles.noiseValItem}>
                    <span className={styles.noiseNum}>{v}</span>
                    <span className={styles.noiseKey}>{k}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {rumore.status === 'error' && (
        <div style={{ color: 'var(--t3)', fontSize: 11 }}>⚠ Dato non disponibile</div>
      )}
    </BlockShell>
  )
}
```

- [ ] **Commit**

```bash
git add src/components/blocks
git commit -m "feat: add all 6 grid blocks"
```

---

## Task 10: DashboardPage + App + routing base

**Files:**
- Create: `src/pages/DashboardPage.tsx` + `DashboardPage.module.css`
- Modify: `src/App.tsx`

- [ ] **Crea `src/pages/DashboardPage.tsx`**

```tsx
import { MeteoBlock }      from '../components/blocks/MeteoBlock'
import { MolgoraBlock }    from '../components/blocks/MolgoraBlock'
import { LagoBlock }       from '../components/blocks/LagoBlock'
import { AriaEsternaBlock }from '../components/blocks/AriaEsternaBlock'
import { AriaInternaBlock }from '../components/blocks/AriaInternaBlock'
import { RumoreBlock }     from '../components/blocks/RumoreBlock'
import styles from './DashboardPage.module.css'

export function DashboardPage() {
  return (
    <main className={styles.grid}>
      <MeteoBlock       index={0} />
      <MolgoraBlock     index={1} />
      <LagoBlock        index={2} />
      <AriaEsternaBlock index={3} />
      <AriaInternaBlock index={4} />
      <RumoreBlock      index={5} />
    </main>
  )
}
```

```css
/* src/pages/DashboardPage.module.css */
.grid {
  flex: 1;
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: repeat(3, 1fr);
  gap: 1px;
  background: var(--border);
  overflow: hidden;
  min-height: 0;
}
```

- [ ] **Scrivi `src/App.tsx` con routing completo**

```tsx
import { HashRouter, Routes, Route } from 'react-router-dom'
import { DataStoreProvider } from './data/useDataStore'
import { Header } from './components/layout/Header'
import { Footer } from './components/layout/Footer'
import { DashboardPage } from './pages/DashboardPage'
import { MeteoDetail }       from './pages/detail/MeteoDetail'
import { MolgoraDetail }     from './pages/detail/MolgoraDetail'
import { LagoDetail }        from './pages/detail/LagoDetail'
import { AriaEsternaDetail } from './pages/detail/AriaEsternaDetail'
import { AriaInternaDetail } from './pages/detail/AriaInternaDetail'
import { RumoreDetail }      from './pages/detail/RumoreDetail'

export default function App() {
  return (
    <HashRouter>
      <DataStoreProvider>
        <Header />
        <Routes>
          <Route path="/"            element={<DashboardPage />} />
          <Route path="/meteo"       element={<MeteoDetail />} />
          <Route path="/molgora"     element={<MolgoraDetail />} />
          <Route path="/lago"        element={<LagoDetail />} />
          <Route path="/aria-esterna" element={<AriaEsternaDetail />} />
          <Route path="/aria-interna" element={<AriaInternaDetail />} />
          <Route path="/rumore"      element={<RumoreDetail />} />
        </Routes>
        <Footer />
      </DataStoreProvider>
    </HashRouter>
  )
}
```

- [ ] **Crea stub vuoti per le 6 detail page** (servono perché App.tsx le importa)

Crea questi 6 file con contenuto minimo, verranno completati nel Task 12:

```tsx
// src/pages/detail/MeteoDetail.tsx
export function MeteoDetail() { return <div style={{flex:1,display:'flex',alignItems:'center',justifyContent:'center',color:'var(--t3)'}}>MeteoDetail — coming soon</div> }
```

Ripeti identico per `MolgoraDetail.tsx`, `LagoDetail.tsx`, `AriaEsternaDetail.tsx`, `AriaInternaDetail.tsx`, `RumoreDetail.tsx` (cambia solo il nome della funzione e il testo).

- [ ] **Verifica visiva nel browser**

```bash
npm run dev
```

Apri `http://localhost:5173` — deve apparire la griglia con i 6 blocchi (skeleton finché i file Drive non sono configurati).

- [ ] **Commit**

```bash
git add src/pages src/App.tsx
git commit -m "feat: add DashboardPage, routing, and App shell"
```

---

## Task 11: DetailLayout — struttura condivisa per le pagine di dettaglio

**Files:**
- Create: `src/pages/detail/DetailLayout.tsx` + `DetailLayout.module.css`

- [ ] **Crea `src/pages/detail/DetailLayout.tsx`**

```tsx
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import styles from './DetailLayout.module.css'

interface Props {
  title: string
  color: string        // var(--c-meteo) ecc.
  lastUpdated: Date | null
  children: React.ReactNode
}

const slideVariants = {
  initial:  { opacity: 0, x: 40 },
  animate:  { opacity: 1, x: 0,  transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
  exit:     { opacity: 0, x: -40, transition: { duration: 0.25, ease: [0.4, 0, 1, 1] } },
}

export function DetailLayout({ title, color, lastUpdated, children }: Props) {
  const navigate = useNavigate()

  return (
    <motion.div
      className={styles.container}
      style={{ '--accent': color } as React.CSSProperties}
      variants={slideVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {/* Sub-header */}
      <div className={styles.subHeader}>
        <button className={styles.backBtn} onClick={() => navigate('/')}>
          <span className={styles.backArrow}>←</span>
          Panoramica
        </button>
        <span className={styles.categoryTitle}>{title}</span>
        {lastUpdated && (
          <span className={styles.updated}>
            {lastUpdated.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}
          </span>
        )}
      </div>

      {/* Content slot */}
      <div className={styles.content}>
        {children}
      </div>
    </motion.div>
  )
}
```

```css
/* src/pages/detail/DetailLayout.module.css */
.container {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-height: 0;
}
.subHeader {
  height: 40px;
  flex-shrink: 0;
  background: var(--bg2);
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 14px;
  position: relative;
}
.subHeader::after {
  content: '';
  position: absolute;
  bottom: 0; left: 0; right: 0;
  height: 1px;
  background: linear-gradient(90deg, var(--accent) 0%, transparent 60%);
}
.backBtn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: none;
  border: none;
  color: var(--t3);
  font-family: var(--font-body);
  font-size: 11px;
  cursor: pointer;
  padding: 0;
  transition: color 0.15s;
}
.backBtn:hover { color: var(--t2); }
.backArrow { font-size: 14px; }
.categoryTitle {
  font-family: var(--font-display);
  font-size: 12px;
  font-weight: 700;
  color: var(--accent);
  position: absolute;
  left: 50%; transform: translateX(-50%);
}
.updated {
  font-family: var(--font-mono);
  font-size: 9px;
  color: var(--t3);
}
.content {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 14px 14px 8px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  scrollbar-width: none;
}
.content::-webkit-scrollbar { display: none; }
```

- [ ] **Aggiungi AnimatePresence al router in `App.tsx`** per le transizioni tra pagine

```tsx
// Sostituisci la sezione Routes in App.tsx con:
import { AnimatePresence } from 'framer-motion'
import { useLocation } from 'react-router-dom'

// All'interno di App():
const location = useLocation()

// Wrappa Routes con AnimatePresence:
<AnimatePresence mode="wait">
  <Routes location={location} key={location.pathname}>
    {/* stesse routes di prima */}
  </Routes>
</AnimatePresence>
```

Nota: `useLocation` va dentro il componente figlio di `HashRouter`. Estrai il contenuto di `App` in un `<AppInner />` interno:

```tsx
// App.tsx completo
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { DataStoreProvider } from './data/useDataStore'
import { Header } from './components/layout/Header'
import { Footer } from './components/layout/Footer'
import { DashboardPage } from './pages/DashboardPage'
import { MeteoDetail }       from './pages/detail/MeteoDetail'
import { MolgoraDetail }     from './pages/detail/MolgoraDetail'
import { LagoDetail }        from './pages/detail/LagoDetail'
import { AriaEsternaDetail } from './pages/detail/AriaEsternaDetail'
import { AriaInternaDetail } from './pages/detail/AriaInternaDetail'
import { RumoreDetail }      from './pages/detail/RumoreDetail'

function AppInner() {
  const location = useLocation()
  return (
    <>
      <Header />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/"             element={<DashboardPage />} />
          <Route path="/meteo"        element={<MeteoDetail />} />
          <Route path="/molgora"      element={<MolgoraDetail />} />
          <Route path="/lago"         element={<LagoDetail />} />
          <Route path="/aria-esterna" element={<AriaEsternaDetail />} />
          <Route path="/aria-interna" element={<AriaInternaDetail />} />
          <Route path="/rumore"       element={<RumoreDetail />} />
        </Routes>
      </AnimatePresence>
      <Footer />
    </>
  )
}

export default function App() {
  return (
    <HashRouter>
      <DataStoreProvider>
        <AppInner />
      </DataStoreProvider>
    </HashRouter>
  )
}
```

- [ ] **Commit**

```bash
git add src/pages/detail/DetailLayout.tsx src/pages/detail/DetailLayout.module.css src/App.tsx
git commit -m "feat: add DetailLayout with slide transitions and AnimatePresence"
```

---

## Task 12: Le 6 pagine di dettaglio

**Files:**
- Modify: `src/pages/detail/MeteoDetail.tsx`
- Modify: `src/pages/detail/MolgoraDetail.tsx`
- Modify: `src/pages/detail/LagoDetail.tsx`
- Modify: `src/pages/detail/AriaEsternaDetail.tsx`
- Modify: `src/pages/detail/AriaInternaDetail.tsx`
- Modify: `src/pages/detail/RumoreDetail.tsx`
- Create: `src/pages/detail/detail.module.css` — stili condivisi per le detail page

- [ ] **Crea `src/pages/detail/detail.module.css`**

```css
/* Hero section */
.hero {
  background: var(--bg2);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 18px;
  position: relative;
  overflow: hidden;
}
.hero::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 2px;
  background: linear-gradient(90deg, var(--accent) 0%, transparent 60%);
}
.heroVal {
  font-family: var(--font-display);
  font-size: 64px;
  font-weight: 700;
  letter-spacing: -4px;
  line-height: 1;
  color: var(--t1);
}
.heroUnit {
  font-size: 22px;
  color: var(--t2);
  font-weight: 400;
}
.heroLabel {
  font-size: 10px;
  color: var(--t3);
  letter-spacing: 1.5px;
  text-transform: uppercase;
  margin-bottom: 4px;
}
/* Chart container */
.chartCard {
  background: var(--bg2);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 16px 16px 8px;
}
.chartTitle {
  font-family: var(--font-display);
  font-size: 12px;
  font-weight: 600;
  color: var(--t2);
  margin-bottom: 12px;
  letter-spacing: 0.3px;
}
/* Griglia sensori dettaglio */
.sensorGrid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.sensorCard {
  background: var(--bg2);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 12px 14px;
  position: relative;
  overflow: hidden;
}
.sensorCard::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 2px;
  background: var(--accent);
}
.sensorCardLabel {
  font-size: 9px;
  color: var(--t3);
  text-transform: uppercase;
  letter-spacing: 1.5px;
  margin-bottom: 4px;
}
.sensorCardVal {
  font-family: var(--font-display);
  font-size: 28px;
  font-weight: 700;
  line-height: 1;
  color: var(--accent);
}
.sensorCardUnit {
  font-size: 11px;
  color: var(--t3);
  margin-top: 2px;
}
/* Station card (multi-sensore) */
.stationCard {
  background: var(--bg2);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 14px;
}
.stationName {
  font-family: var(--font-display);
  font-size: 13px;
  font-weight: 600;
  color: var(--accent);
  margin-bottom: 10px;
}
.stationVals {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}
.stationVal {
  text-align: center;
  padding: 8px 4px;
  background: var(--bg3);
  border-radius: 8px;
}
.stationValNum {
  font-family: var(--font-mono);
  font-size: 16px;
  font-weight: 500;
  color: var(--t1);
  display: block;
  line-height: 1;
}
.stationValKey {
  font-size: 8px;
  color: var(--t3);
  display: block;
  margin-top: 3px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
```

- [ ] **Implementa `MeteoDetail.tsx`**

```tsx
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { useDataStore } from '../../data/useDataStore'
import { DetailLayout } from './DetailLayout'
import styles from './detail.module.css'

export function MeteoDetail() {
  const { meteo } = useDataStore()
  const latest = meteo.latest

  const chartData = meteo.history.slice().reverse().map(h => ({
    time: h.timestamp.slice(11, 16), // "HH:MM" da ISO 8601
    temp: h.temperatura,
    umidita: h.umidita,
  }))

  return (
    <DetailLayout title="Meteo" color="var(--c-meteo)" lastUpdated={meteo.lastUpdated}>
      {/* Hero */}
      <div className={styles.hero} style={{ '--accent': 'var(--c-meteo)' } as React.CSSProperties}>
        <div className={styles.heroLabel}>Temperatura attuale</div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6 }}>
          <div className={styles.heroVal}>{latest ? latest.temperatura.toFixed(0) : '—'}</div>
          <div className={styles.heroUnit}>°C</div>
        </div>
        {latest && (
          <div style={{ marginTop: 8, fontSize: 12, color: 'var(--t2)' }}>
            {latest.condizione} · Vento {latest.vento_direzione} {latest.vento_velocita} m/s
          </div>
        )}
      </div>

      {/* Stats grid */}
      {latest && (
        <div className={styles.sensorGrid} style={{ '--accent': 'var(--c-meteo)' } as React.CSSProperties}>
          {([
            { label: 'Umidità',        val: `${latest.umidita}`,        unit: '%' },
            { label: 'Precipitazioni', val: `${latest.precipitazioni}`, unit: 'mm' },
            { label: 'Pressione',      val: `${latest.pressione}`,      unit: 'hPa' },
            { label: 'Indice UV',      val: `${latest.uv}`,             unit: 'UV' },
          ]).map(({ label, val, unit }) => (
            <div key={label} className={styles.sensorCard}>
              <div className={styles.sensorCardLabel}>{label}</div>
              <div className={styles.sensorCardVal}>{val}</div>
              <div className={styles.sensorCardUnit}>{unit}</div>
            </div>
          ))}
        </div>
      )}

      {/* Chart */}
      {chartData.length > 0 && (
        <div className={styles.chartCard}>
          <div className={styles.chartTitle}>Temperatura — ultime 24h</div>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
              <defs>
                <linearGradient id="meteoGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="var(--c-meteo)" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="var(--c-meteo)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="time" tick={{ fontSize: 9, fill: 'var(--t3)' }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 9, fill: 'var(--t3)' }} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 8, fontSize: 11 }}
                labelStyle={{ color: 'var(--t2)' }}
                itemStyle={{ color: 'var(--c-meteo)' }}
              />
              <Area type="monotone" dataKey="temp" stroke="var(--c-meteo)" strokeWidth={2} fill="url(#meteoGrad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </DetailLayout>
  )
}
```

- [ ] **Implementa `MolgoraDetail.tsx`**

```tsx
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { useDataStore } from '../../data/useDataStore'
import { DetailLayout } from './DetailLayout'
import { SensorBar } from '../../components/ui/SensorBar'
import styles from './detail.module.css'

const MAX_CM = 150

export function MolgoraDetail() {
  const { molgora } = useDataStore()
  const latest = molgora.latest

  return (
    <DetailLayout title="Torrente Molgora" color="var(--c-molgora)" lastUpdated={molgora.lastUpdated}>
      {/* Tre sensori hero */}
      {latest && (
        <div className={styles.sensorGrid} style={{ '--accent': 'var(--c-molgora)' } as React.CSSProperties}>
          {([
            { label: 'Roncaglia', val: latest.roncaglia_cm },
            { label: 'Pianezzo',  val: latest.pianezzo_cm },
            { label: 'Calodrone', val: latest.calodrone_cm },
          ]).map(({ label, val }) => (
            <div key={label} className={styles.sensorCard} style={{ gridColumn: label === 'Calodrone' ? 'span 2' : 'span 1' }}>
              <div className={styles.sensorCardLabel}>{label}</div>
              <div className={styles.sensorCardVal}>{val.toFixed(1)}</div>
              <div className={styles.sensorCardUnit}>cm · livello idrometrico</div>
              <div style={{ marginTop: 8 }}>
                <SensorBar value={Math.min((val / MAX_CM) * 100, 100)} color="var(--c-molgora)" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Grafico storico */}
      {molgora.history.length > 0 && (
        <div className={styles.chartCard}>
          <div className={styles.chartTitle}>Livelli idrometrici — ultime 24h</div>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart
              data={molgora.history.slice().reverse()}
              margin={{ top: 4, right: 4, left: -28, bottom: 0 }}
            >
              <XAxis dataKey="timestamp" tick={{ fontSize: 8, fill: 'var(--t3)' }} tickLine={false} axisLine={false} tickFormatter={v => v.slice(11,16)} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 9, fill: 'var(--t3)' }} tickLine={false} axisLine={false} unit=" cm" />
              <Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 8, fontSize: 11 }} labelStyle={{ color: 'var(--t2)' }} />
              <Legend wrapperStyle={{ fontSize: 9, color: 'var(--t3)' }} />
              <Line type="monotone" dataKey="roncaglia_cm" stroke="#34D399" strokeWidth={2} dot={false} name="Roncaglia" />
              <Line type="monotone" dataKey="pianezzo_cm"  stroke="#6EE7B7" strokeWidth={2} dot={false} name="Pianezzo" />
              <Line type="monotone" dataKey="calodrone_cm" stroke="#A7F3D0" strokeWidth={2} dot={false} name="Calodrone" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </DetailLayout>
  )
}
```

- [ ] **Implementa `LagoDetail.tsx`**

```tsx
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { useDataStore } from '../../data/useDataStore'
import { DetailLayout } from './DetailLayout'
import styles from './detail.module.css'

export function LagoDetail() {
  const { lago } = useDataStore()
  const latest = lago.latest

  return (
    <DetailLayout title="Lago Sartirana" color="var(--c-lago)" lastUpdated={lago.lastUpdated}>
      {latest && (
        <div className={styles.sensorGrid} style={{ '--accent': 'var(--c-lago)' } as React.CSSProperties}>
          <div className={styles.sensorCard}>
            <div className={styles.sensorCardLabel}>pH acqua</div>
            <div className={styles.sensorCardVal}>{latest.ph.toFixed(1)}</div>
            <div className={styles.sensorCardUnit}>scala 0–14</div>
          </div>
          <div className={styles.sensorCard}>
            <div className={styles.sensorCardLabel}>Ossigeno disciolto</div>
            <div className={styles.sensorCardVal}>{latest.ossigeno_pct.toFixed(1)}</div>
            <div className={styles.sensorCardUnit}>% saturazione</div>
          </div>
          <div className={styles.sensorCard} style={{ gridColumn: 'span 2' }}>
            <div className={styles.sensorCardLabel}>Variazione livello</div>
            <div className={styles.sensorCardVal}>
              {latest.livello_cm > 0 ? '+' : ''}{latest.livello_cm.toFixed(1)}
            </div>
            <div className={styles.sensorCardUnit}>cm rispetto al riferimento</div>
          </div>
        </div>
      )}

      {lago.history.length > 0 && (
        <div className={styles.chartCard}>
          <div className={styles.chartTitle}>pH — ultime 24h</div>
          <ResponsiveContainer width="100%" height={140}>
            <AreaChart data={lago.history.slice().reverse()} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
              <defs>
                <linearGradient id="lagoGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="var(--c-lago)" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="var(--c-lago)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="timestamp" tick={{ fontSize: 8, fill: 'var(--t3)' }} tickLine={false} axisLine={false} tickFormatter={v => v.slice(11,16)} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 9, fill: 'var(--t3)' }} tickLine={false} axisLine={false} domain={[6, 9]} />
              <Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 8, fontSize: 11 }} />
              <Area type="monotone" dataKey="ph" stroke="var(--c-lago)" strokeWidth={2} fill="url(#lagoGrad)" dot={false} name="pH" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </DetailLayout>
  )
}
```

- [ ] **Implementa `AriaEsternaDetail.tsx`**

```tsx
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { useDataStore } from '../../data/useDataStore'
import { DetailLayout } from './DetailLayout'
import styles from './detail.module.css'

export function AriaEsternaDetail() {
  const { ariaEsterna } = useDataStore()
  const latest = ariaEsterna.latest

  return (
    <DetailLayout title="Qualità Aria Esterna" color="var(--c-aria-ext)" lastUpdated={ariaEsterna.lastUpdated}>
      {latest && latest.stazioni.map(s => (
        <div key={s.nome} className={styles.stationCard} style={{ '--accent': 'var(--c-aria-ext)' } as React.CSSProperties}>
          <div className={styles.stationName}>{s.nome}</div>
          <div className={styles.stationVals}>
            {([
              { label: 'PM2.5', val: s.pm25.toFixed(1), unit: 'µg/m³' },
              { label: 'PM10',  val: s.pm10.toFixed(1), unit: 'µg/m³' },
              { label: 'CO₂',   val: String(s.co2),     unit: 'ppm' },
            ]).map(({ label, val, unit }) => (
              <div key={label} className={styles.stationVal}>
                <span className={styles.stationValNum} style={{ color: 'var(--c-aria-ext)' }}>{val}</span>
                <span className={styles.stationValKey}>{label}<br />{unit}</span>
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Grafico PM2.5 per stazione */}
      {latest && (
        <div className={styles.chartCard}>
          <div className={styles.chartTitle}>PM2.5 per postazione (µg/m³)</div>
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={latest.stazioni} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
              <XAxis dataKey="nome" tick={{ fontSize: 8, fill: 'var(--t3)' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 9, fill: 'var(--t3)' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 8, fontSize: 11 }} />
              <Bar dataKey="pm25" radius={[4, 4, 0, 0]} name="PM2.5">
                {latest.stazioni.map((_, i) => (
                  <Cell key={i} fill="var(--c-aria-ext)" fillOpacity={0.7 + i * 0.06} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </DetailLayout>
  )
}
```

- [ ] **Implementa `AriaInternaDetail.tsx`**

```tsx
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { useDataStore } from '../../data/useDataStore'
import { DetailLayout } from './DetailLayout'
import styles from './detail.module.css'

export function AriaInternaDetail() {
  const { ariaInterna } = useDataStore()
  const latest = ariaInterna.latest

  return (
    <DetailLayout title="Qualità Aria Interna" color="var(--c-aria-int)" lastUpdated={ariaInterna.lastUpdated}>
      {latest && latest.stazioni.map(s => (
        <div key={s.nome} className={styles.stationCard} style={{ '--accent': 'var(--c-aria-int)' } as React.CSSProperties}>
          <div className={styles.stationName}>{s.nome}</div>
          <div className={styles.stationVals}>
            {([
              { label: 'CO₂',       val: String(s.co2_ppm),           unit: 'ppm' },
              { label: 'Temp.',     val: s.temperatura.toFixed(1),    unit: '°C' },
              { label: 'Umidità',  val: s.umidita.toFixed(1),         unit: '%' },
            ]).map(({ label, val, unit }) => (
              <div key={label} className={styles.stationVal}>
                <span className={styles.stationValNum} style={{ color: 'var(--c-aria-int)' }}>{val}</span>
                <span className={styles.stationValKey}>{label}<br />{unit}</span>
              </div>
            ))}
          </div>
        </div>
      ))}

      {ariaInterna.history.length > 0 && latest && (
        <div className={styles.chartCard}>
          <div className={styles.chartTitle}>CO₂ — ultime 24h (ppm)</div>
          <ResponsiveContainer width="100%" height={140}>
            <LineChart
              // Recharts non supporta dataKey nested con bracket notation —
              // pre-processiamo i dati in un array flat con una chiave per stazione
              data={ariaInterna.history.slice().reverse().map(h => ({
                time: h.timestamp.slice(11, 16),
                ...Object.fromEntries(h.stazioni.map(s => [s.nome, s.co2_ppm])),
              }))}
              margin={{ top: 4, right: 4, left: -10, bottom: 0 }}
            >
              <XAxis dataKey="time" tick={{ fontSize: 8, fill: 'var(--t3)' }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 9, fill: 'var(--t3)' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 8, fontSize: 11 }} />
              <Legend wrapperStyle={{ fontSize: 9, color: 'var(--t3)' }} />
              {latest.stazioni.map((s, i) => (
                <Line key={s.nome} type="monotone" dataKey={s.nome} stroke={i === 0 ? 'var(--c-aria-int)' : '#FCD34D'} strokeWidth={2} dot={false} name={s.nome} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </DetailLayout>
  )
}
```

- [ ] **Implementa `RumoreDetail.tsx`**

```tsx
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { useDataStore } from '../../data/useDataStore'
import { DetailLayout } from './DetailLayout'
import styles from './detail.module.css'

export function RumoreDetail() {
  const { rumore } = useDataStore()
  const latest = rumore.latest

  return (
    <DetailLayout title="Inquinamento Acustico" color="var(--c-rumore)" lastUpdated={rumore.lastUpdated}>
      {latest && latest.stazioni.map(s => (
        <div key={s.nome} className={styles.stationCard} style={{ '--accent': 'var(--c-rumore)' } as React.CSSProperties}>
          <div className={styles.stationName}>{s.nome}</div>
          <div className={styles.stationVals}>
            {([
              { label: 'Attuale', val: s.db_attuale.toFixed(1), unit: 'dB' },
              { label: 'Medio',   val: s.db_medio.toFixed(1),   unit: 'dB' },
              { label: 'Massimo', val: s.db_massimo.toFixed(1), unit: 'dB' },
            ]).map(({ label, val, unit }) => (
              <div key={label} className={styles.stationVal}>
                <span className={styles.stationValNum} style={{ color: 'var(--c-rumore)' }}>{val}</span>
                <span className={styles.stationValKey}>{label}<br />{unit}</span>
              </div>
            ))}
          </div>
        </div>
      ))}

      {rumore.history.length > 0 && (
        <div className={styles.chartCard}>
          <div className={styles.chartTitle}>Livelli sonori — ultime 24h (dB)</div>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart
              data={rumore.history.slice().reverse().map(h => ({
                time: h.timestamp.slice(11, 16),
                stazione_0: h.stazioni[0]?.db_attuale,
                stazione_1: h.stazioni[1]?.db_attuale,
              }))}
              margin={{ top: 4, right: 4, left: -28, bottom: 0 }}
            >
              <defs>
                <linearGradient id="rumoreGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="var(--c-rumore)" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="var(--c-rumore)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="timestamp" tick={{ fontSize: 8, fill: 'var(--t3)' }} tickLine={false} axisLine={false} tickFormatter={v => v.slice(11,16)} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 9, fill: 'var(--t3)' }} tickLine={false} axisLine={false} unit=" dB" />
              <Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 8, fontSize: 11 }} />
              {/* Pre-processing: Recharts richiede dataKey flat, non nested */}
              <Area type="monotone" dataKey="stazione_0" stroke="var(--c-rumore)" strokeWidth={2} fill="url(#rumoreGrad)" dot={false} name={latest?.stazioni[0]?.nome ?? 'Stazione 1'} />
              <Area type="monotone" dataKey="stazione_1" stroke="#F9A8D4" strokeWidth={2} fill="none" dot={false} name={latest?.stazioni[1]?.nome ?? 'Stazione 2'} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </DetailLayout>
  )
}
```

- [ ] **Commit**

```bash
git add src/pages/detail
git commit -m "feat: add all 6 detail pages with 24h charts"
```

---

## Task 13: Build di produzione e verifica finale

**Files:** nessun file nuovo

- [ ] **Esegui tutti i test**

```bash
npm run test:run
```

Expected: tutti i test PASS (fetcher: 4, transforms: 7+).

- [ ] **Build di produzione**

```bash
npm run build
```

Expected: nessun errore TypeScript, output in `dist/`.

- [ ] **Anteprima build**

```bash
npm run preview
```

Verifica manualmente:
- La griglia 2×3 si vede completa
- Skeleton nei blocchi dove i Drive ID non sono configurati
- `NAVIGATION_ENABLED = true` in `features.ts`, ricarica → tap su un blocco apre la pagina di dettaglio con transizione slide
- Il pulsante "← Panoramica" torna alla griglia
- Ripristina `NAVIGATION_ENABLED = false` prima del commit

- [ ] **Commit finale**

```bash
git add .
git commit -m "feat: complete Totem Merate v1 — dashboard + detail pages + data layer"
```

---

## Note per l'integrazione dei dati reali

Quando hai i file JSON di Google Drive:

1. Apri `src/config/dataSources.ts` e inserisci i file ID
2. Apri ogni file in `src/data/transforms/` e adatta i nomi dei campi alla struttura reale del JSON
3. Non toccare nient'altro — il resto dell'app non sa nulla della struttura raw
4. Per abilitare la navigazione: `NAVIGATION_ENABLED = true` in `src/config/features.ts`
