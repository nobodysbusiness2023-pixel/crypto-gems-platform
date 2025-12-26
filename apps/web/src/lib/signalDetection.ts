import type { TradingSignal, StrategyConfig } from '@/types/trading'
import type { RSIResult, MACDResult, BBResult, MAResult, StochResult } from '@/lib/indicators'

interface IndicatorValues {
  rsi?: RSIResult[]
  macd?: MACDResult[]
  bb?: BBResult[]
  ema50?: MAResult[]
  ema200?: MAResult[]
  sma50?: MAResult[]
  sma200?: MAResult[]
  stoch?: StochResult[]
}

interface SignalDetectionParams {
  currentIndicators: IndicatorValues
  previousIndicators: IndicatorValues
  enabledStrategies: StrategyConfig[]
  currentPrice: number
  timestamp: number
}

/**
 * Detect trading signals based on indicator values and enabled strategies
 */
export function detectTradingSignals(params: SignalDetectionParams): TradingSignal[] {
  const { currentIndicators, previousIndicators, enabledStrategies, currentPrice, timestamp } = params
  const signals: TradingSignal[] = []

  for (const strategy of enabledStrategies) {
    if (!strategy.enabled) continue

    let signal: TradingSignal | null = null

    switch (strategy.id) {
      case 'RSI_OVERSOLD':
        signal = detectRSIOversold(currentIndicators.rsi, previousIndicators.rsi, currentPrice, timestamp)
        break
      case 'RSI_OVERBOUGHT':
        signal = detectRSIOverbought(currentIndicators.rsi, previousIndicators.rsi, currentPrice, timestamp)
        break
      case 'MACD_BULLISH':
        signal = detectMACDBullish(currentIndicators.macd, previousIndicators.macd, currentPrice, timestamp)
        break
      case 'MACD_BEARISH':
        signal = detectMACDBearish(currentIndicators.macd, previousIndicators.macd, currentPrice, timestamp)
        break
      case 'BB_LOWER':
        signal = detectBBLower(currentIndicators.bb, currentPrice, timestamp)
        break
      case 'BB_UPPER':
        signal = detectBBUpper(currentIndicators.bb, currentPrice, timestamp)
        break
      case 'MA_GOLDEN_CROSS':
        signal = detectGoldenCross(
          currentIndicators.ema50 || currentIndicators.sma50,
          currentIndicators.ema200 || currentIndicators.sma200,
          previousIndicators.ema50 || previousIndicators.sma50,
          previousIndicators.ema200 || previousIndicators.sma200,
          currentPrice,
          timestamp
        )
        break
      case 'MA_DEATH_CROSS':
        signal = detectDeathCross(
          currentIndicators.ema50 || currentIndicators.sma50,
          currentIndicators.ema200 || currentIndicators.sma200,
          previousIndicators.ema50 || previousIndicators.sma50,
          previousIndicators.ema200 || previousIndicators.sma200,
          currentPrice,
          timestamp
        )
        break
      case 'STOCH_OVERSOLD':
        signal = detectStochOversold(currentIndicators.stoch, previousIndicators.stoch, currentPrice, timestamp)
        break
      case 'STOCH_OVERBOUGHT':
        signal = detectStochOverbought(currentIndicators.stoch, previousIndicators.stoch, currentPrice, timestamp)
        break
    }

    if (signal) {
      signals.push(signal)
    }
  }

  return signals
}

// RSI Oversold (Buy signal)
function detectRSIOversold(
  current?: RSIResult[],
  previous?: RSIResult[],
  price: number,
  timestamp: number
): TradingSignal | null {
  if (!current || current.length === 0) return null
  if (!previous || previous.length === 0) return null

  const currentRSI = current[current.length - 1].value
  const previousRSI = previous[previous.length - 1].value

  // Buy when RSI crosses below 30 (was above, now below)
  if (previousRSI >= 30 && currentRSI < 30) {
    return {
      strategy: 'RSI_OVERSOLD',
      type: 'BUY',
      price,
      timestamp,
      reason: `RSI oversold (${currentRSI.toFixed(2)})`,
    }
  }

  return null
}

// RSI Overbought (Sell signal)
function detectRSIOverbought(
  current?: RSIResult[],
  previous?: RSIResult[],
  price: number,
  timestamp: number
): TradingSignal | null {
  if (!current || current.length === 0) return null
  if (!previous || previous.length === 0) return null

  const currentRSI = current[current.length - 1].value
  const previousRSI = previous[previous.length - 1].value

  // Sell when RSI crosses above 70 (was below, now above)
  if (previousRSI <= 70 && currentRSI > 70) {
    return {
      strategy: 'RSI_OVERBOUGHT',
      type: 'SELL',
      price,
      timestamp,
      reason: `RSI overbought (${currentRSI.toFixed(2)})`,
    }
  }

  return null
}

// MACD Bullish Crossover (Buy signal)
function detectMACDBullish(
  current?: MACDResult[],
  previous?: MACDResult[],
  price: number,
  timestamp: number
): TradingSignal | null {
  if (!current || current.length === 0) return null
  if (!previous || previous.length === 0) return null

  const currentMACD = current[current.length - 1]
  const previousMACD = previous[previous.length - 1]

  // Buy when MACD line crosses above signal line
  if (previousMACD.MACD <= previousMACD.signal && currentMACD.MACD > currentMACD.signal) {
    return {
      strategy: 'MACD_BULLISH',
      type: 'BUY',
      price,
      timestamp,
      reason: 'MACD bullish crossover',
    }
  }

  return null
}

