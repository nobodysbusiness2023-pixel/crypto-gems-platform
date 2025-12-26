import {
  RSI,
  MACD,
  EMA,
  SMA,
  BollingerBands,
  Stochastic,
  ADX,
  ATR,
  OBV,
  CCI,
  WilliamsR,
} from 'technicalindicators'

export type IndicatorType = 'RSI' | 'MACD' | 'EMA' | 'SMA' | 'BB' | 'STOCH' | 'ADX' | 'ATR' | 'OBV' | 'CCI' | 'WR'

export interface IndicatorConfig {
  type: IndicatorType
  period?: number
  enabled: boolean
  color?: string
  fastPeriod?: number
  slowPeriod?: number
  signalPeriod?: number
  stdDev?: number
}

export interface RSIResult {
  time: number
  value: number
}

export interface MACDResult {
  time: number
  MACD: number
  signal: number
  histogram: number
}

export interface MAResult {
  time: number
  value: number
}

export interface BBResult {
  time: number
  upper: number
  middle: number
  lower: number
}

export interface StochResult {
  time: number
  k: number
  d: number
}

export interface ADXResult {
  time: number
  adx: number
  pdi: number
  mdi: number
}

export interface ATRResult {
  time: number
  value: number
}

export interface OBVResult {
  time: number
  value: number
}

export interface CCIResult {
  time: number
  value: number
}

export interface WRResult {
  time: number
  value: number
}

/**
 * Calculate RSI (Relative Strength Index)
 * @param closes - Array of closing prices
 * @param period - RSI period (default: 14)
 * @param times - Array of timestamps matching closes
 * @returns Array of RSI values with timestamps
 */
export function calculateRSI(
  closes: number[],
  times: number[],
  period = 14
): RSIResult[] {
  if (closes.length < period) {
    return []
  }

  const rsiValues = RSI.calculate({
    values: closes,
    period,
  })

  // RSI calculation loses first (period) values
  return rsiValues.map((value, index) => ({
    time: times[index + period],
    value: value || 0,
  }))
}

/**
 * Calculate MACD (Moving Average Convergence Divergence)
 * @param closes - Array of closing prices
 * @param times - Array of timestamps
 * @param fastPeriod - Fast EMA period (default: 12)
 * @param slowPeriod - Slow EMA period (default: 26)
 * @param signalPeriod - Signal line period (default: 9)
 * @returns Array of MACD values with timestamps
 */
export function calculateMACD(
  closes: number[],
  times: number[],
  fastPeriod = 12,
  slowPeriod = 26,
  signalPeriod = 9
): MACDResult[] {
  if (closes.length < slowPeriod + signalPeriod) {
    return []
  }

  const macdValues = MACD.calculate({
    values: closes,
    fastPeriod,
    slowPeriod,
    signalPeriod,
    SimpleMAOscillator: false,
    SimpleMASignal: false,
  })

  const startIndex = slowPeriod + signalPeriod - 1

  return macdValues.map((value, index) => ({
    time: times[index + startIndex],
    MACD: value.MACD || 0,
    signal: value.signal || 0,
    histogram: value.histogram || 0,
  }))
}

/**
 * Calculate EMA (Exponential Moving Average)
 * @param closes - Array of closing prices
 * @param times - Array of timestamps
 * @param period - EMA period (default: 20)
 * @returns Array of EMA values with timestamps
 */
export function calculateEMA(
  closes: number[],
  times: number[],
  period = 20
): MAResult[] {
  if (closes.length < period) {
    return []
  }

  const emaValues = EMA.calculate({
    values: closes,
    period,
  })

  return emaValues.map((value, index) => ({
    time: times[index + period - 1],
    value: value || 0,
  }))
}

/**
 * Calculate SMA (Simple Moving Average)
 * @param closes - Array of closing prices
 * @param times - Array of timestamps
 * @param period - SMA period (default: 50)
 * @returns Array of SMA values with timestamps
 */
export function calculateSMA(
  closes: number[],
  times: number[],
  period = 50
): MAResult[] {
  if (closes.length < period) {
    return []
  }

  const smaValues = SMA.calculate({
    values: closes,
    period,
  })

  return smaValues.map((value, index) => ({
    time: times[index + period - 1],
    value: value || 0,
  }))
}

