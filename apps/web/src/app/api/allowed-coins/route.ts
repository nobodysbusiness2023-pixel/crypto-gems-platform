import { NextResponse } from 'next/server'

const COINBASE_API_BASE = 'https://api.exchange.coinbase.com'
const KRAKEN_API_BASE = 'https://api.kraken.com/0/public'

export async function GET() {
  try {
    const allowedSymbols = new Set<string>()

    // Fetch Coinbase products
    try {
      const coinbaseResponse = await fetch(`${COINBASE_API_BASE}/products`)
      if (coinbaseResponse.ok) {
        const products = await coinbaseResponse.json()
        products.forEach((product: any) => {
          if (
            (product.quote_currency === 'USD' || product.quote_currency === 'USDC') &&
            product.status === 'online' &&
            !product.trading_disabled
          ) {
            allowedSymbols.add(product.base_currency)
          }
        })
      }
    } catch (error) {
      console.error('Error fetching Coinbase products:', error)
    }

    // Fetch Kraken asset pairs
    try {
      const krakenResponse = await fetch(`${KRAKEN_API_BASE}/AssetPairs`)
      if (krakenResponse.ok) {
        const data = await krakenResponse.json()
        if (data.result) {
          Object.entries(data.result).forEach(([key, value]: [string, any]) => {
            if (value.quote === 'USD' || value.quote === 'USDT' || value.quote === 'ZUSD') {
              let baseSymbol = value.base
              // Remove leading 'X' or 'Z' prefix
              if (baseSymbol.startsWith('X') || baseSymbol.startsWith('Z')) {
                baseSymbol = baseSymbol.substring(1)
              }
              allowedSymbols.add(baseSymbol)
            }
          })
        }
      }
    } catch (error) {
      console.error('Error fetching Kraken products:', error)
    }

    const symbolsArray = Array.from(allowedSymbols).sort()

    return NextResponse.json({
      symbols: symbolsArray,
      count: symbolsArray.length,
      exchanges: ['coinbase', 'kraken']
    })
  } catch (error) {
    console.error('Error fetching allowed coins:', error)
    return NextResponse.json(
      { error: 'Failed to fetch allowed coins' },
      { status: 500 }
    )
  }
}
