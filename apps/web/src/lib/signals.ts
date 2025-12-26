import type { MAResult, RSIResult } from './indicators'

export interface TradingSignal {
  time: number
  type: 'BUY' | 'SELL'
  price: number
  reason: string
}

/**
 * Detect buy/sell signals based on moving average crossovers and RSI
 *
 * Buy Signal: 5 EMA crosses above 14 EMA AND RSI > 45
 * Sell Signal: 5 EMA crosses below 14 EMA
 *
 * @param ema5 - 5 period EMA values
 * @param ema14 - 14 period EMA values
 * @param rsi - RSI values
 * @param prices - Price data for signal placement
 * @returns Array of trading signals
 */
export function detectTradingSignals(
  ema5: MAResult[],
  ema14: MAResult[],
  rsi: RSIResult[],
  prices: Array<{ time: number; close: number }>
): TradingSignal[] {
  const signals: TradingSignal[] = []

  if (ema5.length === 0 || ema14.length === 0 || rsi.length === 0) {
    return signals
  }

  // Build time-indexed maps for faster lookup and safety
  const ema5Map = new Map(ema5.map(e => [e.time, e]))
  const ema14Map = new Map(ema14.map(e => [e.time, e]))
  const rsiMap = new Map(rsi.map(r => [r.time, r]))
  const priceMap = new Map(prices.map(p => [p.time, p]))

  // Get sorted times that exist in all datasets
  const commonTimes = ema5
    .filter(e => ema14Map.has(e.time) && rsiMap.has(e.time) && priceMap.has(e.time))
    .map(e => e.time)
    .sort((a, b) => a - b)

  // Iterate through common times looking for crossovers
  for (let i = 1; i < commonTimes.length; i++) {
    const prevTime = commonTimes[i - 1]
    const currTime = commonTimes[i]

    const prevEma5 = ema5Map.get(prevTime)
    const currEma5 = ema5Map.get(currTime)
    const prevEma14 = ema14Map.get(prevTime)
    const currEma14 = ema14Map.get(currTime)
    const currRSI = rsiMap.get(currTime)
    const priceData = priceMap.get(currTime)

    // Safety check - make sure all data exists
    if (!prevEma5 || !currEma5 || !prevEma14 || !currEma14 || !currRSI || !priceData) {
      continue
    }

    // Detect BULLISH crossover (5 EMA crosses ABOVE 14 EMA)
    const bullishCrossover = prevEma5.value <= prevEma14.value && currEma5.value > currEma14.value

    // Detect BEARISH crossover (5 EMA crosses BELOW 14 EMA)
    const bearishCrossover = prevEma5.value >= prevEma14.value && currEma5.value < currEma14.value

    // BUY Signal: Bullish crossover AND RSI > 45
    if (bullishCrossover && currRSI.value > 45) {
      signals.push({
        time: currTime,
        type: 'BUY',
        price: priceData.close,
        reason: `5 EMA crossed above 14 EMA (RSI: ${currRSI.value.toFixed(1)})`,
      })
    }

    // SELL Signal: Bearish crossover
    if (bearishCrossover) {
      signals.push({
        time: currTime,
        type: 'SELL',
        price: priceData.close,
        reason: `5 EMA crossed below 14 EMA (RSI: ${currRSI.value.toFixed(1)})`,
      })
    }
  }

  return signals
}

/**
 * Get the latest signal from the signals array
 */
export function getLatestSignal(signals: TradingSignal[]): TradingSignal | null {
  if (signals.length === 0) return null
  return signals[signals.length - 1]
}

/**
 * Get signal color for UI display
 */
export function getSignalColor(signalType: 'BUY' | 'SELL'): string {
  return signalType === 'BUY' ? '#22c55e' : '#ef4444'
}

/**
 * Get signal text for UI display
 */
export function getSignalText(signal: TradingSignal): string {
  return `${signal.type} @ $${signal.price.toFixed(2)} - ${signal.reason}`
}
