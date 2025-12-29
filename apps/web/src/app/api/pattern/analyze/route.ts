import { NextResponse } from 'next/server'

/**
 * Pattern Analysis API using CryptoCompare historical data
 * Implements technical indicators: RSI, MACD, Moving Averages, Bollinger Bands
 */

// Map common coin IDs/names to CryptoCompare symbols
const COIN_SYMBOL_MAP: Record<string, string> = {
  'bitcoin': 'BTC',
  'ethereum': 'ETH',
  'shiba-inu': 'SHIB',
  'shiba': 'SHIB',
  'dogecoin': 'DOGE',
  'cardano': 'ADA',
  'solana': 'SOL',
  'ripple': 'XRP',
  'polkadot': 'DOT',
  'chainlink': 'LINK',
  'polygon': 'MATIC',
  'avalanche': 'AVAX',
  'render': 'RENDER',
  'render-token': 'RENDER',
}

interface TechnicalIndicators {
  rsi: number
  macd: { macd: number; signal: number; histogram: number }
  sma20: number
  sma50: number
  ema12: number
  ema26: number
  bollingerBands: { upper: number; middle: number; lower: number }
  currentPrice: number
}

interface PatternAnalysis {
  signal: 'STRONG_BUY' | 'BUY' | 'NEUTRAL' | 'SELL' | 'STRONG_SELL'
  confidence: number
  prediction: 'UPTREND' | 'DOWNTREND' | 'SIDEWAYS'
  indicators: TechnicalIndicators
  patterns: string[]
  reasoning: string[]
  priceTargets: { bullish: number; bearish: number }
}

// Calculate Simple Moving Average
function calculateSMA(data: number[], period: number): number {
  if (data.length < period) return data[data.length - 1] || 0
  const slice = data.slice(-period)
  return slice.reduce((sum, val) => sum + val, 0) / period
}

// Calculate Exponential Moving Average
function calculateEMA(data: number[], period: number): number {
  if (data.length === 0) return 0
  if (data.length < period) return calculateSMA(data, data.length)

  const multiplier = 2 / (period + 1)
  let ema = calculateSMA(data.slice(0, period), period)

  for (let i = period; i < data.length; i++) {
    ema = (data[i] - ema) * multiplier + ema
  }

  return ema
}

// Calculate RSI (Relative Strength Index)
function calculateRSI(prices: number[], period: number = 14): number {
  if (prices.length < period + 1) return 50 // Neutral

  const changes = []
  for (let i = 1; i < prices.length; i++) {
    changes.push(prices[i] - prices[i - 1])
  }

  const gains = changes.slice(-period).map(c => c > 0 ? c : 0)
  const losses = changes.slice(-period).map(c => c < 0 ? Math.abs(c) : 0)

  const avgGain = gains.reduce((sum, val) => sum + val, 0) / period
  const avgLoss = losses.reduce((sum, val) => sum + val, 0) / period

  if (avgLoss === 0) return 100
  const rs = avgGain / avgLoss
  return 100 - (100 / (1 + rs))
}

// Calculate MACD
function calculateMACD(prices: number[]): { macd: number; signal: number; histogram: number } {
  const ema12 = calculateEMA(prices, 12)
  const ema26 = calculateEMA(prices, 26)
  const macd = ema12 - ema26

  // Calculate signal line (9-day EMA of MACD)
  const macdLine: number[] = []
  for (let i = 26; i <= prices.length; i++) {
    const slice = prices.slice(0, i)
    const e12 = calculateEMA(slice, 12)
    const e26 = calculateEMA(slice, 26)
    macdLine.push(e12 - e26)
  }

  const signal = calculateEMA(macdLine, 9)
  const histogram = macd - signal

  return { macd, signal, histogram }
}

