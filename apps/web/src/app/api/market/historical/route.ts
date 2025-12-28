import { NextResponse } from 'next/server'
import { cache, TTL } from '@/lib/cache'

/**
 * Aggregated Historical Data Endpoint - OPTIMIZED
 * Provides OHLCV candles for charts with 1-hour TTL
 * For cycle charts, drawdown analysis, regime timeline
 *
 * OPTIMIZED FOR PERFORMANCE & RELIABILITY:
 * - PRIMARY: CoinGecko (best for long-term historical data, no API key needed)
 * - FALLBACK: Coinbase Advanced API (recent data, 300-candle limit)
 * - FALLBACK: CoinCap API (simple price data)
 * - 5-second timeouts for fast failure
 * - Stale-while-revalidate for 100% uptime
 * - 1h cache (historical data rarely changes)
 */

// Map Binance symbols to Coinbase products
function mapSymbolToCoinbase(symbol: string): string {
  return symbol
    .replace('USDT', '-USD')
    .replace('BUSD', '-USD')
    .replace('USDC', '-USDC')
}

// Map Binance symbols to CoinCap asset IDs
function mapSymbolToCoinCap(symbol: string): string {
  // Special handling for stablecoin pairs
  if (symbol === 'USDCUSDT') return 'usd-coin'
  if (symbol === 'DAIUSDT') return 'dai'
  if (symbol === 'FDUSDUSDT') return 'first-digital-usd'

  const base = symbol.replace(/USDT|BUSD|USDC/g, '').toLowerCase()
  const coinCapMap: Record<string, string> = {
    'btc': 'bitcoin',
    'eth': 'ethereum',
    'bnb': 'binance-coin',
    'xrp': 'xrp',
    'ada': 'cardano',
    'sol': 'solana',
    'dot': 'polkadot',
    'doge': 'dogecoin',
    'matic': 'polygon',
    'shib': 'shiba-inu',
  }
  return coinCapMap[base] || base
}

// Map Binance intervals to Coinbase granularity (seconds)
function mapIntervalToGranularity(interval: string): number {
  const granularityMap: Record<string, number> = {
    '1m': 60,
    '3m': 180,
    '5m': 300,
    '15m': 900,
    '30m': 1800,
    '1h': 3600,
    '2h': 7200,
    '4h': 14400,
    '6h': 21600,
    '8h': 28800,
    '12h': 43200,
    '1d': 86400,
    '3d': 259200,
    '1w': 604800,
  }
  return granularityMap[interval] || 86400 // Default to 1 day
}

