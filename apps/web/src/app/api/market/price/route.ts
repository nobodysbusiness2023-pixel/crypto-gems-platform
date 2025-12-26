import { NextResponse } from 'next/server'
import { cache, TTL, fetchParallel } from '@/lib/cache'

/**
 * Aggregated Price & Volume Endpoint
 * Combines Binance + Coinbase data with 10s TTL
 * Returns cached data immediately, refreshes in background
 */

interface BinanceTicker {
  symbol: string
  lastPrice: string
  priceChangePercent: string
  volume: string
  quoteVolume: string
}

interface CoinbaseProduct {
  symbol: string
  name: string
  current_price: number
  price_change_percentage_24h: number
  total_volume: number
  market_cap: number
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const source = searchParams.get('source') // 'binance', 'coinbase', or 'all'
    const symbol = searchParams.get('symbol') // optional: specific symbol

    const cacheKey = `price:${source || 'all'}:${symbol || 'all'}`

    const data = await cache.get(
      cacheKey,
      async () => {
        // Fetch both APIs in parallel
        const results = await fetchParallel({
          binance: async () => {
            if (source === 'coinbase') return null

            if (symbol) {
              // Single symbol from Binance
              const res = await fetch(
                `https://api.binance.com/api/v3/ticker/24hr?symbol=${symbol}USDT`
              )
              if (!res.ok) throw new Error('Binance API failed')
              return await res.json()
            } else {
              // All tickers from Binance
              const res = await fetch('https://api.binance.com/api/v3/ticker/24hr')
              if (!res.ok) throw new Error('Binance API failed')
              return await res.json()
            }
          },
          coinbase: async () => {
            if (source === 'binance') return null

            try {
              // Coinbase products
              const res = await fetch('https://api.coinbase.com/api/v3/brokerage/market/products', {
                headers: {
                  'Accept': 'application/json',
                }
              })
              if (!res.ok) {
                console.error('[Coinbase] Products fetch failed:', res.status)
                return []
              }
              const data = await res.json()
              const products = data.products || []

              if (!products || products.length === 0) {
                console.error('[Coinbase] No products returned')
                return []
              }

              // Get stats for USD/USDC pairs only
              const usdPairs = products.filter((p: any) =>
                p.product_id?.endsWith('-USD') || p.product_id?.endsWith('-USDC')
              ).slice(0, 100)

              // Fetch stats for each product
              const statsPromises = usdPairs.map(async (p: any) => {
                try {
                  const statsRes = await fetch(
                    `https://api.coinbase.com/api/v3/brokerage/market/products/${p.product_id}/stats`,
                    {
                      headers: {
                        'Accept': 'application/json',
                      }
                    }
                  )
                  if (!statsRes.ok) return null
                  const stats = await statsRes.json()

                  // Return full product with embedded stats
                  return {
                    product_id: p.product_id,
                    product: {
                      base_currency_id: p.base_currency_id,
                      quote_currency_id: p.quote_currency_id,
                      display_name: p.display_name,
                    },
                    stats: {
                      last: stats.last,
                      volume: stats.volume,
                      price_change_percentage_24h: stats.price_change_percentage_24h,
                      high: stats.high,
                      low: stats.low,
                    }
                  }
                } catch (err) {
                  console.error(`[Coinbase] Failed to fetch stats for ${p.product_id}:`, err)
                  return null
                }
              })

              const results = await Promise.all(statsPromises)
              return results.filter(Boolean)
            } catch (err) {
              console.error('[Coinbase] Error:', err)
              return []
            }
          },
        })

        return {
          binance: results.binance,
          coinbase: results.coinbase,
          timestamp: Date.now(),
          ttl: TTL.PRICE_VOLUME,
        }
      },
      TTL.PRICE_VOLUME,
      true // Background refresh enabled
    )

    return NextResponse.json(data)
  } catch (error) {
    console.error('[Price API] Error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch price data', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
