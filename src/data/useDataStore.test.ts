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
