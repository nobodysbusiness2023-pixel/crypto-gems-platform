import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const url = 'https://data-api.binance.vision/api/v3/ticker/24hr'
    console.log('[Binance 24hr] Fetching:', url)

    const response = await fetch(url, {
      headers: {
        'Accept': 'application/json',
      },
    })

    console.log('[Binance 24hr] Response status:', response.status)

    if (!response.ok) {
      const errorText = await response.text()
      console.error('[Binance 24hr] Error response:', errorText)
      return NextResponse.json(
        { error: 'Failed to fetch from Binance', details: errorText },
        { status: response.status }
      )
    }

    const data = await response.json()
    console.log('[Binance 24hr] Tickers received:', data?.length || 0)

    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
      },
    })
  } catch (error) {
    console.error('[Binance 24hr] Exception:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
