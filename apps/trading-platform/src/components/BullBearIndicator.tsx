'use client'

import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'

interface FearGreedData {
  data?: Array<{
    value: string
    value_classification: string
  }>
}

export default function BullBearIndicator() {
  // Fetch Fear & Greed Index
  const { data: fearGreedData, isLoading } = useQuery<FearGreedData>({
    queryKey: ['fear-greed'],
    queryFn: async () => {
      const response = await fetch('https://api.alternative.me/fng/')
      if (!response.ok) throw new Error('Failed to fetch Fear & Greed')
      return response.json()
    },
    refetchInterval: 300000, // 5 minutes
    staleTime: 300000,
  })

  // Fetch Bitcoin price for 200 EMA comparison
  const { data: btcData } = useQuery({
    queryKey: ['btc-price-history'],
    queryFn: async () => {
      const response = await fetch(
        '/api/coingecko/coins/bitcoin/market_chart?vs_currency=usd&days=200'
      )
      if (!response.ok) throw new Error('Failed to fetch BTC data')
      return response.json()
    },
    refetchInterval: 600000, // 10 minutes
    staleTime: 600000,
  })

  // Calculate market sentiment
  const sentiment = useMemo(() => {
    if (!fearGreedData?.data?.[0] || !btcData?.prices) {
      return {
        current: 'NEUTRAL' as const,
        confidence: 0,
        signals: {
          fearGreed: 50,
          emaPosition: 'NEUTRAL' as const,
          classification: 'Loading...',
        },
      }
    }

    const fearGreedValue = parseInt(fearGreedData.data[0].value)
    const fearGreedClass = fearGreedData.data[0].value_classification

    // Calculate 200 EMA
    const prices = btcData.prices.map((p: [number, number]) => p[1])
    const currentPrice = prices[prices.length - 1]
    const ema200 = prices.slice(-200).reduce((sum: number, val: number) => sum + val, 0) / 200

    const emaPosition = currentPrice > ema200 ? 'ABOVE' : 'BELOW'

    // Calculate overall sentiment
    let totalScore = 0
    const signals = {
      fearGreed: fearGreedValue,
      emaPosition,
      classification: fearGreedClass,
    }

    // Fear & Greed contribution (0-50 points)
    totalScore += (fearGreedValue / 100) * 50

    // EMA position contribution (0-50 points)
    if (emaPosition === 'ABOVE') {
      totalScore += 40 // Bullish signal
    } else {
      totalScore += 10 // Bearish signal
    }

    // Determine sentiment
    let current: 'EXTREME_BULL' | 'BULL' | 'NEUTRAL' | 'BEAR' | 'EXTREME_BEAR'
    if (totalScore >= 80) {
      current = 'EXTREME_BULL'
    } else if (totalScore >= 60) {
      current = 'BULL'
    } else if (totalScore >= 40) {
      current = 'NEUTRAL'
    } else if (totalScore >= 20) {
      current = 'BEAR'
    } else {
      current = 'EXTREME_BEAR'
    }

    return {
      current,
      confidence: Math.round(totalScore),
      signals,
    }
  }, [fearGreedData, btcData])

  const getSentimentDisplay = () => {
    switch (sentiment.current) {
      case 'EXTREME_BULL':
        return { emoji: '🚀', text: 'Extreme Bull', color: 'from-green-500 to-emerald-500', bgColor: 'bg-green-500/20', borderColor: 'border-green-500' }
      case 'BULL':
        return { emoji: '🐂', text: 'Bullish', color: 'from-green-400 to-green-500', bgColor: 'bg-green-500/20', borderColor: 'border-green-400' }
      case 'NEUTRAL':
        return { emoji: '⚖️', text: 'Neutral', color: 'from-yellow-400 to-orange-400', bgColor: 'bg-yellow-500/20', borderColor: 'border-yellow-400' }
      case 'BEAR':
        return { emoji: '🐻', text: 'Bearish', color: 'from-red-400 to-red-500', bgColor: 'bg-red-500/20', borderColor: 'border-red-400' }
      case 'EXTREME_BEAR':
        return { emoji: '💀', text: 'Extreme Bear', color: 'from-red-500 to-red-700', bgColor: 'bg-red-500/20', borderColor: 'border-red-500' }
    }
  }

  const display = getSentimentDisplay()

  return (
    <div className="glass rounded-lg p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white">Market Sentiment</h3>
        <div className="text-2xl">{display.emoji}</div>
      </div>

      {isLoading ? (
        <div className="py-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-2"></div>
          <p className="text-gray-400 text-sm">Analyzing market...</p>
        </div>
      ) : (
        <>
          {/* Main Sentiment Badge */}
          <div className="mb-6">
            <div className={`px-6 py-4 rounded-lg border-2 ${display.bgColor} ${display.borderColor}`}>
              <div className="text-center">
                <div
                  className={`text-3xl font-bold bg-gradient-to-r ${display.color} bg-clip-text text-transparent mb-1`}
                >
                  {display.text}
                </div>
                <div className="text-sm text-gray-400">
                  Confidence: {sentiment.confidence}%
                </div>
              </div>
            </div>
          </div>

          {/* Signal Indicators */}
          <div className="space-y-4">
            {/* Fear & Greed Index */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-300">Fear & Greed Index</span>
                <span className="text-sm font-medium text-white">
                  {sentiment.signals.fearGreed}/100
                </span>
              </div>
              <div className="h-2 bg-gray-800 rounded-full overflow-hidden mb-1">
                <div
                  className="h-full bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 transition-all duration-1000"
                  style={{ width: `${sentiment.signals.fearGreed}%` }}
                />
              </div>
              <div className="text-xs text-gray-400 text-center">
                {sentiment.signals.classification}
              </div>
            </div>

            {/* BTC vs 200 EMA */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-300">BTC vs 200 EMA</span>
                <span
                  className={`text-sm font-medium ${
                    sentiment.signals.emaPosition === 'ABOVE'
                      ? 'text-green-400'
                      : 'text-red-400'
                  }`}
                >
                  {sentiment.signals.emaPosition}
                </span>
              </div>
              <div className={`px-3 py-2 rounded-lg ${
                sentiment.signals.emaPosition === 'ABOVE'
                  ? 'bg-green-500/10 border border-green-500/30'
                  : 'bg-red-500/10 border border-red-500/30'
              }`}>
                <p className="text-xs text-gray-300">
                  {sentiment.signals.emaPosition === 'ABOVE'
                    ? 'Price is above 200-day moving average (Bullish)'
                    : 'Price is below 200-day moving average (Bearish)'}
                </p>
              </div>
            </div>
          </div>

          {/* Market Phase Guide */}
          <div className="mt-4 pt-4 border-t border-gray-700/50">
            <h4 className="text-xs font-medium text-gray-400 uppercase mb-2">Market Phases</h4>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-gray-300">🚀 Extreme Bull</span>
                <span className="text-green-400">80-100%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-300">🐂 Bullish</span>
                <span className="text-green-400">60-80%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-300">⚖️ Neutral</span>
                <span className="text-yellow-400">40-60%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-300">🐻 Bearish</span>
                <span className="text-red-400">20-40%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-300">💀 Extreme Bear</span>
                <span className="text-red-400">0-20%</span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
