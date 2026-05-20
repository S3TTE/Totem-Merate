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
    } as unknown as Response)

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
    } as unknown as Response)

    await fetchWithFallback('cat', 'http://example.com/file')
    const stored = JSON.parse(localStorage.getItem('totem_cache_cat') ?? '[]')
    expect(stored).toEqual(data)
  })
})
