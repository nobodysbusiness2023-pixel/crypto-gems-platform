import { NextResponse } from 'next/server'

const KRAKEN_API_BASE = 'https://api.kraken.com/0/public'

interface KrakenAssetPair {
  altname: string
  wsname: string
  base: string
  quote: string
}

export async function GET() {
  try {
    // Fetch all asset pairs from Kraken
    const response = await fetch(`${KRAKEN_API_BASE}/AssetPairs`)
    if (!response.ok) {
      throw new Error('Failed to fetch Kraken asset pairs')
    }

    const data = await response.json()

    if (data.error && data.error.length > 0) {
      throw new Error(`Kraken API error: ${data.error.join(', ')}`)
    }

    const assetPairs = data.result

    // Filter for USD and USDT pairs
    const usdPairs: string[] = []

    Object.entries(assetPairs).forEach(([key, value]: [string, any]) => {
      const pair = value as KrakenAssetPair
      // Only include USD and USDT quote currencies
      if (pair.quote === 'USD' || pair.quote === 'USDT' || pair.quote === 'ZUSD') {
        // Extract base currency symbol
        let baseSymbol = pair.base
        // Remove leading 'X' or 'Z' prefix that Kraken uses
        if (baseSymbol.startsWith('X') || baseSymbol.startsWith('Z')) {
          baseSymbol = baseSymbol.substring(1)
        }
        usdPairs.push(baseSymbol)
      }
    })

    // Remove duplicates
    const uniqueSymbols = [...new Set(usdPairs)]

    return NextResponse.json({
      symbols: uniqueSymbols,
      count: uniqueSymbols.length
    })
  } catch (error) {
    console.error('Error fetching Kraken products:', error)
    return NextResponse.json(
      { error: 'Failed to fetch Kraken products' },
      { status: 500 }
    )
  }
}
