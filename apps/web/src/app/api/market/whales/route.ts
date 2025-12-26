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
        const results = await fetchParallel({
          // Binance ticker for all pairs
          binanceTickers: async () => {
            const res = await fetch('https://api.binance.com/api/v3/ticker/24hr')
            if (!res.ok) throw new Error('Binance ticker API failed')
            return await res.json()
          },

          // All pairs for pump/dump detection
          pumpDump: async () => {
            const tickerRes = await fetch('https://api.binance.com/api/v3/ticker/24hr')
            if (!tickerRes.ok) throw new Error('Binance ticker API failed')
            const tickers = await tickerRes.json()

            // Get top 200 coins by volume (balanced between coverage and performance)
            const allCoins = tickers
              .sort((a: any, b: any) => parseFloat(b.quoteVolume) - parseFloat(a.quoteVolume))
              .slice(0, 200)

            // Get 5-min klines for each to detect rapid moves
            const klinesPromises = allCoins.map(async (ticker: any) => {
              try {
                const res = await fetch(
                  `https://api.binance.com/api/v3/klines?symbol=${ticker.symbol}&interval=5m&limit=2`
                )
                if (!res.ok) return null

                const klines = await res.json()
                if (klines.length < 2) return null

                const prevClose = parseFloat(klines[0][4])
                const currentClose = parseFloat(klines[1][4])
                const change = ((currentClose - prevClose) / prevClose) * 100

                return {
                  symbol: ticker.symbol,
                  priceChange5m: change,
                  volume24h: parseFloat(ticker.quoteVolume),
                  priceChange24h: parseFloat(ticker.priceChangePercent),
                }
              } catch {
                return null
              }
            })

            const results = await Promise.all(klinesPromises)
            return results.filter(Boolean)
          },
        })

        // Detect pumps and dumps (>3% move in 5 min)
        const pumpDumpData = results.pumpDump || []
        const pumps = pumpDumpData.filter((d: any) => d.priceChange5m > 3)
        const dumps = pumpDumpData.filter((d: any) => d.priceChange5m < -3)

        // Detect whale activity (unusual volume spikes)
        const tickers = results.binanceTickers || []
        const avgVolume = tickers.reduce((sum: number, t: any) =>
          sum + parseFloat(t.quoteVolume), 0
        ) / tickers.length

        const whaleActivity = tickers
          .filter((t: any) => parseFloat(t.quoteVolume) > avgVolume * 5)
          .map((t: any) => ({
            symbol: t.symbol,
            volume: parseFloat(t.quoteVolume),
            priceChange: parseFloat(t.priceChangePercent),
            volumeVsAvg: (parseFloat(t.quoteVolume) / avgVolume).toFixed(2) + 'x',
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
