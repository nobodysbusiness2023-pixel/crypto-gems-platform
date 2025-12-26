import { NextResponse } from 'next/server'

const COINBASE_API_BASE = 'https://api.exchange.coinbase.com'

interface CoinbaseProduct {
  id: string
  base_currency: string
  quote_currency: string
  display_name: string
  status: string
  trading_disabled: boolean
  base_min_size: string
  base_max_size: string
  quote_increment: string
}

interface CoinbaseProductStats {
  open: string
  high: string
  low: string
  volume: string
  last: string
  volume_30day: string
}

interface CoinbaseTicker {
  trade_id: number
  price: string
  size: string
  time: string
  bid: string
  ask: string
  volume: string
}

interface DetailedProductInfo {
  product: CoinbaseProduct
  stats: CoinbaseProductStats
  ticker: CoinbaseTicker
  price_change_24h: number
  price_change_percentage_24h: number
  high_24h: number
  low_24h: number
  current_price: number
  volume_24h: number
  volume_30d: number
  spread: number
  spread_percentage: number
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const productId = id.toUpperCase()

    // Fetch product details
    const productResponse = await fetch(`${COINBASE_API_BASE}/products/${productId}`)
    if (!productResponse.ok) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      )
    }
    const product: CoinbaseProduct = await productResponse.json()

    // Fetch 24hr stats
    const statsResponse = await fetch(`${COINBASE_API_BASE}/products/${productId}/stats`)
    if (!statsResponse.ok) {
      throw new Error('Failed to fetch product stats')
    }
    const stats: CoinbaseProductStats = await statsResponse.json()

    // Fetch current ticker
    const tickerResponse = await fetch(`${COINBASE_API_BASE}/products/${productId}/ticker`)
    if (!tickerResponse.ok) {
      throw new Error('Failed to fetch ticker')
    }
    const ticker: CoinbaseTicker = await tickerResponse.json()

    // Calculate metrics
    const currentPrice = parseFloat(stats.last)
    const openPrice = parseFloat(stats.open)
    const priceChange24h = currentPrice - openPrice
    const priceChangePercentage24h = ((currentPrice - openPrice) / openPrice) * 100
    const high24h = parseFloat(stats.high)
    const low24h = parseFloat(stats.low)
    const volume24h = parseFloat(stats.volume)
    const volume30d = parseFloat(stats.volume_30day)
    const bid = parseFloat(ticker.bid)
    const ask = parseFloat(ticker.ask)
    const spread = ask - bid
    const spreadPercentage = (spread / bid) * 100

    const detailedInfo: DetailedProductInfo = {
      product,
      stats,
      ticker,
      price_change_24h: priceChange24h,
      price_change_percentage_24h: priceChangePercentage24h,
      high_24h: high24h,
      low_24h: low24h,
      current_price: currentPrice,
      volume_24h: volume24h,
      volume_30d: volume30d,
      spread,
      spread_percentage: spreadPercentage,
    }

    return NextResponse.json(detailedInfo)
  } catch (error) {
    console.error('Error fetching Coinbase product details:', error)
    return NextResponse.json(
      { error: 'Failed to fetch product details' },
      { status: 500 }
    )
  }
}
