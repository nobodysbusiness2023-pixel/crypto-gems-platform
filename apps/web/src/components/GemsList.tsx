'use client'

import { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'

interface CoinbaseGem {
  symbol: string
  name: string
  currentPrice: number
  priceChange24h: number
  priceChange7d: number
  volume24h: number
  marketCap: number
  gemScore: number
  signals: {
    momentum: number
    volume: number
    volatility: number
    potential: number
  }
  reasoning: string[]
}

export default function GemsList() {
  const [sortBy, setSortBy] = useState<'score' | 'volume' | 'change'>('score')

  // Fetch gems from aggregated backend endpoint
  const { data: gemsData, isLoading } = useQuery({
    queryKey: ['market-gems'],
    queryFn: async () => {
      const response = await axios.get('/api/market/gems?minScore=30&limit=10')
      return response.data
    },
    staleTime: 180000, // 3 minutes
    refetchInterval: 180000,
    refetchOnWindowFocus: false,
  })

  const gems = gemsData?.gems || []

  const sortedGems = useMemo(() => {
    if (!gems) return []

    const sorted = [...gems]
    if (sortBy === 'score') {
      return sorted.sort((a, b) => b.gemScore - a.gemScore)
    } else if (sortBy === 'volume') {
      return sorted.sort((a, b) => b.volume24h - a.volume24h)
    } else {
      return sorted.sort((a, b) => b.priceChange24h - a.priceChange24h)
    }
  }, [gems, sortBy])

  return (
    <div className="glass rounded-lg p-4 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold bg-gradient-to-r from-green-400 to-blue-500 bg-clip-text text-transparent">
            💎 Gem Detector
          </h2>
          <p className="text-xs text-gray-400 mt-1">Top 5 high potential picks</p>
        </div>
        <div className="flex space-x-2">
          {(['score', 'volume', 'change'] as const).map((sort) => (
            <button
              key={sort}
              onClick={() => setSortBy(sort)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
                sortBy === sort
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              {sort === 'score' ? 'Gem Score' : sort === 'volume' ? 'Volume' : '24h Change'}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="animate-pulse bg-gray-800/50 rounded-lg p-3 h-24"></div>
          ))}
        </div>
      ) : !sortedGems || sortedGems.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-3xl mb-2">🔍</div>
          <p className="text-gray-400 text-sm">No gems found</p>
          <p className="text-xs text-gray-500 mt-1">Check back later for opportunities</p>
        </div>
      ) : (
        <div className="space-y-2">
          {sortedGems.slice(0, 5).map((gem, index) => {
            const isPositive = gem.priceChange24h > 0

            return (
              <div
                key={`${gem.symbol}-${index}`}
                className="bg-gray-800/30 hover:bg-gray-800/50 rounded-lg p-3 transition border border-gray-700/50 hover:border-blue-500/50"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-0.5">
                      <h3 className="font-bold text-white text-base">{gem.symbol}</h3>
                      <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${
                        gem.gemScore >= 75 ? 'bg-green-500/20 text-green-400' :
                        gem.gemScore >= 60 ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-blue-500/20 text-blue-400'
                      }`}>
                        {gem.gemScore >= 75 ? 'HOT' : gem.gemScore >= 60 ? 'GOOD' : 'OK'}
                      </span>
                    </div>
                    <div className="text-xs text-gray-400">{gem.name}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
                      {gem.gemScore}
                    </div>
                    <div className="text-xs text-gray-400">Score</div>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 mb-2">
                  <div>
                    <div className="text-xs text-gray-500">Price</div>
                    <div className="font-mono text-xs text-white">
                      ${gem.currentPrice.toFixed(gem.currentPrice < 1 ? 4 : 2)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">24h</div>
                    <div className={`font-mono text-xs font-medium ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
                      {isPositive ? '+' : ''}{gem.priceChange24h.toFixed(1)}%
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">MCap</div>
                    <div className="font-mono text-xs text-white">
                      ${gem.marketCap > 1000000 ? `${(gem.marketCap / 1000000).toFixed(1)}M` : `${(gem.marketCap / 1000).toFixed(0)}K`}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">Vol</div>
                    <div className="font-mono text-xs text-white">
                      ${gem.volume24h > 1000000 ? `${(gem.volume24h / 1000000).toFixed(1)}M` : `${(gem.volume24h / 1000).toFixed(0)}K`}
                    </div>
                  </div>
                </div>

                {/* Signal Breakdown - Compact */}
                <div className="flex items-center justify-between text-xs mb-2">
                  <div className="flex items-center space-x-1">
                    <span className="text-gray-500">M:</span>
                    <span className="font-bold text-blue-400">{gem.signals.momentum}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="text-gray-500">V:</span>
                    <span className="font-bold text-purple-400">{gem.signals.volume}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="text-gray-500">Vol:</span>
                    <span className="font-bold text-orange-400">{gem.signals.volatility}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span className="text-gray-500">P:</span>
                    <span className="font-bold text-green-400">{gem.signals.potential}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1">
                  {gem.reasoning.slice(0, 2).map((reason, idx) => (
                    <span
                      key={idx}
                      className="px-1.5 py-0.5 bg-blue-500/10 text-blue-300 text-xs rounded border border-blue-500/20"
                    >
                      {reason}
                    </span>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
