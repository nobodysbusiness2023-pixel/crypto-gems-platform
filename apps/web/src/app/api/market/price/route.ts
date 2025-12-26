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

            // Coinbase products
            const res = await fetch('https://api.coinbase.com/api/v3/brokerage/market/products')
            if (!res.ok) throw new Error('Coinbase API failed')
            const products = await res.json()

            // Get stats for each product in parallel (batch)
            const statsPromises = products.products
              ?.slice(0, 100) // Limit to top 100
              .map(async (p: any) => {
                try {
                  const statsRes = await fetch(
                    `https://api.coinbase.com/api/v3/brokerage/market/products/${p.product_id}/stats`
                  )
                  if (!statsRes.ok) return null
                  const stats = await statsRes.json()
                  return {
                    symbol: p.base_currency_id,
                    name: p.display_name,
                    current_price: parseFloat(stats.last || '0'),
                    price_change_percentage_24h: parseFloat(stats.price_change_percentage_24h || '0'),
                    total_volume: parseFloat(stats.volume || '0'),
                    market_cap: 0, // Not provided by Coinbase
                  }
                } catch {
                  return null
                }
              }) || []

            const stats = await Promise.all(statsPromises)
            return stats.filter(Boolean)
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
