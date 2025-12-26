'use client'

import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

interface MarketPair {
  symbol: string
  volume: number
  priceChange24h: number
  spread: number
}

interface RiskSignal {
  type: 'warning' | 'danger' | 'info'
  title: string
  description: string
  severity: number
}

export default function StablecoinRiskIndicator() {
  // Fetch market data from aggregated endpoint
  const { data: marketData } = useQuery({
    queryKey: ['market-price-risk-signals'],
    queryFn: async () => {
      const response = await fetch('/api/market/price?source=binance')
      if (!response.ok) throw new Error('Failed to fetch market data')
      const result = await response.json()
      const allTickers = result.binance || []

      // Filter for USDT pairs and sort by volume
      const usdtPairs = allTickers
        .filter((ticker: any) => ticker.symbol.endsWith('USDT'))
        .sort((a: any, b: any) => parseFloat(b.quoteVolume || 0) - parseFloat(a.quoteVolume || 0))
        .slice(0, 50)

      return usdtPairs.map((ticker: any) => ({
        id: ticker.symbol.toLowerCase(),
        symbol: ticker.symbol.replace('USDT', '').toLowerCase(),
        price_change_percentage_24h: parseFloat(ticker.priceChangePercent || 0),
        total_volume: parseFloat(ticker.quoteVolume || 0),
      }))
    },
    refetchInterval: 10000, // 10 seconds (matches price endpoint TTL)
    staleTime: 10000,
    refetchOnWindowFocus: false,
  })

  // Fetch stablecoin data from aggregated endpoint
  const { data: stablecoinsData } = useQuery({
    queryKey: ['market-price-stablecoin-risk'],
    queryFn: async () => {
      const response = await fetch('/api/market/price?source=binance')
      if (!response.ok) throw new Error('Failed to fetch stablecoins')
      const result = await response.json()
      const allTickers = result.binance || []

      const stablecoinPairs = ['USDCUSDT', 'DAIUSDT', 'FDUSDUSDT', 'TUSDUSDT']
      return allTickers
        .filter((ticker: any) => stablecoinPairs.includes(ticker.symbol))
        .map((ticker: any) => ({
          id: ticker.symbol.toLowerCase(),
          symbol: ticker.symbol.replace('USDT', '').toLowerCase(),
          total_volume: parseFloat(ticker.quoteVolume || 0),
          price_change_percentage_1h: parseFloat(ticker.priceChangePercent || 0) / 24,
          price_change_percentage_24h: parseFloat(ticker.priceChangePercent || 0),
        }))
    },
    refetchInterval: 10000, // 10 seconds (matches price endpoint TTL)
    staleTime: 10000,
    refetchOnWindowFocus: false,
  })

  const { riskSignals, topPairs, overallRisk } = useMemo(() => {
    if (!marketData || !stablecoinsData) {
      return { riskSignals: [], topPairs: [], overallRisk: 'Low' }
    }

    const signals: RiskSignal[] = []

    // Calculate total stablecoin volume
    const totalStableVolume = stablecoinsData.reduce((sum: number, coin: any) => sum + coin.total_volume, 0)
    const avgStableVolume = totalStableVolume / stablecoinsData.length

    // Signal 1: High stablecoin volume spike
    if (totalStableVolume > avgStableVolume * 1.5) {
      signals.push({
        type: 'warning',
        title: 'Elevated Stablecoin Volume',
        description: 'Stablecoin trading volume is 50% above average, indicating increased trading activity.',
        severity: 60,
      })
    }

    // Signal 2: BTC price decline with high stable volume
    const btc = marketData.find((coin: any) => coin.id === 'bitcoin')
    if (btc && btc.price_change_percentage_24h < -3 && totalStableVolume > avgStableVolume * 1.2) {
      signals.push({
        type: 'danger',
        title: 'Panic Selling Pattern',
        description: 'BTC declining with high stablecoin volume suggests traders are fleeing to safety.',
        severity: 85,
      })
    }

    // Signal 3: Multiple top coins declining
    const decliningCoins = marketData.filter((coin: any) => coin.price_change_percentage_24h < -5).length
    if (decliningCoins > 10) {
      signals.push({
        type: 'danger',
        title: 'Broad Market Decline',
        description: `${decliningCoins} top coins are down >5% in 24h. Widespread selling pressure.`,
        severity: 75,
      })
    }

    // Signal 4: Stablecoin dominance increasing
    const totalMarketVolume = marketData.reduce((sum: number, coin: any) => sum + coin.total_volume, 0)
    const stableDominance = (totalStableVolume / totalMarketVolume) * 100
    if (stableDominance > 15) {
      signals.push({
        type: 'warning',
        title: 'High Stablecoin Dominance',
        description: `Stablecoins represent ${stableDominance.toFixed(1)}% of volume, showing risk-off sentiment.`,
        severity: 65,
      })
    }

    // Signal 5: Low risk - normal conditions
    if (signals.length === 0) {
      signals.push({
        type: 'info',
        title: 'Normal Market Conditions',
        description: 'No significant risk signals detected. Market operating within normal parameters.',
        severity: 20,
      })
    }

    // Top trading pairs (highest volume coins excluding stablecoins)
    const topPairs: MarketPair[] = marketData
      .filter((coin: any) => !['tether', 'usd-coin', 'dai', 'first-digital-usd'].includes(coin.id))
      .slice(0, 10)
      .map((coin: any) => ({
        symbol: coin.symbol.toUpperCase(),
        volume: coin.total_volume,
        priceChange24h: coin.price_change_percentage_24h,
        spread: 0.1, // Mock spread - would need order book data in production
      }))

    // Calculate overall risk level
    const maxSeverity = Math.max(...signals.map(s => s.severity))
    let overallRisk = 'Low'
    if (maxSeverity >= 80) overallRisk = 'Extreme'
    else if (maxSeverity >= 65) overallRisk = 'High'
    else if (maxSeverity >= 45) overallRisk = 'Medium'

    return { riskSignals: signals, topPairs, overallRisk }
  }, [marketData, stablecoinsData])

  const formatVolume = (num: number) => {
    if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`
    if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`
    return `$${num.toFixed(0)}`
  }

  const getSignalIcon = (type: string) => {
    switch (type) {
      case 'danger': return '🚨'
      case 'warning': return '⚠️'
      case 'info': return 'ℹ️'
      default: return '•'
    }
  }

  const getSignalColor = (type: string) => {
    switch (type) {
      case 'danger': return 'border-red-500 bg-red-500/10 text-red-400'
      case 'warning': return 'border-orange-500 bg-orange-500/10 text-orange-400'
      case 'info': return 'border-blue-500 bg-blue-500/10 text-blue-400'
      default: return 'border-gray-500 bg-gray-500/10 text-gray-400'
    }
  }

  const getRiskBadgeColor = (risk: string) => {
    switch (risk) {
      case 'Extreme': return 'bg-red-500 text-white'
      case 'High': return 'bg-orange-500 text-white'
      case 'Medium': return 'bg-yellow-500 text-gray-900'
      case 'Low': return 'bg-green-500 text-white'
      default: return 'bg-gray-500 text-white'
    }
  }

  return (
    <div className="glass rounded-lg p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white">Risk Signals</h3>
        <div className={`px-3 py-1 rounded-lg text-xs font-bold ${getRiskBadgeColor(overallRisk)}`}>
          {overallRisk} Risk
        </div>
      </div>

      {/* Risk Signals */}
      <div className="space-y-3 mb-6">
        {riskSignals.map((signal, index) => (
          <div
            key={index}
            className={`p-3 rounded-lg border ${getSignalColor(signal.type)}`}
          >
            <div className="flex items-start space-x-2">
              <span className="text-lg">{getSignalIcon(signal.type)}</span>
              <div className="flex-1">
                <div className="font-semibold text-sm mb-1">{signal.title}</div>
                <div className="text-xs text-gray-400">{signal.description}</div>
                <div className="mt-2">
                  <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        signal.type === 'danger' ? 'bg-red-500' :
                        signal.type === 'warning' ? 'bg-orange-500' : 'bg-blue-500'
                      }`}
                      style={{ width: `${signal.severity}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Top Trading Pairs */}
      <div className="border-t border-gray-700/50 pt-4">
        <h4 className="text-sm font-semibold text-white mb-3">Top Volume Pairs</h4>
        <div className="space-y-2">
          {topPairs.slice(0, 8).map((pair, index) => (
            <div
              key={pair.symbol}
              className="flex items-center justify-between bg-gray-800/30 rounded px-3 py-2 hover:bg-gray-800/50 transition"
            >
              <div className="flex items-center space-x-2">
                <span className="text-xs text-gray-500 font-mono w-4">{index + 1}</span>
                <span className="font-bold text-white text-sm">{pair.symbol}/USD</span>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-xs text-gray-400 font-mono">
                  {formatVolume(pair.volume)}
                </span>
                <span className={`text-xs font-medium font-mono w-16 text-right ${
                  pair.priceChange24h >= 0 ? 'text-green-400' : 'text-red-400'
                }`}>
                  {pair.priceChange24h >= 0 ? '+' : ''}{pair.priceChange24h.toFixed(2)}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Action Recommendations */}
      <div className="border-t border-gray-700/50 pt-4 mt-4">
        <h4 className="text-sm font-semibold text-white mb-3">Recommended Actions</h4>
        <div className="space-y-2 text-xs text-gray-400">
          {overallRisk === 'Extreme' || overallRisk === 'High' ? (
            <>
              <div className="flex items-start space-x-2">
                <span>•</span>
                <span>Consider reducing leveraged positions</span>
              </div>
              <div className="flex items-start space-x-2">
                <span>•</span>
                <span>Monitor BTC correlation closely</span>
              </div>
              <div className="flex items-start space-x-2">
                <span>•</span>
                <span>Set tighter stop losses</span>
              </div>
              <div className="flex items-start space-x-2">
                <span>•</span>
                <span>Increase stable allocation if needed</span>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-start space-x-2">
                <span>•</span>
                <span>Normal trading conditions</span>
              </div>
              <div className="flex items-start space-x-2">
                <span>•</span>
                <span>Continue monitoring market signals</span>
              </div>
              <div className="flex items-start space-x-2">
                <span>•</span>
                <span>Maintain risk management discipline</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Last Updated */}
      <div className="mt-4 pt-3 border-t border-gray-700/50 text-center">
        <span className="text-xs text-gray-500">
          Updates every 30 seconds • Live monitoring via Binance
        </span>
      </div>
    </div>
  )
}
