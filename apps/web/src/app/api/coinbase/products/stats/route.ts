import { NextResponse } from 'next/server'

const COINBASE_API_BASE = 'https://api.exchange.coinbase.com'

interface CoinbaseProduct {
  id: string
  base_currency: string
  quote_currency: string
  display_name: string
  status: string
  trading_disabled: boolean
}

interface CoinbaseProductStats {
  open: string
  high: string
  low: string
  volume: string
  last: string
  volume_30day: string
}

interface ProductWithStats {
  id: string
  symbol: string
  name: string
  current_price: number
  price_change_percentage_24h: number
  total_volume: number
  market_cap: number
  last_updated: string
}

export async function GET() {
  try {
    // Fetch all products
    const productsResponse = await fetch(`${COINBASE_API_BASE}/products`)
    if (!productsResponse.ok) {
      throw new Error('Failed to fetch Coinbase products')
    }
    const allProducts: CoinbaseProduct[] = await productsResponse.json()

    // Filter for USD and USDC pairs only
    const usdPairs = allProducts.filter(
      (product) =>
        (product.quote_currency === 'USD' || product.quote_currency === 'USDC') &&
        product.status === 'online' &&
        !product.trading_disabled
    )

    // Fetch 24hr stats for each pair
    const productsWithStats: (ProductWithStats | null)[] = await Promise.all(
      usdPairs.map(async (product) => {
        try {
          const statsResponse = await fetch(`${COINBASE_API_BASE}/products/${product.id}/stats`)
          if (!statsResponse.ok) {
            throw new Error(`Failed to fetch stats for ${product.id}`)
          }
          const stats: CoinbaseProductStats = await statsResponse.json()

          const currentPrice = parseFloat(stats.last)
          const openPrice = parseFloat(stats.open)
          const priceChange24h = ((currentPrice - openPrice) / openPrice) * 100

          return {
            id: product.id.toLowerCase(),
            symbol: product.base_currency,
            name: product.display_name,
            current_price: currentPrice,
            price_change_percentage_24h: priceChange24h,
            total_volume: parseFloat(stats.volume),
            market_cap: 0, // Not available from Coinbase
            last_updated: new Date().toISOString(),
          }
        } catch (error) {
          console.error(`Error fetching stats for ${product.id}:`, error)
          return null
        }
      })
    )

    // Filter out any failed fetches and return valid products
    const validProducts = productsWithStats.filter((p): p is ProductWithStats => p !== null)

    return NextResponse.json(validProducts)
  } catch (error) {
    console.error('Error fetching Coinbase products:', error)
    return NextResponse.json(
      { error: 'Failed to fetch Coinbase products' },
      { status: 500 }
    )
  }
}