// Calculate Bollinger Bands
function calculateBollingerBands(prices: number[], period: number = 20): {upper: number; middle: number; lower: number} {
  const sma = calculateSMA(prices, period)
  const slice = prices.slice(-period)

  // Calculate standard deviation
  const squaredDiffs = slice.map(price => Math.pow(price - sma, 2))
  const variance = squaredDiffs.reduce((sum, val) => sum + val, 0) / period
  const stdDev = Math.sqrt(variance)

  return {
    upper: sma + (stdDev * 2),
    middle: sma,
    lower: sma - (stdDev * 2)
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    let rawSymbol = searchParams.get('symbol')

    if (!rawSymbol) {
      return NextResponse.json(
        { error: 'Symbol is required' },
        { status: 400 }
      )
    }

    // Try to get symbol from map first
    let symbol = COIN_SYMBOL_MAP[rawSymbol.toLowerCase()]

    // If not in map, try fetching from CoinGecko
    if (!symbol) {
      try {
        console.log(`[Pattern Analysis] Symbol not in map, fetching from CoinGecko for ${rawSymbol}...`)

        const coinGeckoRes = await fetch(
          `https://api.coingecko.com/api/v3/coins/${rawSymbol.toLowerCase()}`,
          {
            headers: { 'Accept': 'application/json' },
            signal: AbortSignal.timeout(5000)
          }
        )

        if (coinGeckoRes.ok) {
          const coinData = await coinGeckoRes.json()
          symbol = coinData.symbol?.toUpperCase()
          console.log(`[Pattern Analysis] Got symbol from CoinGecko: ${symbol}`)
        }
      } catch (error) {
        console.warn(`[Pattern Analysis] Failed to fetch from CoinGecko:`, error)
      }
    }

    // Fallback to using raw symbol uppercase
    if (!symbol) {
      symbol = rawSymbol.toUpperCase()
    }

    console.log(`[Pattern Analysis] Analyzing ${symbol}...`)

    // Fetch historical data from CryptoCompare
    const response = await fetch(
      `https://min-api.cryptocompare.com/data/v2/histoday?fsym=${symbol}&tsym=USD&limit=200`,
      {
        headers: { 'Accept': 'application/json' },
        signal: AbortSignal.timeout(8000), // 8 second timeout
        next: { revalidate: 300 } // Cache for 5 minutes
      }
    )

    if (!response.ok) {
      throw new Error(`CryptoCompare API error: ${response.status}`)
    }

    const data = await response.json()

    if (data.Response === 'Error') {
      throw new Error(data.Message || 'Failed to fetch data')
    }

    const historicalData = data.Data.Data
    const closePrices = historicalData.map((item: any) => item.close)
    const volumes = historicalData.map((item: any) => item.volumefrom)
    const currentPrice = closePrices[closePrices.length - 1]

    // Calculate all technical indicators
    const rsi = calculateRSI(closePrices)
    const macd = calculateMACD(closePrices)
    const sma20 = calculateSMA(closePrices, 20)
    const sma50 = calculateSMA(closePrices, 50)
    const ema12 = calculateEMA(closePrices, 12)
    const ema26 = calculateEMA(closePrices, 26)
    const bollingerBands = calculateBollingerBands(closePrices)

    const indicators: TechnicalIndicators = {
      rsi,
      macd,
      sma20,
      sma50,
      ema12,
      ema26,
      bollingerBands,
      currentPrice
    }

    // Analyze patterns and generate signals
    let score = 0
    const patterns: string[] = []
    const reasoning: string[] = []

    // RSI Analysis
    if (rsi < 30) {
      score += 25
      patterns.push('RSI Oversold')
      reasoning.push(`RSI at ${rsi.toFixed(1)} indicates oversold conditions - potential bounce`)
    } else if (rsi > 70) {
      score -= 25
      patterns.push('RSI Overbought')
      reasoning.push(`RSI at ${rsi.toFixed(1)} indicates overbought conditions - potential pullback`)
    } else if (rsi > 50 && rsi < 65) {
      score += 10
      reasoning.push(`RSI at ${rsi.toFixed(1)} shows healthy bullish momentum`)
    }

    // MACD Analysis
    if (macd.histogram > 0) {
      score += 20
      patterns.push('MACD Bullish')
      reasoning.push('MACD histogram positive - bullish momentum building')
    } else {
      score -= 10
      patterns.push('MACD Bearish')
      reasoning.push('MACD histogram negative - bearish pressure')
    }

    if (macd.macd > macd.signal) {
      score += 15
      reasoning.push('MACD above signal line - bullish crossover signal')
    }

    // Moving Average Analysis
    if (currentPrice > sma20 && currentPrice > sma50) {
      score += 25
      patterns.push('Price Above MAs')
      reasoning.push(`Price above both SMA20 ($${sma20.toFixed(2)}) and SMA50 ($${sma50.toFixed(2)}) - strong uptrend`)
    } else if (currentPrice < sma20 && currentPrice < sma50) {
      score -= 20
      patterns.push('Price Below MAs')
      reasoning.push('Price below key moving averages - downtrend confirmed')
    }

    if (sma20 > sma50) {
      score += 15
      patterns.push('Golden Cross Formation')
      reasoning.push('SMA20 above SMA50 - bullish trend structure')
    } else {
      score -= 10
      patterns.push('Death Cross Formation')
      reasoning.push('SMA20 below SMA50 - bearish trend structure')
    }

    // Bollinger Bands Analysis
    const bbPercentage = ((currentPrice - bollingerBands.lower) / (bollingerBands.upper - bollingerBands.lower)) * 100

    if (currentPrice < bollingerBands.lower) {
      score += 20
      patterns.push('BB Oversold')
      reasoning.push('Price below lower Bollinger Band - oversold, bounce likely')
    } else if (currentPrice > bollingerBands.upper) {
      score -= 15
      patterns.push('BB Overbought')
      reasoning.push('Price above upper Bollinger Band - overbought, pullback likely')
    }

    // Volume Analysis
    const avgVolume = calculateSMA(volumes, 20)
    const currentVolume = volumes[volumes.length - 1]

    if (currentVolume > avgVolume * 1.5) {
      score += 15
      patterns.push('High Volume Breakout')
      reasoning.push(`Volume 50%+ above average - strong conviction in move`)
    }

    // Trend Analysis
    const recentPrices = closePrices.slice(-10)
    const priceChange = ((recentPrices[recentPrices.length - 1] - recentPrices[0]) / recentPrices[0]) * 100

    if (priceChange > 5) {
      score += 15
      patterns.push('Strong Uptrend')
      reasoning.push(`Recent 10-day gain of ${priceChange.toFixed(1)}% confirms upward momentum`)
    } else if (priceChange < -5) {
      score -= 15
      patterns.push('Strong Downtrend')
      reasoning.push(`Recent 10-day loss of ${priceChange.toFixed(1)}% confirms downward pressure`)
    }

    // Determine Signal
    let signal: PatternAnalysis['signal'] = 'NEUTRAL'
    if (score > 60) signal = 'STRONG_BUY'
    else if (score > 30) signal = 'BUY'
    else if (score < -30) signal = 'SELL'
    else if (score < -60) signal = 'STRONG_SELL'

    // Determine Prediction
    let prediction: PatternAnalysis['prediction'] = 'SIDEWAYS'
    if (score > 40) prediction = 'UPTREND'
    else if (score < -20) prediction = 'DOWNTREND'

    // Calculate confidence
    const confidence = Math.min(95, Math.abs(score))

    // Calculate price targets
    const volatility = (bollingerBands.upper - bollingerBands.lower) / currentPrice
    const priceTargets = {
      bullish: currentPrice * (1 + volatility * 1.5),
      bearish: currentPrice * (1 - volatility * 1.2)
    }

    const analysis: PatternAnalysis = {
      signal,
      confidence,
      prediction,
      indicators,
      patterns,
      reasoning,
      priceTargets
    }

    console.log(`✅ [Pattern Analysis] ${symbol}: ${signal} (${confidence}% confidence)`)

    return NextResponse.json(analysis)

  } catch (error) {
    console.error('[Pattern Analysis] Error:', error)

    return NextResponse.json(
      {
        error: 'Failed to analyze pattern',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
