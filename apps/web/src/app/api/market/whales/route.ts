import { NextResponse } from 'next/server'
import { cache, TTL, fetchParallel } from '@/lib/cache'

/**
 * Aggregated Whale Tracking Endpoint
 * Monitors large transactions and volume spikes with 45s TTL
 * Returns pump/dump signals and large volume moves
 */

export async function GET(request: Request) {
  try {
    const cacheKey = 'whales:all'

    const data = await cache.get(
      cacheKey,
      async () => {
        // Get Coinbase products
        const productsRes = await fetch('https://api.coinbase.com/api/v3/brokerage/market/products')
        if (!productsRes.ok) throw new Error('Coinbase products API failed')
        const productsData = await productsRes.json()
        const products = productsData.products || []

        // Get top 30 USD pairs by volume (reduced from 100 for API optimization)
        const usdPairs = products
          .filter((p: any) =>
            p.product_id?.endsWith('-USD') &&
            p.status === 'online' &&
            !p.is_disabled &&
            parseFloat(p.volume_24h || '0') > 500000 // $500K+ volume (higher threshold)
          )
          .sort((a: any, b: any) => parseFloat(b.volume_24h || '0') - parseFloat(a.volume_24h || '0'))
          .slice(0, 30) // Top 30 only to reduce API load

        // Get 5min candles for top pairs only
        const pumpDumpPromises = usdPairs.map(async (product: any) => {
          try {
            const symbol = product.product_id
            const end = Math.floor(Date.now() / 1000)
            const start = end - 600 // 10 minutes ago

            const candlesRes = await fetch(
              `https://api.coinbase.com/api/v3/brokerage/market/products/${symbol}/candles?start=${start}&end=${end}&granularity=FIVE_MINUTE`
            )

            if (!candlesRes.ok) return null
            const candlesData = await candlesRes.json()
            const candles = candlesData.candles || []

            if (candles.length < 2) return null

            // Calculate 5min change
            const current = parseFloat(candles[0].close)
            const previous = parseFloat(candles[1].close)
            const change = ((current - previous) / previous) * 100

            return {
              symbol: product.base_currency_id || symbol.split('-')[0],
              priceChange5m: change,
              volume24h: parseFloat(product.volume_24h || '0'),
              priceChange24h: parseFloat(product.price_percentage_change_24h || '0'),
            }
          } catch {
            return null
          }
        })

        const results = await Promise.all(pumpDumpPromises)
        const pumpDumpData = results.filter(Boolean)

        // Detect pumps and dumps (>3% move in 5min)
        const pumps = pumpDumpData.filter((d: any) => d.priceChange5m > 3)
        const dumps = pumpDumpData.filter((d: any) => d.priceChange5m < -3)

        // Detect whale activity (high volume coins with big moves)
        const avgVolume = products.reduce((sum: number, p: any) =>
          sum + parseFloat(p.volume_24h || '0'), 0
        ) / products.length

        const whaleActivity = products
          .filter((p: any) => parseFloat(p.volume_24h || '0') > avgVolume * 5)
          .map((p: any) => ({
            symbol: p.base_currency_id || p.product_id?.split('-')[0] || '',
            volume: parseFloat(p.volume_24h || '0'),
            priceChange: parseFloat(p.price_percentage_change_24h || '0'),
            volumeVsAvg: (parseFloat(p.volume_24h || '0') / avgVolume).toFixed(2) + 'x',
          }))
          .slice(0, 20)

        return {
          pumps: {
            count: pumps.length,
            data: pumps.slice(0, 10),
          },
          dumps: {
            count: dumps.length,
            data: dumps.slice(0, 10),
          },
          whaleActivity,
          timestamp: Date.now(),
          ttl: TTL.WHALES,
        }
      },
      TTL.WHALES,
      true
    )

    return NextResponse.json(data)
  } catch (error) {
    console.error('[Whales API] Error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch whale data', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
