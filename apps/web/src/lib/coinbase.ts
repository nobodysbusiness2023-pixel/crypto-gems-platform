export interface CoinbasePair {
  id: string
  base_currency: string
  quote_currency: string
  display_name: string
  base_min_size: string
  base_max_size: string
  quote_increment: string
  status: string
  trading_disabled: boolean
}

export interface CoinbaseCandle {
  time: number
  low: number
  high: number
  open: number
  close: number
  volume: number
}

const COINBASE_API_BASE = 'https://api.exchange.coinbase.com'
const COINBASE_WS_URL = 'wss://ws-feed.exchange.coinbase.com'

/**
 * Fetch all available trading pairs from Coinbase
 */
export async function fetchCoinbasePairs(): Promise<CoinbasePair[]> {
  try {
    const response = await fetch(`${COINBASE_API_BASE}/products`)
    if (!response.ok) {
      throw new Error(`Failed to fetch Coinbase pairs: ${response.statusText}`)
    }
    const pairs: CoinbasePair[] = await response.json()
    return pairs
  } catch (error) {
    console.error('Error fetching Coinbase pairs:', error)
    return []
  }
}

/**
 * Fetch historical candle data for a specific product
 * @param productId - Trading pair ID (e.g., 'BTC-USD')
 * @param granularity - Candle size in seconds (60, 300, 900, 3600, 21600, 86400)
 * @param start - ISO 8601 start time (optional)
 * @param end - ISO 8601 end time (optional)
 */
export async function fetchCoinbaseCandles(
  productId: string,
  granularity: number,
  start?: string,
  end?: string
): Promise<CoinbaseCandle[]> {
  try {
    let url = `${COINBASE_API_BASE}/products/${productId}/candles?granularity=${granularity}`
    if (start) url += `&start=${start}`
    if (end) url += `&end=${end}`

    const response = await fetch(url)
    if (!response.ok) {
      throw new Error(`Failed to fetch candles: ${response.statusText}`)
    }

    const rawData: [number, number, number, number, number, number][] = await response.json()

    // Coinbase returns: [time, low, high, open, close, volume]
    const candles: CoinbaseCandle[] = rawData.map(([time, low, high, open, close, volume]) => ({
      time,
      low,
      high,
      open,
      close,
      volume,
    }))

    // Sort by time ascending (oldest first)
    return candles.sort((a, b) => a.time - b.time)
  } catch (error) {
    console.error('Error fetching Coinbase candles:', error)
    return []
  }
}

/**
 * Get granularity in seconds based on timeframe string
 * Coinbase supported granularities: 60, 300, 900, 3600, 21600, 86400
 */
export function getGranularityFromTimeframe(timeframe: string): number {
  switch (timeframe) {
    case '5m':
      return 60 // 1 minute candles
    case '15m':
      return 300 // 5 minute candles
    case '1h':
      return 900 // 15 minute candles
    case '4h':
      return 3600 // 1 hour candles
    case '1d':
      return 21600 // 6 hour candles
    default:
      return 900
  }
}

/**
 * Get start time ISO string based on timeframe
 * Fetches enough data to fill the chart (~300 candles)
 */
export function getStartTimeFromTimeframe(timeframe: string): string {
  const now = new Date()
  // Calculate how much historical data we need based on candle granularity
  // Goal: ~300 candles to fill the chart nicely
  const millisecondsAgo = {
    '5m': 300 * 60 * 1000, // 300 minutes (5 hours) - using 1min candles
    '15m': 1500 * 60 * 1000, // 1500 minutes (25 hours) - using 5min candles
    '1h': 4500 * 60 * 1000, // 4500 minutes (75 hours / ~3 days) - using 15min candles
    '4h': 300 * 60 * 60 * 1000, // 300 hours (12.5 days) - using 1hr candles
    '1d': 1800 * 60 * 60 * 1000, // 1800 hours (75 days) - using 6hr candles
  }[timeframe] || 4500 * 60 * 1000

  const startTime = new Date(now.getTime() - millisecondsAgo)
  return startTime.toISOString()
}

/**
 * Subscribe to real-time ticker updates via WebSocket
 * @param productIds - Array of product IDs to subscribe to (e.g., ['BTC-USD', 'ETH-USD'])
 * @param onTick - Callback function when receiving ticker updates
 * @returns WebSocket instance
 */
export function subscribeToCoinbaseWebSocket(
  productIds: string[],
  onTick: (data: any) => void
): WebSocket {
  const ws = new WebSocket(COINBASE_WS_URL)

  ws.onopen = () => {
    console.log('Coinbase WebSocket connected')
    const subscribeMessage = {
      type: 'subscribe',
      product_ids: productIds,
      channels: ['ticker'],
    }
    ws.send(JSON.stringify(subscribeMessage))
  }

  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data)
      if (data.type === 'ticker') {
        onTick(data)
      }
    } catch (error) {
      console.error('Error parsing WebSocket message:', error)
    }
  }

  ws.onerror = (error) => {
    console.error('Coinbase WebSocket error:', error)
  }

  ws.onclose = () => {
    console.log('Coinbase WebSocket disconnected')
  }

  return ws
}

/**
 * Get the latest ticker for a product
 */
export async function fetchCoinbaseTicker(productId: string) {
  try {
    const response = await fetch(`${COINBASE_API_BASE}/products/${productId}/ticker`)
    if (!response.ok) {
      throw new Error(`Failed to fetch ticker: ${response.statusText}`)
    }
    return await response.json()
  } catch (error) {
    console.error('Error fetching Coinbase ticker:', error)
    return null
  }
}

/**
 * Map CoinGecko coin ID to Coinbase product ID
 * This is a helper for integrating with existing CoinGecko data
 */
export function mapCoinGeckoToCoinbase(coinId: string): string {
  const mapping: Record<string, string> = {
    'bitcoin': 'BTC-USD',
    'ethereum': 'ETH-USD',
    'cardano': 'ADA-USD',
    'solana': 'SOL-USD',
    'ripple': 'XRP-USD',
    'polkadot': 'DOT-USD',
    'dogecoin': 'DOGE-USD',
    'avalanche-2': 'AVAX-USD',
    'polygon': 'MATIC-USD',
    'chainlink': 'LINK-USD',
    'litecoin': 'LTC-USD',
    'bitcoin-cash': 'BCH-USD',
    'algorand': 'ALGO-USD',
    'cosmos': 'ATOM-USD',
  }
  return mapping[coinId] || 'BTC-USD'
}
