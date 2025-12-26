import { NextResponse } from 'next/server'
import { cache, TTL } from '@/lib/cache'

/**
 * Aggregated Historical Data Endpoint
 * Provides BTC klines, historical prices with 5min TTL
 * For cycle charts, drawdown analysis, regime timeline
 */

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const symbol = searchParams.get('symbol') || 'BTCUSDT'
    const interval = searchParams.get('interval') || '1d'
    const limit = parseInt(searchParams.get('limit') || '1000')
    const startTime = searchParams.get('startTime')
    const endTime = searchParams.get('endTime')

    const cacheKey = `historical:${symbol}:${interval}:${limit}:${startTime}:${endTime}`

    const data = await cache.get(
      cacheKey,
      async () => {
        // Build Binance klines URL
        let url = `https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=${interval}&limit=${limit}`
        if (startTime) url += `&startTime=${startTime}`
        if (endTime) url += `&endTime=${endTime}`

        const res = await fetch(url)
        if (!res.ok) throw new Error('Binance klines API failed')
        const klines = await res.json()

        // Transform to easier format
        const transformed = klines.map((k: any[]) => ({
          timestamp: k[0],
          open: parseFloat(k[1]),
          high: parseFloat(k[2]),
          low: parseFloat(k[3]),
          close: parseFloat(k[4]),
          volume: parseFloat(k[5]),
          closeTime: k[6],
          quoteVolume: parseFloat(k[7]),
          trades: k[8],
        }))

        return {
          symbol,
          interval,
          data: transformed,
          count: transformed.length,
          timestamp: Date.now(),
          ttl: TTL.HISTORICAL,
        }
      },
      TTL.HISTORICAL,
      true
    )

    return NextResponse.json(data)
  } catch (error) {
    console.error('[Historical API] Error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch historical data', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
