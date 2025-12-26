'use client'

import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

interface PricePoint {
  timestamp: number
  price: number
}

export default function CycleStats() {
  const { data: priceHistory } = useQuery({
    queryKey: ['btc-price-history'],
    queryFn: async () => {
      // Fetch maximum available history from Binance (500 days)
      const now = Date.now()
      const start = now - 500 * 24 * 60 * 60 * 1000 // ~500 days (Binance limit for 1d interval)

      const response = await fetch(
        `/api/binance/klines?symbol=BTCUSDT&interval=1d&startTime=${start}&endTime=${now}&limit=500`
      )
      if (!response.ok) throw new Error('Failed to fetch BTC history')
      const klines = await response.json()

      // Transform Binance klines to price points
      return klines.map((kline: any[]) => ({
        timestamp: kline[0], // openTime
        price: parseFloat(kline[4]), // close price
      }))
    },
    staleTime: 3600000, // 1 hour
  })

  const cycleMetrics = useMemo(() => {
    if (!priceHistory || priceHistory.length === 0) return null

    const currentPrice = priceHistory[priceHistory.length - 1].price

    // Calculate ATH
    const ath = Math.max(...priceHistory.map((p: PricePoint) => p.price))
    const athDate = new Date(priceHistory.find((p: PricePoint) => p.price === ath)?.timestamp || Date.now())

    // Calculate current drawdown from ATH
    const currentDrawdown = ((currentPrice - ath) / ath) * 100

    // Determine regime based on drawdown
    let regime: 'Bull' | 'Bear' | 'Accumulation'
    let regimeColor: string
    let regimeIcon: string

    if (currentDrawdown > -20) {
      regime = 'Bull'
      regimeColor = 'text-green-400'
      regimeIcon = '🐂'
    } else if (currentDrawdown < -50) {
      regime = 'Accumulation'
      regimeColor = 'text-blue-400'
      regimeIcon = '📥'
    } else {
      regime = 'Bear'
      regimeColor = 'text-red-400'
      regimeIcon = '🐻'
    }

    // Calculate 200-day EMA
    const last200Days = priceHistory.slice(-200)
    const ema200 = last200Days.reduce((sum: number, p: PricePoint) => sum + p.price, 0) / last200Days.length

    // Price relative to 200 EMA
    const emaPosition = ((currentPrice - ema200) / ema200) * 100

    // Calculate volatility (30-day)
    const last30Days = priceHistory.slice(-30)
    const returns = last30Days.slice(1).map((p: PricePoint, i: number) => (p.price - last30Days[i].price) / last30Days[i].price)
    const variance = returns.reduce((sum: number, r: number) => sum + r * r, 0) / returns.length
    const volatility = Math.sqrt(variance) * Math.sqrt(365) * 100 // Annualized

    // Days since ATH
    const daysSinceATH = Math.floor((Date.now() - athDate.getTime()) / (1000 * 60 * 60 * 24))

    // Last halving date (April 2024)
    const lastHalving = new Date('2024-04-20')
    const daysSinceHalving = Math.floor((Date.now() - lastHalving.getTime()) / (1000 * 60 * 60 * 24))

    return {
      currentPrice,
      ath,
      athDate,
      currentDrawdown,
      regime,
      regimeColor,
      regimeIcon,
      ema200,
      emaPosition,
      volatility,
      daysSinceATH,
      daysSinceHalving,
    }
  }, [priceHistory])

  const formatPrice = (price: number) => {
    return `$${price.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`
  }

  if (!cycleMetrics) {
    return (
      <div className="glass rounded-lg p-6 mb-6 animate-pulse">
        <div className="h-24 bg-gray-800/30 rounded"></div>
      </div>
    )
  }

  return (
    <div className="glass rounded-lg p-6 mb-6 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        {/* Current Regime */}
        <div className="bg-gray-800/30 rounded-lg p-4 lg:col-span-2">
          <div className="text-xs text-gray-400 mb-1">Current Market Regime</div>
          <div className="flex items-center space-x-2">
            <span className="text-3xl">{cycleMetrics.regimeIcon}</span>
            <div>
              <div className={`text-2xl font-bold ${cycleMetrics.regimeColor}`}>
                {cycleMetrics.regime} Market
              </div>
              <div className="text-xs text-gray-500">
                {cycleMetrics.currentDrawdown.toFixed(1)}% from ATH
              </div>
            </div>
          </div>
        </div>

        {/* Current Price */}
        <div className="bg-gray-800/30 rounded-lg p-4">
          <div className="text-xs text-gray-400 mb-1">Current Price</div>
          <div className="text-2xl font-bold text-white mb-1">
            {formatPrice(cycleMetrics.currentPrice)}
          </div>
          <div className={`text-xs font-medium ${cycleMetrics.emaPosition >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {cycleMetrics.emaPosition >= 0 ? '+' : ''}{cycleMetrics.emaPosition.toFixed(1)}% vs 200 EMA
          </div>
        </div>

        {/* All-Time High */}
        <div className="bg-gray-800/30 rounded-lg p-4">
          <div className="text-xs text-gray-400 mb-1">All-Time High</div>
          <div className="text-2xl font-bold text-purple-400 mb-1">
            {formatPrice(cycleMetrics.ath)}
          </div>
          <div className="text-xs text-gray-500">
            {cycleMetrics.daysSinceATH} days ago
          </div>
        </div>

        {/* Volatility */}
        <div className="bg-gray-800/30 rounded-lg p-4">
          <div className="text-xs text-gray-400 mb-1">30D Volatility</div>
          <div className={`text-2xl font-bold mb-1 ${
            cycleMetrics.volatility > 100 ? 'text-red-400' :
            cycleMetrics.volatility > 60 ? 'text-orange-400' : 'text-green-400'
          }`}>
            {cycleMetrics.volatility.toFixed(0)}%
          </div>
          <div className="text-xs text-gray-500">
            {cycleMetrics.volatility > 100 ? 'Extreme' :
             cycleMetrics.volatility > 60 ? 'High' : 'Normal'}
          </div>
        </div>

        {/* Days Since Halving */}
        <div className="bg-gray-800/30 rounded-lg p-4">
          <div className="text-xs text-gray-400 mb-1">Days Since Halving</div>
          <div className="text-2xl font-bold text-orange-400 mb-1">
            {cycleMetrics.daysSinceHalving}
          </div>
          <div className="text-xs text-gray-500">
            Cycle {Math.floor(cycleMetrics.daysSinceHalving / 365)} of 4
          </div>
        </div>
      </div>

      {/* Cycle Position Indicator */}
      <div className="mt-4 p-4 bg-gradient-to-r from-orange-500/10 to-purple-500/10 rounded-lg border border-orange-500/20">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h4 className="text-sm font-bold text-white mb-1">📍 4-Year Cycle Position</h4>
            <p className="text-xs text-gray-400">
              Day {cycleMetrics.daysSinceHalving} of ~1,460 days (4 years)
            </p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-orange-400">
              Year {Math.floor(cycleMetrics.daysSinceHalving / 365) + 1}
            </div>
            <div className="text-xs text-gray-400">of 4-year cycle</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-800 rounded-full h-3 mb-2">
          <div
            className="bg-gradient-to-r from-orange-400 to-purple-500 h-3 rounded-full transition-all duration-500"
            style={{ width: `${Math.min((cycleMetrics.daysSinceHalving / 1460) * 100, 100)}%` }}
          />
        </div>

        {/* Cycle Phases */}
        <div className="grid grid-cols-4 gap-2 text-xs mt-3">
          <div className={`p-2 rounded ${cycleMetrics.daysSinceHalving < 365 ? 'bg-orange-500/20 border border-orange-500/50' : 'bg-gray-800/30'}`}>
            <div className="font-semibold text-white">Year 1</div>
            <div className="text-gray-400">Accumulation</div>
          </div>
          <div className={`p-2 rounded ${cycleMetrics.daysSinceHalving >= 365 && cycleMetrics.daysSinceHalving < 730 ? 'bg-green-500/20 border border-green-500/50' : 'bg-gray-800/30'}`}>
            <div className="font-semibold text-white">Year 2</div>
            <div className="text-gray-400">Bull Run</div>
          </div>
          <div className={`p-2 rounded ${cycleMetrics.daysSinceHalving >= 730 && cycleMetrics.daysSinceHalving < 1095 ? 'bg-purple-500/20 border border-purple-500/50' : 'bg-gray-800/30'}`}>
            <div className="font-semibold text-white">Year 3</div>
            <div className="text-gray-400">Peak/Top</div>
          </div>
          <div className={`p-2 rounded ${cycleMetrics.daysSinceHalving >= 1095 ? 'bg-red-500/20 border border-red-500/50' : 'bg-gray-800/30'}`}>
            <div className="font-semibold text-white">Year 4</div>
            <div className="text-gray-400">Bear Market</div>
          </div>
        </div>

        {/* Direction Indicator */}
        <div className="mt-3 pt-3 border-t border-gray-700/50 flex items-center justify-between">
          <div className="text-xs text-gray-400">
            <strong className="text-white">Market Direction:</strong>
            {' '}
            {cycleMetrics.emaPosition > 5 ? '🚀 Strong Uptrend' :
             cycleMetrics.emaPosition > 0 ? '📈 Bullish' :
             cycleMetrics.emaPosition > -5 ? '📉 Bearish' :
             '⚠️ Strong Downtrend'}
          </div>
          <div className={`px-3 py-1 rounded-full text-xs font-bold ${
            cycleMetrics.emaPosition > 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
          }`}>
            {cycleMetrics.emaPosition > 0 ? '↑' : '↓'} Price {cycleMetrics.emaPosition > 0 ? 'Above' : 'Below'} 200 EMA
          </div>
        </div>
      </div>

      {/* Regime Explanation */}
      <div className="mt-4 p-3 bg-gray-800/20 rounded-lg">
        <div className="text-xs text-gray-400">
          <strong className="text-white">Regime Classification:</strong>
          {' '}
          {cycleMetrics.regime === 'Bull' && 'Price within 20% of ATH. Strong uptrend with minimal drawdowns.'}
          {cycleMetrics.regime === 'Bear' && 'Price 20-50% below ATH. Correction phase with high uncertainty.'}
          {cycleMetrics.regime === 'Accumulation' && 'Price &gt;50% below ATH. Deep drawdown - historical accumulation zone.'}
        </div>
      </div>
    </div>
  )
}
