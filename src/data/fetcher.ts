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
