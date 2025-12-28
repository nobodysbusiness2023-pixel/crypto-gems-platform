import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const searchParams = request.nextUrl.searchParams
    const queryString = searchParams.toString()

    const url = `https://api.coincap.io/v2/assets/${id}/history${queryString ? `?${queryString}` : ''}`
    console.log('[CoinCap History] Fetching:', url)

    const response = await fetch(url, {
      headers: {
        'Accept': 'application/json',
      },
    })

    console.log('[CoinCap History] Response status:', response.status)

    if (!response.ok) {
      const errorText = await response.text()
      console.error('[CoinCap History] Error response:', errorText)
      return NextResponse.json(
        { error: 'Failed to fetch from CoinCap', details: errorText },
        { status: response.status }
      )
    }

    const data = await response.json()
    console.log('[CoinCap History] Data points received:', data?.data?.length || 0)

    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    })
  } catch (error) {
    console.error('[CoinCap History] Exception:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
