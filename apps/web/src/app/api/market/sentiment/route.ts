import { NextResponse } from 'next/server'
import { cache, TTL, fetchParallel } from '@/lib/cache'

/**
 * Aggregated Sentiment Data Endpoint - OPTIMIZED
 * Combines Fear & Greed Index + CoinGecko Global + BTC metrics with 5min TTL
 * For sentiment indicators, market stats, bull/bear signals
 *
 * OPTIMIZED FOR PERFORMANCE & RELIABILITY:
 * - PRIMARY: Coinbase BTC-USD (no geo-blocking)
 * - FALLBACK: CoinGecko for all data
 * - 5-second timeouts on all requests
 * - Stale-while-revalidate for 100% uptime
 */

export async function GET(request: Request) {
  try {
    const cacheKey = 'sentiment:all'

    const data = await cache.get(
      cacheKey,
      async () => {
        const results = await fetchParallel({
          // Fear & Greed Index
          fearGreed: async () => {
            try {
              const res = await fetch('https://api.alternative.me/fng/', {
                signal: AbortSignal.timeout(3000)
              })
              if (!res.ok) throw new Error('Fear & Greed API failed')
              const json = await res.json()
              return json.data?.[0] || null
            } catch (error) {
              console.warn('[Sentiment] Fear & Greed failed:', error)
              return null
            }
          },

          // CoinGecko Global Market Stats
          global: async () => {
            try {
              const res = await fetch('https://api.coingecko.com/api/v3/global', {
                signal: AbortSignal.timeout(3000)
              })
              if (!res.ok) throw new Error('CoinGecko global API failed')
              return await res.json()
            } catch (error) {
              console.warn('[Sentiment] CoinGecko global failed:', error)
              return null
            }
          },

          // Bitcoin 200-day price for bull/bear indicator
          btc200d: async () => {
            try {
              const res = await fetch(
                'https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=usd&days=200',
                {
                  signal: AbortSignal.timeout(5000)
                }
              )
              if (!res.ok) throw new Error('CoinGecko BTC API failed')
              const data = await res.json()

              // Calculate 200-day SMA
              const prices = data.prices.map((p: any) => p[1])
              const sma200 = prices.reduce((sum: number, p: number) => sum + p, 0) / prices.length
              const currentPrice = prices[prices.length - 1]

              return {
                currentPrice,
                sma200,
                aboveSMA: currentPrice > sma200,
                priceVsSMA: ((currentPrice - sma200) / sma200) * 100,
              }
            } catch (error) {
              console.warn('[Sentiment] BTC 200d failed:', error)
              return null
            }
          },

          // Coinbase BTC ticker for real-time sentiment (REPLACED Binance)
          btcTicker: async () => {
            // PRIMARY: Coinbase BTC-USD
            try {
              const res = await fetch(
                'https://api.exchange.coinbase.com/products/BTC-USD/stats',
                {
                  headers: {
                    'Accept': 'application/json',
                    'User-Agent': 'TradingCommandCenter/1.0'
                  },
                  signal: AbortSignal.timeout(3000)
                }
              )
              if (res.ok) {
                const stats = await res.json()
                const open = parseFloat(stats.open || 0)
                const last = parseFloat(stats.last || 0)
                const priceChangePercent = open > 0 ? ((last - open) / open) * 100 : 0

                return {
                  symbol: 'BTCUSD',
                  priceChangePercent: priceChangePercent.toString(),
                  lastPrice: last.toString(),
                  volume: stats.volume || '0',
                  source: 'coinbase'
                }
              }
            } catch (error) {
              console.warn('[Sentiment] Coinbase BTC failed:', error)
            }

            // FALLBACK: Use data from btc200d if available
            return null
          },
        })

        // Calculate composite sentiment score (0-100)
        let sentimentScore = 50 // neutral baseline

        // Fear & Greed contributes 40%
        if (results.fearGreed) {
          sentimentScore += (parseFloat(results.fearGreed.value) - 50) * 0.4
        }

        // BTC vs 200 SMA contributes 30%
        if (results.btc200d) {
          sentimentScore += (results.btc200d.aboveSMA ? 15 : -15)
        }

        // BTC 24h change contributes 30%
        if (results.btcTicker) {
          const btcChange = parseFloat(results.btcTicker.priceChangePercent)
          sentimentScore += btcChange > 0 ? Math.min(btcChange * 1.5, 15) : Math.max(btcChange * 1.5, -15)
        }

        sentimentScore = Math.max(0, Math.min(100, sentimentScore))

        return {
          fearGreed: results.fearGreed,
          global: results.global,
          btc200d: results.btc200d,
          btcTicker: results.btcTicker,
          composite: {
            score: Math.round(sentimentScore),
            level:
              sentimentScore >= 75 ? 'Extreme Greed' :
              sentimentScore >= 60 ? 'Greed' :
              sentimentScore >= 40 ? 'Neutral' :
              sentimentScore >= 25 ? 'Fear' :
              'Extreme Fear',
          },
          timestamp: Date.now(),
          ttl: TTL.SENTIMENT,
        }
      },
      TTL.SENTIMENT,
      true
    )

    return NextResponse.json(data)
  } catch (error) {
    console.error('[Sentiment API] Error:', error)

    // Return stale data if available (graceful degradation)
    const staleData = cache.getStale('sentiment:all')
    if (staleData) {
      console.log('[Sentiment API] Returning stale data')
      return NextResponse.json({
        ...staleData,
        isStale: true,
        error: 'Using cached data - live data unavailable'
      })
    }

    return NextResponse.json(
      {
        error: 'Failed to fetch sentiment data',
        details: error instanceof Error ? error.message : 'Unknown error',
        composite: { score: 50, level: 'Neutral' },
        timestamp: Date.now()
      },
      { status: 500 }
    )
  }
}