/**
 * Calculate Bollinger Bands
 * @param closes - Array of closing prices
 * @param times - Array of timestamps
 * @param period - Period for moving average (default: 20)
 * @param stdDev - Standard deviation multiplier (default: 2)
 * @returns Array of Bollinger Band values with timestamps
 */
export function calculateBollingerBands(
  closes: number[],
  times: number[],
  period = 20,
  stdDev = 2
): BBResult[] {
  if (closes.length < period) {
    return []
  }

  const bbValues = BollingerBands.calculate({
    values: closes,
    period,
    stdDev,
  })

  return bbValues.map((value, index) => ({
    time: times[index + period - 1],
    upper: value.upper || 0,
    middle: value.middle || 0,
    lower: value.lower || 0,
  }))
}

/**
 * Calculate Stochastic Oscillator
 * @param highs - Array of high prices
 * @param lows - Array of low prices
 * @param closes - Array of closing prices
 * @param times - Array of timestamps
 * @param period - %K period (default: 14)
 * @param signalPeriod - %D period (default: 3)
 * @returns Array of Stochastic values with timestamps
 */
export function calculateStochastic(
  highs: number[],
  lows: number[],
  closes: number[],
  times: number[],
  period = 14,
  signalPeriod = 3
): StochResult[] {
  if (closes.length < period + signalPeriod) {
    return []
  }

  const stochValues = Stochastic.calculate({
    high: highs,
    low: lows,
    close: closes,
    period,
    signalPeriod,
  })

  const startIndex = period + signalPeriod - 1

  return stochValues.map((value, index) => ({
    time: times[index + startIndex],
    k: value.k || 0,
    d: value.d || 0,
  }))
}

/**
 * Calculate ADX (Average Directional Index)
 * Measures trend strength (0-100). Above 25 = strong trend, below 20 = weak trend
 */
export function calculateADX(
  highs: number[],
  lows: number[],
  closes: number[],
  times: number[],
  period = 14
): ADXResult[] {
  const adxInput = {
    high: highs,
    low: lows,
    close: closes,
    period,
  }

  const adxResults = ADX.calculate(adxInput)
  return adxResults.map((result, index) => ({
    time: times[index + period],
    adx: result.adx || 0,
    pdi: result.pdi || 0,
    mdi: result.mdi || 0,
  }))
}

/**
 * Calculate ATR (Average True Range)
 * Measures market volatility. Higher values = more volatile
 */
export function calculateATR(
  highs: number[],
  lows: number[],
  closes: number[],
  times: number[],
  period = 14
): ATRResult[] {
  const atrInput = {
    high: highs,
    low: lows,
    close: closes,
    period,
  }

  const atrResults = ATR.calculate(atrInput)
  return atrResults.map((result, index) => ({
    time: times[index + period - 1],
    value: result || 0,
  }))
}

/**
 * Calculate OBV (On Balance Volume)
 * Volume-based indicator. Rising OBV = buying pressure, falling = selling pressure
 */
export function calculateOBV(
  closes: number[],
  volumes: number[],
  times: number[]
): OBVResult[] {
  const obvInput = {
    close: closes,
    volume: volumes,
  }

  const obvResults = OBV.calculate(obvInput)
  return obvResults.map((result, index) => ({
    time: times[index],
    value: result || 0,
  }))
}

/**
 * Calculate CCI (Commodity Channel Index)
 * Momentum indicator. Above +100 = overbought, below -100 = oversold
 */
export function calculateCCI(
  highs: number[],
  lows: number[],
  closes: number[],
  times: number[],
  period = 20
): CCIResult[] {
  const cciInput = {
    high: highs,
    low: lows,
    close: closes,
    period,
  }

  const cciResults = CCI.calculate(cciInput)
  return cciResults.map((result, index) => ({
    time: times[index + period - 1],
    value: result || 0,
  }))
}

/**
 * Calculate Williams %R
 * Momentum indicator. Above -20 = overbought, below -80 = oversold
 */
