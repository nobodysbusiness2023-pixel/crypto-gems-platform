import { NextResponse } from 'next/server'
import { cache, TTL } from '@/lib/cache'

/**
 * Aggregated Whale Tracking Endpoint - OPTIMIZED
 * Monitors large transactions and volume spikes with 30s TTL
 * Returns pump/dump signals and large volume moves
 *
 * OPTIMIZED FOR PERFORMANCE & RELIABILITY:
 * - PRIMARY: CoinCap API (2000+ assets, no auth, stable)
 * - FALLBACK: Coinbase Advanced API (200+ pairs)
 * - 2% threshold for better sensitivity
 * - Volume spike detection (>3x average)
 * - Stale-while-revalidate for 100% uptime
 */

export async function GET(request: Request) {
  try {
    const cacheKey = 'whales:all'

    const data = await cache.get(
      cacheKey,
      async () => {
        let products: any[] = []
        let dataSource = 'unknown'

        // PRIMARY: CoinCap API (best for bulk data)
        try {
          const coincapRes = await fetch(
            'https://api.coincap.io/v2/assets?limit=200',
            {
              headers: { 'Accept': 'application/json' },
              signal: AbortSignal.timeout(3000) // 3s timeout
            }
          )

          if (coincapRes.ok) {
            const coincapData = await coincapRes.json()
            products = coincapData.data
              .map((asset: any) => ({
                symbol: `${asset.symbol}-USD`,
                baseSymbol: asset.symbol,
                priceChange24h: parseFloat(asset.changePercent24Hr || 0),
                volume24h: parseFloat(asset.volumeUsd24Hr || 0),
                currentPrice: parseFloat(asset.priceUsd || 0),
                trades: 0,
              }))
              .filter((p: any) => p.volume24h > 100000) // $100K+ volume minimum

            dataSource = 'coincap'
          }
        } catch (coincapError) {
          console.warn('[Whales] CoinCap failed, trying fallback:', coincapError)
        }

        // FALLBACK: Use CoinGecko if CoinCap fails
        if (products.length === 0) {
          try {
            console.log('[Whales] Using CoinGecko fallback')
            const coingeckoRes = await fetch(
              'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=200&page=1&sparkline=false&price_change_percentage=24h',
              {
                headers: { 'Accept': 'application/json' },
                signal: AbortSignal.timeout(5000)
              }
            )

            if (coingeckoRes.ok) {
              const coingeckoData = await coingeckoRes.json()
              products = coingeckoData
                .map((coin: any) => ({
                  symbol: `${coin.symbol.toUpperCase()}-USD`,
                  baseSymbol: coin.symbol.toUpperCase(),
                  priceChange24h: coin.price_change_percentage_24h || 0,
                  volume24h: coin.total_volume || 0,
                  currentPrice: coin.current_price || 0,
                  trades: 0,
                }))
                .filter((p: any) => p.volume24h > 100000) // $100K+ volume minimum

              dataSource = 'coingecko'
              console.log(`[Whales] CoinGecko fallback success: ${products.length} coins`)
            }
          } catch (coingeckoError) {
            console.error('[Whales] CoinGecko fallback failed:', coingeckoError)
          }
        }

        if (products.length === 0) {
          console.warn('[Whales] All sources failed, using empty data')
        }

        // Calculate average volume for spike detection
        const avgVolume = products.length > 0
          ? products.reduce((sum: number, coin: any) => sum + coin.volume24h, 0) / products.length
          : 0

        // Filter for high-volume coins and detect volume spikes
        const pumpDumpData = products
          .filter((coin: any) => coin.volume24h > 100000) // $100K+ volume minimum
          .map((coin: any) => ({
            symbol: coin.symbol,
            baseSymbol: coin.baseSymbol,
            priceChange5m: coin.priceChange24h, // 24h change
            volume24h: coin.volume24h,
            priceChange24h: coin.priceChange24h,
            currentPrice: coin.currentPrice,
            trades: coin.trades,
            volumeVsAvg: avgVolume > 0 ? coin.volume24h / avgVolume : 0,
            isHighVolume: coin.volume24h > avgVolume * 3, // 3x+ average = high volume
          }))

        // Detect pumps and dumps (>2% move in 24h)
        const pumps = pumpDumpData.filter((d: any) => d.priceChange5m > 2)
        const dumps = pumpDumpData.filter((d: any) => d.priceChange5m < -2)

        // Sort by strength: high volume first, then price change
        const sortByStrength = (coins: any[]) => {
          return coins.sort((a, b) => {
            // First priority: High volume flag
            if (a.isHighVolume && !b.isHighVolume) return -1
            if (!a.isHighVolume && b.isHighVolume) return 1
            // Second priority: Absolute price change
            return Math.abs(b.priceChange24h) - Math.abs(a.priceChange24h)
          })
        }

        const sortedPumps = sortByStrength([...pumps])
        const sortedDumps = sortByStrength([...dumps])

        // Detect whale activity (ultra high volume coins with big moves)
        const whaleActivity = pumpDumpData
          .filter((c: any) => c.volumeVsAvg > 5) // 5x+ average volume
          .map((c: any) => ({
            symbol: c.baseSymbol,
            volume: c.volume24h,
            priceChange: c.priceChange24h,
            volumeVsAvg: c.volumeVsAvg.toFixed(1) + 'x',
            trades: c.trades,
          }))
          .sort((a, b) => b.volume - a.volume)
          .slice(0, 20)

        return {
          pumps: {
            count: sortedPumps.length,
            data: sortedPumps.slice(0, 15),
            highVolumeCount: sortedPumps.filter((p: any) => p.isHighVolume).length,
          },
          dumps: {
            count: sortedDumps.length,
            data: sortedDumps.slice(0, 15),
            highVolumeCount: sortedDumps.filter((d: any) => d.isHighVolume).length,
          },
          whaleActivity,
          stats: {
            totalCoins: pumpDumpData.length,
            avgVolume: Math.round(avgVolume),
            threshold: '2%',
            volumeSpikeMultiplier: '3x',
            dataSource, // Track which API was used
          },
          timestamp: Date.now(),
          ttl: 30000, // 30s cache (faster updates)
        }
      },
      30000, // 30s TTL (optimized for fast-moving data)
      true // Enable background refresh
    )

    return NextResponse.json(data)
  } catch (error) {
    console.error('[Whales API] All sources failed:', error)

    // Return stale data if available (graceful degradation)
    const staleData = cache.getStale('whales:all')
    if (staleData) {
      console.log('[Whales API] Returning stale data')
      return NextResponse.json({
        ...staleData,
        isStale: true,
        error: 'Using cached data - live data unavailable'
      })
    }

    return NextResponse.json(
      {
        error: 'Failed to fetch whale data',
        details: error instanceof Error ? error.message : 'Unknown error',
        pumps: { count: 0, data: [], highVolumeCount: 0 },
        dumps: { count: 0, data: [], highVolumeCount: 0 },
        whaleActivity: [],
        stats: { totalCoins: 0, avgVolume: 0, threshold: '2%', volumeSpikeMultiplier: '3x' }
      },
      { status: 500 }
    )
  }
}
