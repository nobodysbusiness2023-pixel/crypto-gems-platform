import { NextResponse } from 'next/server'
import { cache, TTL, fetchParallel } from '@/lib/cache'

/**
 * Aggregated Whale Tracking Endpoint
 * Monitors large transactions and volume spikes with 45s TTL
 * Returns pump/dump signals and large volume moves
 */

export async function GET(request: Request) {
  try {
    const cacheKey = 'whales:all'

    const data = await cache.get(
      cacheKey,
      async () => {
        // Fetch top 100 coins with 1h price change data
        // Same dataset as heatmap for consistency
        const response = await fetch(
          'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=false&price_change_percentage=1h',
          {
            headers: {
              'Accept': 'application/json',
            },
          }
        )

        if (!response.ok) {
          throw new Error(`CoinGecko API failed: ${response.status}`)
        }

        const allCoins = await response.json() // 100 coins total

        // Filter for high-volume coins and map to pump/dump format
        const pumpDumpData = allCoins
          .filter((coin: any) => coin.total_volume > 100000) // $100K+ volume
          .map((coin: any) => ({
            symbol: coin.symbol.toUpperCase(),
            priceChange5m: coin.price_change_percentage_1h_in_currency || 0, // Use 1h as proxy for recent activity
            volume24h: coin.total_volume,
            priceChange24h: coin.price_change_percentage_24h || 0,
            currentPrice: coin.current_price || 0,
          }))

        // Detect pumps and dumps (>3% move in 1h)
        const pumps = pumpDumpData.filter((d: any) => d.priceChange5m > 3)
        const dumps = pumpDumpData.filter((d: any) => d.priceChange5m < -3)

        // Detect whale activity (high volume coins with big moves)
        const avgVolume = allCoins.reduce((sum: number, c: any) =>
          sum + c.total_volume, 0
        ) / allCoins.length

        const whaleActivity = allCoins
          .filter((c: any) => c.total_volume > avgVolume * 5)
          .map((c: any) => ({
            symbol: c.symbol.toUpperCase(),
            volume: c.total_volume,
            priceChange: c.price_change_percentage_24h || 0,
            volumeVsAvg: (c.total_volume / avgVolume).toFixed(2) + 'x',
          }))
          .slice(0, 20)

        return {
          pumps: {
            count: pumps.length,
            data: pumps.slice(0, 10),
          },
          dumps: {
            count: dumps.length,
            data: dumps.slice(0, 10),
          },
          whaleActivity,
          timestamp: Date.now(),
          ttl: TTL.WHALES,
        }
      },
      TTL.WHALES,
      true
    )

    return NextResponse.json(data)
  } catch (error) {
    console.error('[Whales API] Error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch whale data', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
