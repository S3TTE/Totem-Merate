import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { AllData, CategoryData } from '../types'
import { DATA_SOURCES, driveUrl } from '../config/dataSources'
import { REFRESH_INTERVAL_MS, STALE_THRESHOLD_MS } from '../config/features'
import { fetchWithFallback } from './fetcher'
import {
  transformMeteo,
  transformMolgora,
  transformLago,
  transformAriaEsterna,
  transformAriaInterna,
  transformRumore,
} from './transforms'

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
