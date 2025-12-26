'use client'

import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

interface MarketData {
  symbol: string
  price_change_percentage_24h: number
  total_volume: number
  market_cap: number
}

export default function MarketBreadth() {
  const { data: marketsData, isLoading } = useQuery({
    queryKey: ['market-trends-breadth'],
    queryFn: async () => {
      const response = await fetch('/api/market/trends?type=breadth&limit=250')
      if (!response.ok) throw new Error('Failed to fetch market data')
      const result = await response.json()
      // Use Binance ticker data for market breadth analysis (largest dataset available)
      const binanceData = result.binance || []
      // Transform to match expected format
      const data: MarketData[] = binanceData.map((item: any) => ({
        symbol: item.symbol,
        price_change_percentage_24h: parseFloat(item.priceChangePercent || 0),
        total_volume: parseFloat(item.quoteVolume || 0),
        market_cap: parseFloat(item.quoteVolume || 0) * 100, // Approximation
      }))
      return data
    },
    refetchInterval: 45000, // 45 seconds (matches trends endpoint TTL)
    staleTime: 45000,
    refetchOnWindowFocus: false,
  })

  const breadthStats = useMemo(() => {
    if (!marketsData) return null

    const advancers = marketsData.filter(coin => coin.price_change_percentage_24h > 0).length
    const decliners = marketsData.filter(coin => coin.price_change_percentage_24h < 0).length
    const unchanged = marketsData.length - advancers - decliners

    const changes = marketsData
      .map(coin => coin.price_change_percentage_24h)
      .filter(change => change !== null && change !== undefined)
      .sort((a, b) => a - b)

    const medianChange = changes.length > 0
      ? changes[Math.floor(changes.length / 2)]
      : 0

    const totalMarketCap = marketsData.reduce((sum, coin) => sum + (coin.market_cap || 0), 0)
    const weightedSum = marketsData.reduce((sum, coin) => {
      const weight = (coin.market_cap || 0) / totalMarketCap
      return sum + (coin.price_change_percentage_24h || 0) * weight
    }, 0)

    const avgChange = changes.length > 0
      ? changes.reduce((sum, val) => sum + val, 0) / changes.length
      : 0

    const advanceDeclineRatio = decliners > 0 ? advancers / decliners : advancers

    return {
      advancers,
      decliners,
      unchanged,
      medianChange,
      avgChange,
      weightedChange: weightedSum,
      advanceDeclineRatio,
      totalCoins: marketsData.length,
    }
  }, [marketsData])

  const getMarketSentiment = () => {
    if (!breadthStats) return { label: 'Neutral', color: 'text-gray-400', bg: 'bg-gray-500/10' }

    if (breadthStats.advanceDeclineRatio > 2) {
      return { label: 'Strong Bullish', color: 'text-green-400', bg: 'bg-green-500/10' }
    } else if (breadthStats.advanceDeclineRatio > 1.2) {
      return { label: 'Bullish', color: 'text-green-300', bg: 'bg-green-500/5' }
    } else if (breadthStats.advanceDeclineRatio < 0.5) {
      return { label: 'Strong Bearish', color: 'text-red-400', bg: 'bg-red-500/10' }
    } else if (breadthStats.advanceDeclineRatio < 0.8) {
      return { label: 'Bearish', color: 'text-red-300', bg: 'bg-red-500/5' }
    } else {
      return { label: 'Neutral', color: 'text-gray-400', bg: 'bg-gray-500/10' }
    }
  }

  const sentiment = getMarketSentiment()

  if (isLoading || !breadthStats) {
    return (
      <div className="glass rounded-lg p-6 mb-6 animate-pulse">
        <div className="h-24 bg-gray-800/30 rounded"></div>
      </div>
    )
  }

  return (
    <div className="glass rounded-lg p-6 mb-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white">Market Breadth</h3>
        <div className={`px-3 py-1 rounded-lg ${sentiment.bg} ${sentiment.color} text-sm font-medium`}>
          {sentiment.label}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        {/* Advancers */}
        <div className="bg-gray-800/30 rounded-lg p-3">
          <div className="text-xs text-gray-400 mb-1">Advancers</div>
          <div className="text-2xl font-bold text-green-400">
            {breadthStats.advancers}
          </div>
          <div className="text-xs text-gray-500">
            {((breadthStats.advancers / breadthStats.totalCoins) * 100).toFixed(0)}%
          </div>
        </div>

        {/* Decliners */}
        <div className="bg-gray-800/30 rounded-lg p-3">
          <div className="text-xs text-gray-400 mb-1">Decliners</div>
          <div className="text-2xl font-bold text-red-400">
            {breadthStats.decliners}
          </div>
          <div className="text-xs text-gray-500">
            {((breadthStats.decliners / breadthStats.totalCoins) * 100).toFixed(0)}%
          </div>
        </div>

        {/* A/D Ratio */}
        <div className="bg-gray-800/30 rounded-lg p-3">
          <div className="text-xs text-gray-400 mb-1">A/D Ratio</div>
          <div className={`text-2xl font-bold ${breadthStats.advanceDeclineRatio >= 1 ? 'text-green-400' : 'text-red-400'}`}>
            {breadthStats.advanceDeclineRatio.toFixed(2)}
          </div>
          <div className="text-xs text-gray-500">
            {breadthStats.advanceDeclineRatio >= 1 ? 'Bullish' : 'Bearish'}
          </div>
        </div>

        {/* Median Change */}
        <div className="bg-gray-800/30 rounded-lg p-3">
          <div className="text-xs text-gray-400 mb-1">Median 24h</div>
          <div className={`text-2xl font-bold ${breadthStats.medianChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {breadthStats.medianChange >= 0 ? '+' : ''}{breadthStats.medianChange.toFixed(2)}%
          </div>
          <div className="text-xs text-gray-500">50th percentile</div>
        </div>

        {/* Average Change */}
        <div className="bg-gray-800/30 rounded-lg p-3">
          <div className="text-xs text-gray-400 mb-1">Average 24h</div>
          <div className={`text-2xl font-bold ${breadthStats.avgChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {breadthStats.avgChange >= 0 ? '+' : ''}{breadthStats.avgChange.toFixed(2)}%
          </div>
          <div className="text-xs text-gray-500">Mean</div>
        </div>

        {/* Volume Weighted */}
        <div className="bg-gray-800/30 rounded-lg p-3">
          <div className="text-xs text-gray-400 mb-1">Vol-Weighted</div>
          <div className={`text-2xl font-bold ${breadthStats.weightedChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {breadthStats.weightedChange >= 0 ? '+' : ''}{breadthStats.weightedChange.toFixed(2)}%
          </div>
          <div className="text-xs text-gray-500">By market cap</div>
        </div>

        {/* Unchanged */}
        <div className="bg-gray-800/30 rounded-lg p-3">
          <div className="text-xs text-gray-400 mb-1">Unchanged</div>
          <div className="text-2xl font-bold text-gray-400">
            {breadthStats.unchanged}
          </div>
          <div className="text-xs text-gray-500">
            {((breadthStats.unchanged / breadthStats.totalCoins) * 100).toFixed(0)}%
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-4">
        <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
          <span>Market Distribution</span>
          <span>{breadthStats.totalCoins} coins tracked</span>
        </div>
        <div className="h-3 bg-gray-800 rounded-full overflow-hidden flex">
          <div
            className="bg-green-500 transition-all duration-500"
            style={{ width: `${(breadthStats.advancers / breadthStats.totalCoins) * 100}%` }}
            title={`${breadthStats.advancers} advancers`}
          />
          <div
            className="bg-gray-600 transition-all duration-500"
            style={{ width: `${(breadthStats.unchanged / breadthStats.totalCoins) * 100}%` }}
            title={`${breadthStats.unchanged} unchanged`}
          />
          <div
            className="bg-red-500 transition-all duration-500"
            style={{ width: `${(breadthStats.decliners / breadthStats.totalCoins) * 100}%` }}
            title={`${breadthStats.decliners} decliners`}
          />
        </div>
      </div>
    </div>
  )
}
