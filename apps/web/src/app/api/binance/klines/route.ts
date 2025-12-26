import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const symbol = searchParams.get('symbol') || 'BTCUSDT'
    const interval = searchParams.get('interval') || '1d'
    const startTime = searchParams.get('startTime')
    const endTime = searchParams.get('endTime')
    const limit = searchParams.get('limit') || '1000'

    const params = new URLSearchParams({
      symbol,
      interval,
      limit,
    })

    if (startTime) params.append('startTime', startTime)
    if (endTime) params.append('endTime', endTime)

    const url = `https://data-api.binance.vision/api/v3/klines?${params.toString()}`
    console.log('[Binance Klines] Fetching:', url)

    const response = await fetch(url, {
      headers: {
        'Accept': 'application/json',
      },
    })

    console.log('[Binance Klines] Response status:', response.status)

    if (!response.ok) {
      const errorText = await response.text()
      console.error('[Binance Klines] Error response:', errorText)
      return NextResponse.json(
        { error: 'Failed to fetch from Binance', details: errorText },
        { status: response.status }
      )
    }

    const data = await response.json()
    console.log('[Binance Klines] Candles received:', data?.length || 0)

    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    })
  } catch (error) {
    console.error('[Binance Klines] Exception:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