// MACD Bearish Crossover (Sell signal)
function detectMACDBearish(
  current?: MACDResult[],
  previous?: MACDResult[],
  price: number,
  timestamp: number
): TradingSignal | null {
  if (!current || current.length === 0) return null
  if (!previous || previous.length === 0) return null

  const currentMACD = current[current.length - 1]
  const previousMACD = previous[previous.length - 1]

  // Sell when MACD line crosses below signal line
  if (previousMACD.MACD >= previousMACD.signal && currentMACD.MACD < currentMACD.signal) {
    return {
      strategy: 'MACD_BEARISH',
      type: 'SELL',
      price,
      timestamp,
      reason: 'MACD bearish crossover',
    }
  }

  return null
}

// Bollinger Bands Lower Band (Buy signal)
function detectBBLower(current?: BBResult[], price: number, timestamp: number): TradingSignal | null {
  if (!current || current.length === 0) return null

  const currentBB = current[current.length - 1]

  // Buy when price touches or goes below lower band
  if (price <= currentBB.lower * 1.005) {
    // 0.5% tolerance
    return {
      strategy: 'BB_LOWER',
      type: 'BUY',
      price,
      timestamp,
      reason: 'Price at lower Bollinger Band',
    }
  }

  return null
}

// Bollinger Bands Upper Band (Sell signal)
function detectBBUpper(current?: BBResult[], price: number, timestamp: number): TradingSignal | null {
  if (!current || current.length === 0) return null

  const currentBB = current[current.length - 1]

  // Sell when price touches or goes above upper band
  if (price >= currentBB.upper * 0.995) {
    // 0.5% tolerance
    return {
      strategy: 'BB_UPPER',
      type: 'SELL',
      price,
      timestamp,
      reason: 'Price at upper Bollinger Band',
    }
  }

  return null
}

// Golden Cross (Buy signal)
function detectGoldenCross(
  currentFast?: MAResult[],
  currentSlow?: MAResult[],
  previousFast?: MAResult[],
  previousSlow?: MAResult[],
  price: number,
  timestamp: number
): TradingSignal | null {
  if (!currentFast || !currentSlow || currentFast.length === 0 || currentSlow.length === 0) return null
  if (!previousFast || !previousSlow || previousFast.length === 0 || previousSlow.length === 0) return null

  const currentFastValue = currentFast[currentFast.length - 1].value
  const currentSlowValue = currentSlow[currentSlow.length - 1].value
  const previousFastValue = previousFast[previousFast.length - 1].value
  const previousSlowValue = previousSlow[previousSlow.length - 1].value

  // Buy when fast MA crosses above slow MA
  if (previousFastValue <= previousSlowValue && currentFastValue > currentSlowValue) {
    return {
      strategy: 'MA_GOLDEN_CROSS',
      type: 'BUY',
      price,
      timestamp,
      reason: 'Golden cross detected',
    }
  }

  return null
}

// Death Cross (Sell signal)
function detectDeathCross(
  currentFast?: MAResult[],
  currentSlow?: MAResult[],
  previousFast?: MAResult[],
  previousSlow?: MAResult[],
  price: number,
  timestamp: number
): TradingSignal | null {
  if (!currentFast || !currentSlow || currentFast.length === 0 || currentSlow.length === 0) return null
  if (!previousFast || !previousSlow || previousFast.length === 0 || previousSlow.length === 0) return null

  const currentFastValue = currentFast[currentFast.length - 1].value
  const currentSlowValue = currentSlow[currentSlow.length - 1].value
  const previousFastValue = previousFast[previousFast.length - 1].value
  const previousSlowValue = previousSlow[previousSlow.length - 1].value

  // Sell when fast MA crosses below slow MA
  if (previousFastValue >= previousSlowValue && currentFastValue < currentSlowValue) {
    return {
      strategy: 'MA_DEATH_CROSS',
      type: 'SELL',
      price,
      timestamp,
      reason: 'Death cross detected',
    }
  }

  return null
}

// Stochastic Oversold (Buy signal)
function detectStochOversold(
  current?: StochResult[],
  previous?: StochResult[],
  price: number,
  timestamp: number
): TradingSignal | null {
  if (!current || current.length === 0) return null
  if (!previous || previous.length === 0) return null

  const currentK = current[current.length - 1].k
  const previousK = previous[previous.length - 1].k

  // Buy when %K crosses below 20
  if (previousK >= 20 && currentK < 20) {
    return {
      strategy: 'STOCH_OVERSOLD',
      type: 'BUY',
      price,
      timestamp,
      reason: `Stochastic oversold (%K: ${currentK.toFixed(2)})`,
    }
  }

  return null
}

// Stochastic Overbought (Sell signal)
function detectStochOverbought(
  current?: StochResult[],
  previous?: StochResult[],
  price: number,
  timestamp: number
): TradingSignal | null {
  if (!current || current.length === 0) return null
  if (!previous || previous.length === 0) return null

  const currentK = current[current.length - 1].k
  const previousK = previous[previous.length - 1].k

  // Sell when %K crosses above 80
  if (previousK <= 80 && currentK > 80) {
    return {
      strategy: 'STOCH_OVERBOUGHT',
      type: 'SELL',
      price,
      timestamp,
      reason: `Stochastic overbought (%K: ${currentK.toFixed(2)})`,
    }
  }

  return null
}