export function calculateWilliamsR(
  highs: number[],
  lows: number[],
  closes: number[],
  times: number[],
  period = 14
): WRResult[] {
  const wrInput = {
    high: highs,
    low: lows,
    close: closes,
    period,
  }

  const wrResults = WilliamsR.calculate(wrInput)
  return wrResults.map((result, index) => ({
    time: times[index + period - 1],
    value: result || 0,
  }))
}

/**
 * Calculate all indicators for a dataset
 * @param candles - Array of candle data
 * @param configs - Array of indicator configurations
 * @returns Object containing all calculated indicators
 */
export function calculateAllIndicators(
  candles: Array<{ time: number; high: number; low: number; close: number; volume: number }>,
  configs: IndicatorConfig[]
) {
  const times = candles.map((c) => c.time)
  const closes = candles.map((c) => c.close)
  const highs = candles.map((c) => c.high)
  const lows = candles.map((c) => c.low)
  const volumes = candles.map((c) => c.volume)

  const results: Record<string, any> = {}

  for (const config of configs) {
    if (!config.enabled) continue

    const key = `${config.type}_${config.period || 'default'}`

    switch (config.type) {
      case 'RSI':
        results[key] = calculateRSI(closes, times, config.period || 14)
        break
      case 'MACD':
        results[key] = calculateMACD(
          closes,
          times,
          config.fastPeriod || 12,
          config.slowPeriod || 26,
          config.signalPeriod || 9
        )
        break
      case 'EMA':
        results[key] = calculateEMA(closes, times, config.period || 20)
        break
      case 'SMA':
        results[key] = calculateSMA(closes, times, config.period || 50)
        break
      case 'BB':
        results[key] = calculateBollingerBands(
          closes,
          times,
          config.period || 20,
          config.stdDev || 2
        )
        break
      case 'STOCH':
        results[key] = calculateStochastic(
          highs,
          lows,
          closes,
          times,
          config.period || 14,
          config.signalPeriod || 3
        )
        break
      case 'ADX':
        results[key] = calculateADX(highs, lows, closes, times, config.period || 14)
        break
      case 'ATR':
        results[key] = calculateATR(highs, lows, closes, times, config.period || 14)
        break
      case 'OBV':
        results[key] = calculateOBV(closes, volumes, times)
        break
      case 'CCI':
        results[key] = calculateCCI(highs, lows, closes, times, config.period || 20)
        break
      case 'WR':
        results[key] = calculateWilliamsR(highs, lows, closes, times, config.period || 14)
        break
    }
  }

  return results
}

/**
 * Get default indicator configurations
 */
export function getDefaultIndicators(): IndicatorConfig[] {
  return [
    { type: 'RSI', period: 14, enabled: false, color: '#9333ea' },
    {
      type: 'MACD',
      fastPeriod: 12,
      slowPeriod: 26,
      signalPeriod: 9,
      enabled: false,
      color: '#3b82f6',
    },
    // Moving Averages
    { type: 'EMA', period: 5, enabled: false, color: '#00ffff' },
    { type: 'EMA', period: 14, enabled: false, color: '#ff00ff' },
    { type: 'SMA', period: 20, enabled: false, color: '#22c55e' },
    { type: 'SMA', period: 200, enabled: false, color: '#ef4444' },
    // Other moving averages (optional)
    { type: 'EMA', period: 20, enabled: false, color: '#22c55e' },
    { type: 'EMA', period: 50, enabled: false, color: '#eab308' },
    { type: 'EMA', period: 200, enabled: false, color: '#ef4444' },
    { type: 'SMA', period: 50, enabled: false, color: '#f97316' },
    { type: 'BB', period: 20, stdDev: 2, enabled: false, color: '#06b6d4' },
    {
      type: 'STOCH',
      period: 14,
      signalPeriod: 3,
      enabled: false,
      color: '#a855f7',
    },
    { type: 'ADX', period: 14, enabled: false, color: '#f59e0b' },
    { type: 'ATR', period: 14, enabled: false, color: '#10b981' },
    { type: 'OBV', enabled: false, color: '#8b5cf6' },
    { type: 'CCI', period: 20, enabled: false, color: '#ec4899' },
    { type: 'WR', period: 14, enabled: false, color: '#14b8a6' },
  ]
}
