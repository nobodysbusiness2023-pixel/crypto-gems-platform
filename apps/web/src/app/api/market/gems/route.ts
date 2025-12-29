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
            const res = await fetch('https://api.coinbase.com/api/v3/brokerage/market/products', {
              signal: AbortSignal.timeout(5000) // 5 second timeout
            })
            if (!res.ok) throw new Error('Coinbase API failed')
            const data = await res.json()
            const products = data.products || []

            // Filter USD pairs only (top 5)
            const usdPairs = products
              .filter((p: any) =>
                p.product_id?.endsWith('-USD') &&
                p.status === 'online' &&
                !p.is_disabled &&
                !p.base_currency_id?.includes('USD') &&
                !p.base_currency_id?.includes('USDT') &&
                !p.base_currency_id?.includes('DAI')
              )
              .map((p: any) => {
                // Products endpoint already includes price, volume, and 24h change data
                const currentPrice = parseFloat(p.price || '0')
                const priceChange24h = parseFloat(p.price_percentage_change_24h || '0')
                const volume24h = parseFloat(p.volume_24h || '0')

                // Calculate listing age in days (if view_only is false, it's newer/tradeable)
                const isNewListing = p.view_only === false && p.trading_disabled === false
                const listingBonus = isNewListing ? 10 : 0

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
                } else if (priceChange24h > 2) {
                  signals.momentum = 10
                  reasoning.push(`Positive movement: +${priceChange24h.toFixed(1)}%`)
                } else if (priceChange24h > 0) {
                  signals.momentum = 5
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
                } else if (volume24h > 100000) {
                  signals.volume = 5
                }

                // 3. Volatility Score (0-25 points)
                if (Math.abs(priceChange24h) > 20) {
                  signals.volatility = 25
                  reasoning.push(`⚡ Extreme volatility - massive moves`)
                } else if (Math.abs(priceChange24h) > 15) {
                  signals.volatility = 20
                  reasoning.push(`High volatility - big moves`)
                } else if (Math.abs(priceChange24h) > 10) {
                  signals.volatility = 15
                  reasoning.push(`Active price action`)
                } else if (Math.abs(priceChange24h) > 5) {
                  signals.volatility = 10
                  reasoning.push(`Moderate volatility`)
                } else if (Math.abs(priceChange24h) > 2) {
                  signals.volatility = 5
                }

                // 4. Potential Score (0-25 points) - Favor smaller volume (newer/smaller coins)
                if (volume24h < 1000000) {
                  signals.potential = 25
                  reasoning.push(`💎 Micro-cap gem - massive upside potential`)
                } else if (volume24h < 5000000) {
                  signals.potential = 20
                  reasoning.push(`Small cap - high growth potential`)
                } else if (volume24h < 20000000) {
                  signals.potential = 15
                  reasoning.push(`Mid-small cap opportunity`)
                } else if (volume24h < 50000000) {
                  signals.potential = 10
                  reasoning.push(`Established with room to grow`)
                } else {
                  signals.potential = 5
                }

                gemScore = Object.values(signals).reduce((sum, val) => sum + val, 0) + listingBonus

                // Add new listing badge
                if (isNewListing) {
                  reasoning.unshift(`🆕 New/Active listing - early opportunity`)
                }

                return {
                  symbol: p.base_currency_id || p.base_name,
                  name: p.display_name || `${p.base_name}/${p.quote_name}`,
                  currentPrice,
                  priceChange24h,
                  priceChange7d: 0, // Not available in products endpoint
                  volume24h,
                  marketCap: 0, // Not available in products endpoint
                  gemScore,
                  signals,
                  reasoning: reasoning.slice(0, 3), // Limit to top 3 reasons
                }
              })
              .filter((p: any) => p.currentPrice > 0 && p.volume24h > 0) // Only coins with actual data

            return usdPairs
          },
        })

        // Filter and sort by gem score
        const gems = (results.coinbase || [])
          .filter((gem: CoinbaseProduct) => gem.gemScore >= minScore)
          .sort((a: CoinbaseProduct, b: CoinbaseProduct) => b.gemScore - a.gemScore)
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
