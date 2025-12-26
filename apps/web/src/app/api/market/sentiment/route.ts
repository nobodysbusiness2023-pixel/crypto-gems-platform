import { NextResponse } from 'next/server'
import { cache, TTL, fetchParallel } from '@/lib/cache'

/**
 * Aggregated Sentiment Data Endpoint
 * Combines Fear & Greed Index + CoinGecko Global + BTC metrics with 3min TTL
 * For sentiment indicators, market stats, bull/bear signals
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
            const res = await fetch('https://api.alternative.me/fng/')
            if (!res.ok) throw new Error('Fear & Greed API failed')
            const json = await res.json()
            return json.data?.[0] || null
          },

          // CoinGecko Global Market Stats
          global: async () => {
            const res = await fetch('https://api.coingecko.com/api/v3/global')
            if (!res.ok) throw new Error('CoinGecko global API failed')
            return await res.json()
          },

          // Bitcoin 200-day price for bull/bear indicator
          btc200d: async () => {
            const res = await fetch(
              'https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=usd&days=200'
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
          },

          // Binance BTC ticker for real-time sentiment
          btcTicker: async () => {
            const res = await fetch('https://api.binance.com/api/v3/ticker/24hr?symbol=BTCUSDT')
            if (!res.ok) throw new Error('Binance BTC ticker failed')
            return await res.json()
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
    return NextResponse.json(
      { error: 'Failed to fetch sentiment data', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
