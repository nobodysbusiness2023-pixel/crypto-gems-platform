import { useEffect, useRef } from 'react'
import { useTradingStore } from '@/stores/tradingStore'
import { detectTradingSignals } from '@/lib/signalDetection'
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

interface UseTradeExecutionParams {
  pair: string
  currentPrice: number
  currentIndicators: IndicatorValues
  enabled: boolean
}

/**
 * Hook to automatically execute trades based on indicator signals
 * Monitors indicator crossovers and executes buy/sell orders when conditions are met
 */
export function useTradeExecution({
  pair,
  currentPrice,
  currentIndicators,
  enabled,
}: UseTradeExecutionParams) {
  const previousIndicatorsRef = useRef<IndicatorValues>({})
  const lastExecutionTimeRef = useRef<number>(0)

  const {
    strategies,
    autoTradeEnabled,
    positions,
    executeBuy,
    executeSell,
    updatePositionPrices,
  } = useTradingStore()

  useEffect(() => {
    // Don't execute if disabled or auto-trade is off
    if (!enabled || !autoTradeEnabled) {
      previousIndicatorsRef.current = currentIndicators
      return
    }

    // Don't execute if we don't have previous indicators to compare
    if (
      !previousIndicatorsRef.current.rsi &&
      !previousIndicatorsRef.current.macd &&
      !previousIndicatorsRef.current.bb
    ) {
      previousIndicatorsRef.current = currentIndicators
      return
    }

    // Don't execute if indicators haven't changed
    if (areIndicatorsEqual(currentIndicators, previousIndicatorsRef.current)) {
      return
    }

    // Throttle executions to prevent rapid-fire trades (min 5 seconds between executions)
    const now = Date.now()
    if (now - lastExecutionTimeRef.current < 5000) {
      return
    }

    // Detect trading signals
    const signals = detectTradingSignals({
      currentIndicators,
      previousIndicators: previousIndicatorsRef.current,
      enabledStrategies: strategies.filter((s) => s.enabled),
      currentPrice,
      timestamp: now,
    })

    // Execute trades for each signal
    signals.forEach((signal) => {
      if (signal.type === 'BUY') {
        // Check if we already have a position for this strategy
        const existingPosition = positions.find(
          (p) => p.pair === pair && p.strategy === signal.strategy
        )

        if (!existingPosition) {
          console.log('🎯 BUY Signal Detected:', signal.strategy, '@', currentPrice)
          executeBuy(signal, pair, currentPrice)
          lastExecutionTimeRef.current = now
        }
      } else if (signal.type === 'SELL') {
        // Find matching position to sell
        const matchingPosition = findMatchingPosition(positions, pair, signal.strategy)

        if (matchingPosition) {
          console.log('🎯 SELL Signal Detected:', signal.strategy, '@', currentPrice)
          executeSell(matchingPosition.id, signal, currentPrice)
          lastExecutionTimeRef.current = now
        }
      }
    })

    // Store current indicators as previous for next comparison
    previousIndicatorsRef.current = currentIndicators
  }, [
    enabled,
    autoTradeEnabled,
    currentIndicators,
    currentPrice,
    pair,
    strategies,
    positions,
    executeBuy,
    executeSell,
  ])

  // Update position prices on every price change
  useEffect(() => {
    if (positions.length > 0 && currentPrice > 0) {
      updatePositionPrices(pair, currentPrice)
    }
  }, [currentPrice, pair, positions.length, updatePositionPrices])
}

/**
 * Find the matching position for a sell signal
 * Maps buy strategies to their corresponding sell strategies
 */
function findMatchingPosition(
  positions: any[],
  pair: string,
  sellStrategy: string
): any | null {
  // Strategy matching rules
  const strategyPairs: Record<string, string> = {
    RSI_OVERBOUGHT: 'RSI_OVERSOLD',
    MACD_BEARISH: 'MACD_BULLISH',
    BB_UPPER: 'BB_LOWER',
    MA_DEATH_CROSS: 'MA_GOLDEN_CROSS',
    STOCH_OVERBOUGHT: 'STOCH_OVERSOLD',
  }

  const matchingBuyStrategy = strategyPairs[sellStrategy]

  if (!matchingBuyStrategy) return null

  // Find position with matching pair and strategy
  return positions.find((p) => p.pair === pair && p.strategy === matchingBuyStrategy) || null
}

/**
 * Check if two indicator sets are equal (to avoid redundant signal detection)
 */
function areIndicatorsEqual(a: IndicatorValues, b: IndicatorValues): boolean {
  // Compare RSI
  if (a.rsi && b.rsi) {
    const aRSI = a.rsi[a.rsi.length - 1]?.value
    const bRSI = b.rsi[b.rsi.length - 1]?.value
    if (aRSI !== bRSI) return false
  }

  // Compare MACD
  if (a.macd && b.macd) {
    const aMACD = a.macd[a.macd.length - 1]
    const bMACD = b.macd[b.macd.length - 1]
    if (aMACD?.MACD !== bMACD?.MACD || aMACD?.signal !== bMACD?.signal) return false
  }

  // Compare BB
  if (a.bb && b.bb) {
    const aBB = a.bb[a.bb.length - 1]
    const bBB = b.bb[b.bb.length - 1]
    if (aBB?.upper !== bBB?.upper || aBB?.lower !== bBB?.lower) return false
  }

  // Compare EMAs
  if (a.ema50 && b.ema50) {
    const aEMA = a.ema50[a.ema50.length - 1]?.value
    const bEMA = b.ema50[b.ema50.length - 1]?.value
    if (aEMA !== bEMA) return false
  }

  // Compare Stochastic
  if (a.stoch && b.stoch) {
    const aStoch = a.stoch[a.stoch.length - 1]?.k
    const bStoch = b.stoch[b.stoch.length - 1]?.k
    if (aStoch !== bStoch) return false
  }

  return true
}
