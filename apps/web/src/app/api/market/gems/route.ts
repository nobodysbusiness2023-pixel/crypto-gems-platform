import { NextResponse } from 'next/server'
import { cache, TTL, fetchParallel } from '@/lib/cache'

/**
 * Aggregated Gem Scoring Endpoint
 * Combines Coinbase products + CoinGecko data with 3min TTL
 * Returns scored gems based on momentum, volume, volatility, potential
 */

interface CoinbaseProduct {
  symbol: string
  name: string
  currentPrice: number
  priceChange24h: number
  priceChange7d: number
  volume24h: number
  marketCap: number
  gemScore: number
  signals: {
    momentum: number
    volume: number
    volatility: number
    potential: number
  }
  reasoning: string[]
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const minScore = parseInt(searchParams.get('minScore') || '30')
    const limit = parseInt(searchParams.get('limit') || '10')

    const cacheKey = `gems:${minScore}:${limit}`

    const data = await cache.get(
      cacheKey,
      async () => {
        const results = await fetchParallel({
          // Coinbase products
          coinbase: async () => {
            const res = await fetch('https://api.coinbase.com/api/v3/brokerage/market/products')
            if (!res.ok) throw new Error('Coinbase API failed')
            const products = await res.json()

            // Filter USD/USDC pairs
            const usdPairs = products.products?.filter((p: any) =>
              (p.quote_currency_id === 'USD' || p.quote_currency_id === 'USDC') &&
              !p.base_currency_id.includes('USD') &&
              !p.base_currency_id.includes('USDC') &&
              !p.base_currency_id.includes('USDT') &&
              !p.base_currency_id.includes('DAI')
            ) || []

            // Get stats for each product (limit to 50 for performance)
            const statsPromises = usdPairs.slice(0, 50).map(async (p: any) => {
              try {
                const statsRes = await fetch(
                  `https://api.coinbase.com/api/v3/brokerage/market/products/${p.product_id}/stats`
                )
                if (!statsRes.ok) return null
                const stats = await statsRes.json()

                const currentPrice = parseFloat(stats.last || '0')
                const priceChange24h = parseFloat(stats.price_change_percentage_24h || '0')
                const priceChange7d = parseFloat(stats.price_change_percentage_7d || '0')
                const volume24h = parseFloat(stats.volume || '0')
                const marketCap = parseFloat(stats.market_cap || '0')

                // Gem scoring algorithm
                let gemScore = 0
                const signals = { momentum: 0, volume: 0, volatility: 0, potential: 0 }
                const reasoning: string[] = []

                // 1. Momentum Score (0-25 points)
                if (priceChange24h > 20) {
                  signals.momentum = 25
                  reasoning.push(`🚀 Explosive 24h gain: +${priceChange24h.toFixed(1)}%`)
                } else if (priceChange24h > 10) {
                  signals.momentum = 20
                  reasoning.push(`📈 Strong momentum: +${priceChange24h.toFixed(1)}%`)
                } else if (priceChange24h > 5) {
                  signals.momentum = 15
                  reasoning.push(`➕ Good uptrend: +${priceChange24h.toFixed(1)}%`)
                } else if (priceChange24h > 0) {
                  signals.momentum = 10
                  reasoning.push(`Positive movement: +${priceChange24h.toFixed(1)}%`)
                }

                // 2. Volume Score (0-25 points)
                if (volume24h > 50000000) {
                  signals.volume = 25
                  reasoning.push(`🔥 Massive volume: $${(volume24h / 1000000).toFixed(1)}M`)
                } else if (volume24h > 10000000) {
                  signals.volume = 20
                  reasoning.push(`💪 High volume`)
                } else if (volume24h > 5000000) {
                  signals.volume = 15
                  reasoning.push(`✓ Above average volume`)
                } else if (volume24h > 1000000) {
                  signals.volume = 10
                  reasoning.push(`Decent trading activity`)
                }

                // 3. Volatility Score (0-25 points)
                if (Math.abs(priceChange24h) > 15) {
                  signals.volatility = 25
                  reasoning.push(`⚡ High volatility - big moves`)
                } else if (Math.abs(priceChange24h) > 10) {
                  signals.volatility = 20
                  reasoning.push(`Active price action`)
                } else if (Math.abs(priceChange24h) > 5) {
                  signals.volatility = 15
                  reasoning.push(`Moderate volatility`)
                }

                // 4. Potential Score (0-25 points) - Based on volume as proxy for market cap
                if (volume24h < 5000000) {
                  signals.potential = 25
                  reasoning.push(`💎 Small cap - huge potential`)
                } else if (volume24h < 20000000) {
                  signals.potential = 20
                  reasoning.push(`Mid-small cap opportunity`)
                } else if (volume24h < 50000000) {
                  signals.potential = 15
                  reasoning.push(`Established but room to grow`)
                } else {
                  signals.potential = 10
                  reasoning.push(`Large cap with stability`)
                }

                gemScore = Object.values(signals).reduce((sum, val) => sum + val, 0)

                return {
                  symbol: p.base_currency_id,
                  name: p.display_name,
                  currentPrice,
                  priceChange24h,
                  priceChange7d,
                  volume24h,
                  marketCap,
                  gemScore,
                  signals,
                  reasoning,
                }
              } catch {
                return null
              }
            })

            const stats = await Promise.all(statsPromises)
            return stats.filter(Boolean) as CoinbaseProduct[]
          },
        })

        // Filter and sort by gem score
        const gems = (results.coinbase || [])
          .filter((gem) => gem.gemScore >= minScore)
          .sort((a, b) => b.gemScore - a.gemScore)
          .slice(0, limit)

        return {
          gems,
          total: gems.length,
          timestamp: Date.now(),
          ttl: TTL.GEMS,
        }
      },
      TTL.GEMS,
      true
    )

    return NextResponse.json(data)
  } catch (error) {
    console.error('[Gems API] Error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch gem data', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
