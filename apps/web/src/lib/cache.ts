/**
 * Tiered caching system with TTL support
 * Serves cached data immediately and refreshes in background
 */

interface CacheEntry<T> {
  data: T
  timestamp: number
  expiresAt: number
  refreshPromise?: Promise<T>
}

class TieredCache {
  private cache = new Map<string, CacheEntry<any>>()
  private refreshing = new Set<string>()

  /**
   * Get data from cache or fetch if missing/expired
   * @param key - Cache key
   * @param fetcher - Function to fetch fresh data
   * @param ttl - Time to live in milliseconds
   * @param backgroundRefresh - If true, return stale data while refreshing in background
   */
  async get<T>(
    key: string,
    fetcher: () => Promise<T>,
    ttl: number,
    backgroundRefresh = true
  ): Promise<T> {
    const now = Date.now()
    const entry = this.cache.get(key)

    // Cache hit - data still valid
    if (entry && entry.expiresAt > now) {
      return entry.data
    }

    // Cache hit - data expired but we have stale data
    if (entry && backgroundRefresh) {
      // Return stale data immediately
      const staleData = entry.data

      // Trigger background refresh if not already refreshing
      if (!this.refreshing.has(key)) {
        this.refreshInBackground(key, fetcher, ttl)
      }

      return staleData
    }

    // Cache miss or blocking refresh needed
    return this.fetch(key, fetcher, ttl)
  }

  /**
   * Fetch fresh data and update cache
   */
  private async fetch<T>(
    key: string,
    fetcher: () => Promise<T>,
    ttl: number
  ): Promise<T> {
    try {
      const data = await fetcher()
      const now = Date.now()

      this.cache.set(key, {
        data,
        timestamp: now,
        expiresAt: now + ttl,
      })

      return data
    } catch (error) {
      // Graceful degradation: return last cached data if available
      const entry = this.cache.get(key)
      if (entry) {
        console.warn(`[Cache] API failed for ${key}, serving stale data from ${new Date(entry.timestamp).toISOString()}`)
        return entry.data
      }
      throw error
    }
  }

  /**
   * Refresh data in background without blocking
   */
  private async refreshInBackground<T>(
    key: string,
    fetcher: () => Promise<T>,
    ttl: number
  ): Promise<void> {
    if (this.refreshing.has(key)) return

    this.refreshing.add(key)

    try {
      await this.fetch(key, fetcher, ttl)
    } catch (error) {
      console.error(`[Cache] Background refresh failed for ${key}:`, error)
    } finally {
      this.refreshing.delete(key)
    }
  }

  /**
   * Invalidate specific cache entry
   */
  invalidate(key: string): void {
    this.cache.delete(key)
  }

  /**
   * Clear all cache
   */
  clear(): void {
    this.cache.clear()
    this.refreshing.clear()
  }

  /**
   * Get cache statistics
   */
  getStats() {
    return {
      size: this.cache.size,
      refreshing: this.refreshing.size,
      entries: Array.from(this.cache.entries()).map(([key, entry]) => ({
        key,
        age: Date.now() - entry.timestamp,
        expiresIn: entry.expiresAt - Date.now(),
      })),
    }
  }
}

// Singleton instance
export const cache = new TieredCache()

// TTL constants (in milliseconds)
export const TTL = {
  PRICE_VOLUME: 10000, // 10 seconds
  TRENDS: 45000, // 45 seconds
  SENTIMENT: 180000, // 3 minutes
  GEMS: 180000, // 3 minutes
  WHALES: 300000, // 5 minutes (scanning 500+ coins with CoinGecko)
  HISTORICAL: 300000, // 5 minutes (for historical data that changes slowly)
} as const

/**
 * Fetch multiple APIs in parallel
 */
export async function fetchParallel<T extends Record<string, () => Promise<any>>>(
  fetchers: T
): Promise<{ [K in keyof T]: Awaited<ReturnType<T[K]>> }> {
  const keys = Object.keys(fetchers) as Array<keyof T>
  const promises = keys.map((key) => fetchers[key]())

  const results = await Promise.allSettled(promises)

  const data = {} as any

  results.forEach((result, index) => {
    const key = keys[index]
    if (result.status === 'fulfilled') {
      data[key] = result.value
    } else {
      console.error(`[Parallel Fetch] Failed to fetch ${String(key)}:`, result.reason)
      data[key] = null
    }
  })

  return data
}
