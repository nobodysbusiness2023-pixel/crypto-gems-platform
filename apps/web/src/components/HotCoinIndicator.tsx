'use client'

import { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'

interface CoinHeatScore {
  symbol: string
  name: string
  price: number
  priceChange24h: number
  volume24h: number
  score: number
  signals: {
    priceAction: number
    volume: number
    momentum: number
  }
  recommendation: 'HOT' | 'WARM' | 'COOL' | 'COLD'
}

export default function HotCoinIndicator() {
  const [sortBy, setSortBy] = useState<'score' | 'volume' | 'change'>('score')

  // Fetch all Coinbase USD pairs from aggregated endpoint
  const { data: marketData, isLoading } = useQuery({
    queryKey: ['hot-coins-all'],
    queryFn: async () => {
      const response = await axios.get('/api/market/price?source=coinbase')
      return response.data
    },
    staleTime: 10000, // 10 seconds
    refetchInterval: 10000,
    refetchOnWindowFocus: false,
  })

  // Calculate heat scores for all coins
  const analyzedCoins: CoinHeatScore[] = useMemo(() => {
    if (!marketData?.coinbase) return []

    return marketData.coinbase
      .filter((product: any) => {
        // Filter for USD/USDC pairs only
        const isUSDPair = product.product_id?.endsWith('-USD') || product.product_id?.endsWith('-USDC')
        const hasStats = product.stats?.last && product.stats?.volume
        return isUSDPair && hasStats
      })
      .map((product: any) => {
        const symbol = product.product.base_currency_id || product.base_currency || 'UNKNOWN'
        const name = product.product.display_name || product.display_name || symbol
        const price = parseFloat(product.stats?.last || '0')
        const priceChange24h = parseFloat(product.stats?.price_change_percentage_24h || '0')
        const volume24h = parseFloat(product.stats?.volume || '0')

        // Calculate heat score
        const signals = {
          priceAction: 0,
          volume: 0,
          momentum: 0,
        }

        // 1. Price Action (0-33 points)
        if (priceChange24h > 20) {
          signals.priceAction = 33
        } else if (priceChange24h > 10) {
          signals.priceAction = 28
        } else if (priceChange24h > 5) {
          signals.priceAction = 22
        } else if (priceChange24h > 2) {
          signals.priceAction = 16
        } else if (priceChange24h > 0) {
          signals.priceAction = 10
        } else if (priceChange24h < -10) {
          signals.priceAction = 0
        } else {
          signals.priceAction = 5
        }

        // 2. Volume (0-33 points)
        if (volume24h > 100000000) {
          signals.volume = 33
        } else if (volume24h > 50000000) {
          signals.volume = 28
        } else if (volume24h > 10000000) {
          signals.volume = 22
        } else if (volume24h > 1000000) {
          signals.volume = 16
        } else if (volume24h > 100000) {
          signals.volume = 10
        } else {
          signals.volume = 5
        }

        // 3. Momentum (0-34 points) - Based on price position and velocity
        const high24h = parseFloat(product.stats?.high || price.toString())
        const low24h = parseFloat(product.stats?.low || price.toString())
        const range = high24h - low24h
        const position = range > 0 ? ((price - low24h) / range) * 100 : 50

        if (priceChange24h > 5 && position > 80) {
          signals.momentum = 34 // Rising and near 24h high
        } else if (priceChange24h > 2 && position > 60) {
          signals.momentum = 28
        } else if (priceChange24h > 0 && position > 50) {
          signals.momentum = 20
        } else if (position > 40) {
          signals.momentum = 12
        } else {
          signals.momentum = 5
        }

        const score = signals.priceAction + signals.volume + signals.momentum

        // Determine recommendation
        let recommendation: CoinHeatScore['recommendation']
        if (score >= 75) {
          recommendation = 'HOT'
        } else if (score >= 50) {
          recommendation = 'WARM'
        } else if (score >= 30) {
          recommendation = 'COOL'
        } else {
          recommendation = 'COLD'
        }

        return {
          symbol,
          name,
          price,
          priceChange24h,
          volume24h,
          score,
          signals,
          recommendation,
        }
      })
      .sort((a, b) => b.score - a.score) // Sort by score descending
  }, [marketData])

  // Apply sorting
  const sortedCoins = useMemo(() => {
    const sorted = [...analyzedCoins]
    if (sortBy === 'volume') {
      return sorted.sort((a, b) => b.volume24h - a.volume24h)
    } else if (sortBy === 'change') {
      return sorted.sort((a, b) => b.priceChange24h - a.priceChange24h)
    }
    return sorted // Already sorted by score
  }, [analyzedCoins, sortBy])

  const getRecommendationColor = (rec: string) => {
    switch (rec) {
      case 'HOT':
        return 'text-red-400 bg-red-500/20'
      case 'WARM':
        return 'text-orange-400 bg-orange-500/20'
      case 'COOL':
        return 'text-blue-400 bg-blue-500/20'
      default:
        return 'text-gray-400 bg-gray-500/20'
    }
  }

  const getEmoji = (rec: string) => {
    switch (rec) {
      case 'HOT':
        return '🔥'
      case 'WARM':
        return '🌡️'
      case 'COOL':
        return '❄️'
      default:
        return '🧊'
    }
  }

  return (
    <div className="glass rounded-lg p-4 animate-fade-in">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-lg font-bold text-white">Hot or Not</h3>
          <p className="text-xs text-gray-400">All Coinbase USD Pairs</p>
        </div>
        <div className="text-2xl">🔥</div>
      </div>

      {/* Sort Controls */}
      <div className="flex space-x-2 mb-3">
        {(['score', 'volume', 'change'] as const).map((sort) => (
          <button
            key={sort}
            onClick={() => setSortBy(sort)}
            className={`px-3 py-1 rounded text-xs font-medium transition ${
              sortBy === sort
                ? 'bg-blue-500 text-white'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            {sort === 'score' ? '🔥 Heat' : sort === 'volume' ? '📊 Volume' : '📈 Change'}
          </button>
        ))}
      </div>

      {/* Coins List */}
      {isLoading ? (
        <div className="py-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-2"></div>
          <p className="text-gray-400 text-sm">Analyzing all coins...</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-[600px] overflow-y-auto">
          {sortedCoins.slice(0, 50).map((coin, index) => (
            <div
              key={coin.symbol}
              className="bg-gray-800/30 rounded-lg p-2.5 hover:bg-gray-800/50 transition"
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center space-x-2 flex-1">
                  <span className="text-white font-bold text-sm">{coin.symbol}</span>
                  <span className={`px-1.5 py-0.5 rounded text-xs font-bold ${getRecommendationColor(coin.recommendation)}`}>
                    {getEmoji(coin.recommendation)} {coin.recommendation}
                  </span>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-yellow-400">{coin.score}</div>
                  <div className="text-xs text-gray-400">Heat</div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <div className="text-gray-500">Price</div>
                  <div className="text-white font-mono">
                    ${coin.price >= 1 ? coin.price.toFixed(2) : coin.price.toFixed(4)}
                  </div>
                </div>
                <div>
                  <div className="text-gray-500">24h</div>
                  <div className={`font-mono font-medium ${coin.priceChange24h >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {coin.priceChange24h >= 0 ? '+' : ''}{coin.priceChange24h.toFixed(1)}%
                  </div>
                </div>
                <div>
                  <div className="text-gray-500">Volume</div>
                  <div className="text-white font-mono">
                    ${coin.volume24h > 1000000 ? `${(coin.volume24h / 1000000).toFixed(1)}M` : `${(coin.volume24h / 1000).toFixed(0)}K`}
                  </div>
                </div>
              </div>

              {/* Signal bars */}
              <div className="grid grid-cols-3 gap-1 mt-2">
                <div>
                  <div className="h-1 bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-red-500 transition-all"
                      style={{ width: `${(coin.signals.priceAction / 33) * 100}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="h-1 bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 transition-all"
                      style={{ width: `${(coin.signals.volume / 33) * 100}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="h-1 bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-green-500 transition-all"
                      style={{ width: `${(coin.signals.momentum / 34) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-3 text-xs text-gray-500 text-center">
        Real-time Coinbase analysis • Auto-refresh every 10s
      </div>
    </div>
  )
}