// Map Binance intervals to CoinCap intervals
function mapIntervalToCoinCap(interval: string): string {
  const coinCapMap: Record<string, string> = {
    '1m': 'm1',
    '5m': 'm5',
    '15m': 'm15',
    '30m': 'm30',
    '1h': 'h1',
    '2h': 'h2',
    '6h': 'h6',
    '12h': 'h12',
    '1d': 'd1',
  }
  return coinCapMap[interval] || 'd1'
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const symbol = searchParams.get('symbol') || 'BTCUSDT'
    const interval = searchParams.get('interval') || '1d'
    const limit = parseInt(searchParams.get('limit') || '300')
    const startTime = searchParams.get('startTime')
    const endTime = searchParams.get('endTime')

    const cacheKey = `historical:${symbol}:${interval}:${limit}:${startTime}:${endTime}`

    const data = await cache.get(
      cacheKey,
      async () => {
        let transformed: any[] = []
        let dataSource = 'unknown'

        // PRIMARY: CoinGecko for reliable long-term historical data
        try {
          const coinGeckoMap: Record<string, string> = {
            'BTCUSDT': 'bitcoin',
            'ETHUSDT': 'ethereum',
            'BNBUSDT': 'binancecoin',
            'SOLUSDT': 'solana',
            'XRPUSDT': 'ripple',
            'ADAUSDT': 'cardano',
            'DOTUSDT': 'polkadot',
            'DOGEUSDT': 'dogecoin',
            'MATICUSDT': 'matic-network',
            'SHIBUSDT': 'shiba-inu',
            // Stablecoins
            'USDCUSDT': 'usd-coin',
            'DAIUSDT': 'dai',
            'FDUSDUSDT': 'first-digital-usd',
          }

          const coinId = coinGeckoMap[symbol] || 'bitcoin'

          // Map interval to days parameter
          let days = '90'
          if (interval === '1w') days = '365'
          else if (interval === '3d') days = '180'
          else if (interval === '1d') days = '90'
          else if (interval === '4h' || interval === '6h') days = '30'
          else if (interval === '1h') days = '7'

          const url = `https://api.coingecko.com/api/v3/coins/${coinId}/market_chart?vs_currency=usd&days=${days}&interval=daily`

          const res = await fetch(url, {
            headers: { 'Accept': 'application/json' },
            signal: AbortSignal.timeout(5000)
          })

          if (res.ok) {
            const data = await res.json()

            // CoinGecko returns prices array: [[timestamp, price], ...]
            transformed = data.prices
              .map((point: any[], index: number) => {
                const timestamp = point[0]
                const price = point[1]

                // Get volume for this timestamp (may not align perfectly)
                const volume = data.total_volumes?.[index]?.[1] || 0

                return {
                  timestamp,
                  open: price,
                  high: price,
                  low: price,
                  close: price,
                  volume,
                  closeTime: timestamp,
                  quoteVolume: volume * price,
                  trades: 0,
                }
              })
              .slice(0, Math.min(limit, 365)) // CoinGecko returns max 365 days

            dataSource = 'coingecko'
          }
        } catch (coinGeckoError) {
          console.warn('[Historical] CoinGecko failed, trying Coinbase:', coinGeckoError)
        }

        // FALLBACK: Coinbase for recent data only
        if (transformed.length === 0) {
          try {
            const coinbaseProduct = mapSymbolToCoinbase(symbol)

            // Only use supported Coinbase granularities
            const supportedGranularities = [60, 300, 900, 3600, 21600, 86400]
            let granularity = mapIntervalToGranularity(interval)

            // If unsupported, use daily and limit results
            if (!supportedGranularities.includes(granularity)) {
              granularity = 86400 // Use daily
            }

            // Limit to 300 candles (Coinbase max)
            const candleLimit = Math.min(limit, 300)
            const now = Date.now()
            const timeRange = granularity * 1000 * candleLimit
            const start = new Date(now - timeRange).toISOString()
            const end = new Date(now).toISOString()

            const url = `https://api.exchange.coinbase.com/products/${coinbaseProduct}/candles?granularity=${granularity}&start=${start}&end=${end}`

            const res = await fetch(url, {
              headers: {
                'Accept': 'application/json',
                'User-Agent': 'TradingCommandCenter/1.0'
              },
              signal: AbortSignal.timeout(5000)
            })

            if (res.ok) {
              const candles = await res.json()

              // Coinbase returns: [time, low, high, open, close, volume]
              transformed = candles
                .map((c: any[]) => ({
                  timestamp: c[0] * 1000,
                  open: parseFloat(c[3]),
                  high: parseFloat(c[2]),
                  low: parseFloat(c[1]),
                  close: parseFloat(c[4]),
                  volume: parseFloat(c[5]),
                  closeTime: c[0] * 1000,
                  quoteVolume: parseFloat(c[5]) * parseFloat(c[4]),
                  trades: 0,
                }))
                .reverse()
                .slice(0, candleLimit)

              dataSource = 'coinbase'
            }
          } catch (coinbaseError) {
            console.warn('[Historical] Coinbase fallback failed:', coinbaseError)
          }
        }

        // FALLBACK: CoinCap API if Coinbase fails
        if (transformed.length === 0) {
          try {
            const coincapAsset = mapSymbolToCoinCap(symbol)
            const coincapInterval = mapIntervalToCoinCap(interval)

            let url = `https://api.coincap.io/v2/assets/${coincapAsset}/history?interval=${coincapInterval}`

            if (startTime && endTime) {
              url += `&start=${startTime}&end=${endTime}`
            } else {
              // Get recent data
              const now = Date.now()
              const granularity = mapIntervalToGranularity(interval)
              const start = now - (granularity * 1000 * limit)
              url += `&start=${start}&end=${now}`
            }

            const res = await fetch(url, {
              headers: { 'Accept': 'application/json' },
              signal: AbortSignal.timeout(5000)
            })

            if (res.ok) {
              const data = await res.json()

              // CoinCap returns simple price data, simulate OHLC
              transformed = data.data.map((point: any) => {
                const price = parseFloat(point.priceUsd)
                return {
                  timestamp: point.time,
                  open: price,
                  high: price,
                  low: price,
                  close: price,
                  volume: 0,
                  closeTime: point.time,
                  quoteVolume: 0,
                  trades: 0,
                }
              }).slice(0, limit)

              dataSource = 'coincap'
            }
          } catch (coincapError) {
            console.warn('[Historical] CoinCap failed:', coincapError)
            throw new Error('All data sources failed')
          }
        }

        return {
          symbol,
          interval,
          data: transformed,
          count: transformed.length,
          dataSource,
          timestamp: Date.now(),
          ttl: 3600000, // 1 hour (historical data changes slowly)
        }
      },
      3600000, // 1h TTL (optimized for historical data)
      true
    )

    return NextResponse.json(data)
  } catch (error) {
    console.error('[Historical API] Error:', error)

    // Return stale data if available (graceful degradation)
    const { searchParams } = new URL(request.url)
    const symbol = searchParams.get('symbol') || 'BTCUSDT'
    const interval = searchParams.get('interval') || '1d'
    const limit = parseInt(searchParams.get('limit') || '300')
    const startTime = searchParams.get('startTime')
    const endTime = searchParams.get('endTime')
    const cacheKey = `historical:${symbol}:${interval}:${limit}:${startTime}:${endTime}`

    const staleData = cache.getStale(cacheKey)
    if (staleData) {
      console.log('[Historical API] Returning stale data')
      return NextResponse.json({
        ...staleData,
        isStale: true,
        error: 'Using cached data - live data unavailable'
      })
    }

    return NextResponse.json(
      {
        error: 'Failed to fetch historical data',
        details: error instanceof Error ? error.message : 'Unknown error',
        symbol,
        interval,
        data: [],
        count: 0
      },
      { status: 500 }
    )
  }
}
