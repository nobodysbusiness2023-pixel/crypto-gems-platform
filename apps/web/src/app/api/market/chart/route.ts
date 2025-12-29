import { NextResponse } from 'next/server'

/**
 * Chart Data API Endpoint
 * Uses CryptoCompare API for COMPLETE historical data (no time limit!)
 * Free tier provides unlimited daily/hourly historical data
 */

// Map common CoinGecko coin IDs to CryptoCompare symbols
const COIN_SYMBOL_MAP: Record<string, string> = {
  'bitcoin': 'BTC',
  'ethereum': 'ETH',
  'cardano': 'ADA',
  'solana': 'SOL',
  'ripple': 'XRP',
  'dogecoin': 'DOGE',
  'shiba-inu': 'SHIB',
  'polkadot': 'DOT',
  'avalanche-2': 'AVAX',
  'polygon': 'MATIC',
  'chainlink': 'LINK',
  'litecoin': 'LTC',
  'bitcoin-cash': 'BCH',
  'stellar': 'XLM',
  'uniswap': 'UNI',
  'cosmos': 'ATOM',
  'algorand': 'ALGO',
  'vechain': 'VET',
  'tron': 'TRX',
  'eos': 'EOS',
  'tezos': 'XTZ',
  'monero': 'XMR',
  'binancecoin': 'BNB',
  'pepe': 'PEPE',
  'floki': 'FLOKI',
  'bonk': 'BONK',
  'wif': 'WIF',
}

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

    // Try to get symbol from map first, otherwise fetch from CoinGecko
    let symbol = COIN_SYMBOL_MAP[coinId.toLowerCase()]

    if (!symbol) {
      console.log(`[Chart API] Symbol not in map, fetching from CoinGecko for ${coinId}...`)

      try {
        // Fetch coin details from CoinGecko to get the symbol
        const coinGeckoRes = await fetch(
          `https://api.coingecko.com/api/v3/coins/${coinId}`,
          {
            headers: { 'Accept': 'application/json' },
            signal: AbortSignal.timeout(5000)
          }
        )

        if (coinGeckoRes.ok) {
          const coinData = await coinGeckoRes.json()
          symbol = coinData.symbol?.toUpperCase()
          console.log(`[Chart API] Got symbol from CoinGecko: ${symbol}`)
        }
      } catch (error) {
        console.warn(`[Chart API] Failed to fetch from CoinGecko:`, error)
      }
    }

    // Fallback to using the coin ID as symbol if we couldn't get it
    if (!symbol) {
      symbol = coinId.toUpperCase()
    }

    console.log(`[Chart API] Fetching complete history for ${coinId} (${symbol})...`)

    // Fetch ALL historical daily data from CryptoCompare (no limit!)
    // Using allData=true parameter to get complete history
    const response = await fetch(
      `https://min-api.cryptocompare.com/data/v2/histoday?fsym=${symbol}&tsym=USD&allData=true`,
      {
        headers: { 'Accept': 'application/json' },
        signal: AbortSignal.timeout(8000), // 8 second timeout for larger dataset
        next: { revalidate: 300 } // Cache for 5 minutes
      }
    )

    if (!response.ok) {
      throw new Error(`CryptoCompare API error: ${response.status}`)
    }

    const data = await response.json()

    if (data.Response === 'Error') {
      throw new Error(data.Message || 'CryptoCompare API error')
    }

    // Transform CryptoCompare format to match our chart format
    // CryptoCompare returns: { time, close, high, low, open, volumefrom, volumeto }
    // We need: [[timestamp, price], ...]
    const prices = data.Data.Data.map((item: any) => [
      item.time * 1000, // Convert to milliseconds
      item.close
    ])

    const market_caps = data.Data.Data.map((item: any) => [
      item.time * 1000,
      item.volumeto // Use volumeto as proxy for market activity
    ])

    const total_volumes = data.Data.Data.map((item: any) => [
      item.time * 1000,
      item.volumefrom
    ])

    console.log(`✅ [Chart API] Successfully fetched ${prices.length} days of data for ${symbol}`)

    return NextResponse.json({
      prices,
      market_caps,
      total_volumes,
      dataPoints: prices.length,
      source: 'CryptoCompare',
      symbol
    })
  } catch (error) {
    console.error('[Chart API] Error:', error)

    return NextResponse.json(
      {
        error: 'Failed to fetch chart data',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
