import { NextResponse } from 'next/server'
import { cache } from '@/lib/cache'

/**
 * ATH/ATL Scanner API Endpoint
 * Fetches All-Time High and All-Time Low data for a specific coin
 * Uses CoinGecko API with 1-minute caching
 */

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const coinId = searchParams.get('id')

    if (!coinId) {
      return NextResponse.json(
        { error: 'Coin ID is required' },
        { status: 400 }
      )
    }

    const cacheKey = `ath-atl:${coinId.toLowerCase()}`

    const data = await cache.get(
      cacheKey,
      async () => {
        // Fetch coin data from CoinGecko
        const response = await fetch(
          `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${coinId}&order=market_cap_desc&per_page=1&page=1&sparkline=false&price_change_percentage=24h%2C7d%2C30d`,
          {
            headers: { 'Accept': 'application/json' },
            signal: AbortSignal.timeout(5000)
          }
        )

        if (!response.ok) {
          throw new Error('Failed to fetch coin data from CoinGecko')
        }

        const coins = await response.json()

        if (!coins || coins.length === 0) {
          throw new Error('Coin not found')
        }

        const coin = coins[0]

        return {
          id: coin.id,
          symbol: coin.symbol,
          name: coin.name,
          current_price: coin.current_price,
          ath: coin.ath,
          ath_date: coin.ath_date,
          ath_change_percentage: coin.ath_change_percentage,
          atl: coin.atl,
          atl_date: coin.atl_date,
          atl_change_percentage: coin.atl_change_percentage,
          market_cap: coin.market_cap,
          total_volume: coin.total_volume,
          price_change_percentage_24h: coin.price_change_percentage_24h || 0,
          price_change_percentage_7d: coin.price_change_percentage_7d_in_currency || 0,
          price_change_percentage_30d: coin.price_change_percentage_30d_in_currency || 0,
          image: coin.image,
          timestamp: Date.now(),
        }
      },
      60000, // 1 minute TTL
      true // Enable background refresh
    )

    return NextResponse.json(data)
  } catch (error) {
    console.error('[ATH/ATL API] Error:', error)

    return NextResponse.json(
      {
        error: 'Failed to fetch ATH/ATL data',
        details: error instanceof Error ? error.message : 'Unknown error',
        suggestion: 'Try using the exact CoinGecko coin ID (e.g., "bitcoin", "ethereum", "cardano")'
      },
      { status: 500 }
    )
  }
}
