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
              // Coinbase products endpoint already includes price and volume data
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

              // Filter for USD/USDC pairs and transform data
              const usdPairs = products
                .filter((p: any) =>
                  (p.product_id?.endsWith('-USD') || p.product_id?.endsWith('-USDC')) &&
                  p.status === 'online' &&
                  !p.is_disabled
                )
                .slice(0, 200)
                .map((p: any) => {
                  // Products endpoint already includes the data we need
                  return {
                    product_id: p.product_id,
                    product: {
                      base_currency_id: p.base_name,
                      quote_currency_id: p.quote_name,
                      display_name: `${p.base_name}/${p.quote_name}`,
                    },
                    stats: {
                      last: p.price || '0',
                      volume: p.volume_24h || '0',
                      price_change_percentage_24h: p.price_percentage_change_24h || '0',
                      high: p.price || '0', // Estimate
                      low: p.price || '0',  // Estimate
                    }
                  }
                })

              return usdPairs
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
