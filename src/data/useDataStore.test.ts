import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { DataStoreProvider, useDataStore } from './useDataStore'

const mockFetch = vi.fn()
vi.mock('./fetcher', () => ({
  fetchWithFallback: (...args: unknown[]) => mockFetch(...args),
}))

const ALL_CATEGORIES = ['meteo', 'molgora', 'lago', 'ariaEsterna', 'ariaInterna', 'rumore'] as const

describe('useDataStore', () => {
  beforeEach(() => {
    localStorage.clear()
    mockFetch.mockResolvedValue([])
  })

  it('initializes all 6 categories as loading', () => {
    const { result } = renderHook(() => useDataStore(), {
      wrapper: DataStoreProvider,
    })
    ALL_CATEGORIES.forEach(k => {
      expect(result.current[k].status).toBe('loading')
    })
  })

  it('moves all 6 categories to ok after fetch resolves', async () => {
    const { result } = renderHook(() => useDataStore(), {
      wrapper: DataStoreProvider,
    })
    await waitFor(() => {
      ALL_CATEGORIES.forEach(k => {
        expect(result.current[k].status).toBe('ok')
      })
    })
  })

  it('sets status to error when fetch fails and no cached data exists', async () => {
    mockFetch.mockRejectedValue(new Error('Network error'))
    const { result } = renderHook(() => useDataStore(), {
      wrapper: DataStoreProvider,
    })
    await waitFor(() => {
      expect(result.current.meteo.status).toBe('error')
    })
  })
})
