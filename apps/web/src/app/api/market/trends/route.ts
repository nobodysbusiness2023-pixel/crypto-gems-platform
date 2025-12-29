import { NextResponse } from 'next/server'
import { cache, TTL, fetchParallel } from '@/lib/cache'

/**
 * Aggregated Trends & Heatmap Endpoint
 * Combines CoinGecko markets + Coinbase stats with 45s TTL
 * For trending coins, market breadth, winners/losers
 */

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') // 'trending', 'breadth', 'movers'
    const limit = parseInt(searchParams.get('limit') || '100')

    const cacheKey = `trends:${type || 'all'}:${limit}`

    const data = await cache.get(
      cacheKey,
      async () => {
        const results = await fetchParallel({
          // CoinGecko top coins by market cap
          marketCap: async () => {
            if (type && type !== 'breadth') return null

            const res = await fetch(
              `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${limit}&page=1&sparkline=false&price_change_percentage=24h%2C7d`,
              { signal: AbortSignal.timeout(5000) }
            )
            if (!res.ok) throw new Error('CoinGecko markets API failed')
            return await res.json()
          },

          // CoinGecko top GAINERS by price change (for trending) - FILTERED for Coinbase/Kraken only
          volume: async () => {
            if (type && type !== 'trending') return null

            // Fetch allowed coins from Coinbase/Kraken
            let allowedSymbols = new Set<string>()
            try {
              const allowedRes = await fetch('http://localhost:3002/api/allowed-coins', {
                signal: AbortSignal.timeout(5000)
              })
              if (allowedRes.ok) {
                const allowedData = await allowedRes.json()
                allowedSymbols = new Set(allowedData.symbols?.map((s: string) => s.toUpperCase()) || [])
              }
            } catch (error) {
              console.warn('[Trends] Failed to fetch allowed coins, showing all:', error)
            }

            // Fetch more coins to filter for gainers
            const res = await fetch(
              `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=volume_desc&per_page=200&page=1&sparkline=false&price_change_percentage=24h`,
              { signal: AbortSignal.timeout(5000) }
            )
            if (!res.ok) throw new Error('CoinGecko volume API failed')
            const allCoins = await res.json()

            // Filter for only POSITIVE price changes (gainers), exclude stablecoins, AND must be on Coinbase/Kraken
            const gainers = allCoins
              .filter((coin: any) => {
                const priceChange = coin.price_change_percentage_24h || 0
                const isStablecoin = ['usdt', 'usdc', 'dai', 'busd', 'tusd', 'usd', 'fdusd', 'bsc-usd', 'usd1'].includes(coin.symbol?.toLowerCase())
                const isOnExchange = allowedSymbols.size === 0 || allowedSymbols.has(coin.symbol?.toUpperCase())
                return priceChange > 0 && !isStablecoin && coin.total_volume > 100000 && isOnExchange
              })
              .sort((a: any, b: any) => b.price_change_percentage_24h - a.price_change_percentage_24h) // Sort by % gain
              .slice(0, limit)

            console.log(`[Trends] Filtered ${allCoins.length} coins to ${gainers.length} Coinbase/Kraken gainers`)
            return gainers
          },

          // Coinbase products for movers
          coinbase: async () => {
            if (type && type !== 'movers') return null

            const res = await fetch('https://api.coinbase.com/api/v3/brokerage/market/products', {
              signal: AbortSignal.timeout(5000)
            })
            if (!res.ok) throw new Error('Coinbase API failed')
            const products = await res.json()

            // Get stats for USD/USDC pairs only
            const usdPairs = products.products?.filter((p: any) =>
              (p.quote_currency_id === 'USD' || p.quote_currency_id === 'USDC') &&
              !p.base_currency_id.includes('USD')
            ) || []

            const statsPromises = usdPairs.slice(0, limit).map(async (p: any) => {
              try {
                const statsRes = await fetch(
                  `https://api.coinbase.com/api/v3/brokerage/market/products/${p.product_id}/stats`,
                  { signal: AbortSignal.timeout(3000) }
                )
                if (!statsRes.ok) return null
                const stats = await statsRes.json()
                return {
                  symbol: p.base_currency_id,
                  name: p.display_name,
                  current_price: parseFloat(stats.last || '0'),
                  price_change_percentage_24h: parseFloat(stats.price_change_percentage_24h || '0'),
                  total_volume: parseFloat(stats.volume || '0'),
                  market_cap: 0,
                }
              } catch {
                return null
              }
            })

            const stats = await Promise.all(statsPromises)
            return stats.filter(Boolean)
          },
        })

        return {
          marketCap: results.marketCap,
          volume: results.volume,
          coinbase: results.coinbase,
          timestamp: Date.now(),
          ttl: TTL.TRENDS,
        }
      },
      TTL.TRENDS,
      true
    )

    return NextResponse.json(data)
  } catch (error) {
    console.error('[Trends API] Error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch trends data', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
