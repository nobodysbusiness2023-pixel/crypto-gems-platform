'use client'

import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useScannerStore } from './ScannerFilters'

interface CoinData {
  id: string
  symbol: string
  name: string
  current_price: number
  price_change_percentage_24h: number
  price_change_percentage_1h_in_currency?: number
  price_change_percentage_7d_in_currency?: number
  total_volume: number
  market_cap: number
}

interface ScanSignal {
  coin: CoinData
  signalType: 'breakout' | 'reversal' | 'momentum' | 'volumeSpike'
  qualityScore: number
  reasoning: string[]
  recommendation: 'BUY' | 'SELL' | 'WATCH'
}

export default function ScanResults() {
  const router = useRouter()
  const filters = useScannerStore((state) => state.filters)
  const scanTrigger = useScannerStore((state) => state.scanTrigger)
  const [sortBy, setSortBy] = useState<'score' | 'change' | 'volume'>('score')

  const { data: marketsData, isLoading, isFetching } = useQuery({
    queryKey: ['market-trends-scanner', scanTrigger],
    queryFn: async () => {
      const response = await fetch('/api/market/trends')
      if (!response.ok) throw new Error('Failed to fetch markets')
      const result = await response.json()
      // Use Coinbase USD/USDC pairs from aggregated endpoint
      return result.coinbase || []
    },
    refetchInterval: 45000, // 45 seconds (matches trends endpoint TTL)
    staleTime: 45000,
    refetchOnWindowFocus: false,
  })

  const scanResults = useMemo(() => {
    if (!marketsData) return []

    // Convert filter levels to numeric values
    const volumeMin =
      filters.volumeLevel === 'low' ? 0 :
      filters.volumeLevel === 'moderate' ? 5000000 : // $5M
      50000000 // $50M for high

    const marketCapMin =
      filters.marketCapLevel === 'micro' ? 0 :
      filters.marketCapLevel === 'mid' ? 100000000 : // $100M
      1000000000 // $1B for large

    const qualityScoreMin =
      filters.qualityLevel === 'all' ? 0 :
      filters.qualityLevel === 'good' ? 50 :
      75 // topTier

    // Apply filters
    let filtered = marketsData.filter((coin) => {
      const volume = coin.total_volume
      const marketCap = coin.market_cap

      let priceChange = coin.price_change_percentage_24h
      if (filters.timeframe === '1h') {
        priceChange = coin.price_change_percentage_1h_in_currency || 0
      } else if (filters.timeframe === '7d') {
        priceChange = coin.price_change_percentage_7d_in_currency || 0
      }

      return (
        volume >= volumeMin &&
        marketCap >= marketCapMin &&
        priceChange >= filters.priceChangeMin &&
        priceChange <= filters.priceChangeMax
      )
    })

    // Generate signals
    const signals: ScanSignal[] = filtered.map((coin) => {
      const priceChange24h = coin.price_change_percentage_24h || 0
      const priceChange1h = coin.price_change_percentage_1h_in_currency || 0
      const priceChange7d = coin.price_change_percentage_7d_in_currency || 0

      const reasoning: string[] = []
      let qualityScore = 50
      let signalType: 'breakout' | 'reversal' | 'momentum' | 'volumeSpike' = 'momentum'
      let recommendation: 'BUY' | 'SELL' | 'WATCH' = 'WATCH'

      // Volume analysis
      const avgVolume = marketsData.reduce((sum, c) => sum + c.total_volume, 0) / marketsData.length
      if (coin.total_volume > avgVolume * 2) {
        qualityScore += 15
        reasoning.push('🔥 Volume spike: 2x above average')
        signalType = 'volumeSpike'
      }

      // Breakout detection
      if (priceChange24h > 15 && priceChange1h > 3) {
        qualityScore += 20
        reasoning.push('📈 Strong breakout: 24h +15%, 1h +3%')
        signalType = 'breakout'
        recommendation = 'BUY'
      } else if (priceChange24h > 10) {
        qualityScore += 10
        reasoning.push('📊 Moderate breakout detected')
        signalType = 'breakout'
      }

      // Reversal detection
      if (priceChange24h < -15 && priceChange1h > 2) {
        qualityScore += 25
        reasoning.push('🔄 Potential reversal: recovering from -15% dip')
        signalType = 'reversal'
        recommendation = 'BUY'
      } else if (priceChange24h < -10) {
        qualityScore += 5
        reasoning.push('⚠️ Deep correction: possible oversold')
        signalType = 'reversal'
      }

      // Momentum analysis
      if (priceChange1h > 0 && priceChange24h > 0 && priceChange7d > 0) {
        qualityScore += 15
        reasoning.push('✅ Consistent uptrend across all timeframes')
        signalType = 'momentum'
        recommendation = 'BUY'
      } else if (priceChange1h < 0 && priceChange24h < 0 && priceChange7d < 0) {
        qualityScore -= 10
        reasoning.push('❌ Downtrend across all timeframes')
        recommendation = 'SELL'
      }

      // Market cap analysis
      if (coin.market_cap < 100000000) {
        qualityScore -= 10
        reasoning.push('⚠️ Low market cap: higher risk')
      } else if (coin.market_cap > 10000000000) {
        qualityScore += 5
        reasoning.push('✓ Large cap: lower volatility')
      }

      // Volume/MarketCap ratio
      const volumeMcapRatio = (coin.total_volume / coin.market_cap) * 100
      if (volumeMcapRatio > 20) {
        qualityScore += 10
        reasoning.push(`💰 High activity: ${volumeMcapRatio.toFixed(1)}% volume/mcap ratio`)
      }

      if (reasoning.length === 0) {
        reasoning.push('No strong signals detected')
      }

      return {
        coin,
        signalType,
        qualityScore: Math.min(Math.max(qualityScore, 0), 100),
        reasoning,
        recommendation,
      } as ScanSignal
    })

    // Filter by signal types and quality
    const finalResults = signals.filter(
      (signal) =>
        filters.signalTypes[signal.signalType] &&
        signal.qualityScore >= qualityScoreMin
    )

    // Sort
    finalResults.sort((a, b) => {
      if (sortBy === 'score') return b.qualityScore - a.qualityScore
      if (sortBy === 'change') return (b.coin.price_change_percentage_24h || 0) - (a.coin.price_change_percentage_24h || 0)
      if (sortBy === 'volume') return b.coin.total_volume - a.coin.total_volume
      return 0
    })

    return finalResults.slice(0, 50) // Limit to top 50
  }, [marketsData, filters, sortBy])

  const getSignalIcon = (type: string) => {
    switch (type) {
      case 'breakout': return '📈'
      case 'reversal': return '🔄'
      case 'momentum': return '⚡'
      case 'volumeSpike': return '🔥'
      default: return '•'
    }
  }

  const getSignalColor = (type: string) => {
    switch (type) {
      case 'breakout': return 'text-green-400'
      case 'reversal': return 'text-blue-400'
      case 'momentum': return 'text-purple-400'
      case 'volumeSpike': return 'text-orange-400'
      default: return 'text-gray-400'
    }
  }

  const formatNumber = (num: number) => {
    if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`
    if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`
    return `$${num.toFixed(0)}`
  }

  if (isLoading) {
    return (
      <div className="glass rounded-lg p-6 animate-pulse">
        <div className="h-[600px] bg-gray-800/30 rounded"></div>
      </div>
    )
  }

  return (
    <div className="glass rounded-lg p-6 animate-fade-in">
      {/* Scanning Indicator */}
      {isFetching && (
        <div className="mb-4 p-3 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-500/50 rounded-lg animate-pulse">
          <div className="flex items-center justify-center space-x-3">
            <div className="animate-spin text-2xl">🔍</div>
            <div className="text-cyan-400 font-bold">SCANNING MARKETS...</div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white">
          Scan Results ({scanResults.length})
        </h3>
        <div className="flex items-center space-x-2">
          <span className="text-xs text-gray-400">Sort:</span>
          {[
            { key: 'score' as const, label: 'Score' },
            { key: 'change' as const, label: 'Change' },
            { key: 'volume' as const, label: 'Volume' },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setSortBy(key)}
              className={`px-3 py-1 rounded text-xs font-medium transition ${
                sortBy === key
                  ? 'bg-cyan-500 text-white'
                  : 'bg-gray-800/50 text-gray-400 hover:bg-gray-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {scanResults.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-4xl mb-3">🔍</div>
          <div className="text-gray-400">No signals match your current filters</div>
          <div className="text-sm text-gray-500 mt-2">Try adjusting the filter criteria</div>
        </div>
      ) : (
        <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
          {scanResults.map((signal) => (
            <div
              key={signal.coin.id}
              onClick={() => router.push(`/coin/${signal.coin.id}`)}
              className="bg-gray-800/30 rounded-lg p-4 hover:bg-gray-800/50 cursor-pointer transition"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{getSignalIcon(signal.signalType)}</span>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-white uppercase">{signal.coin.symbol}</span>
                      <span className="text-xs text-gray-500">{signal.coin.name}</span>
                    </div>
                    <span className={`text-xs font-medium ${getSignalColor(signal.signalType)} capitalize`}>
                      {signal.signalType.replace(/([A-Z])/g, ' $1')}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-lg font-bold ${
                    signal.qualityScore >= 75 ? 'text-green-400' :
                    signal.qualityScore >= 50 ? 'text-yellow-400' : 'text-orange-400'
                  }`}>
                    {signal.qualityScore}
                  </div>
                  <div className="text-xs text-gray-400">Quality</div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 mb-2 text-xs">
                <div>
                  <span className="text-gray-400">Price:</span>
                  <span className="text-white font-mono ml-1">
                    {signal.coin.current_price < 1
                      ? `$${signal.coin.current_price.toFixed(6)}`
                      : `$${signal.coin.current_price.toLocaleString()}`}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400">24h:</span>
                  <span className={`font-mono ml-1 ${
                    signal.coin.price_change_percentage_24h >= 0 ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {signal.coin.price_change_percentage_24h >= 0 ? '+' : ''}
                    {signal.coin.price_change_percentage_24h.toFixed(2)}%
                  </span>
                </div>
                <div>
                  <span className="text-gray-400">Vol:</span>
                  <span className="text-white font-mono ml-1">
                    {formatNumber(signal.coin.total_volume)}
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                {signal.reasoning.map((reason, index) => (
                  <div key={index} className="text-xs text-gray-400">
                    {reason}
                  </div>
                ))}
              </div>

              <div className="mt-2 pt-2 border-t border-gray-700/50">
                <span className={`text-xs font-bold px-2 py-1 rounded ${
                  signal.recommendation === 'BUY' ? 'bg-green-500/20 text-green-400' :
                  signal.recommendation === 'SELL' ? 'bg-red-500/20 text-red-400' :
                  'bg-gray-500/20 text-gray-400'
                }`}>
                  {signal.recommendation}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
