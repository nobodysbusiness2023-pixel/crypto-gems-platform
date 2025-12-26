'use client'

import { memo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useChartStore } from '@/stores/chartStore'
import { mapCoinGeckoToCoinbase } from '@/lib/coinbase'

interface CoinbaseProduct {
  id: string
  symbol: string
  name: string
  current_price: number
  price_change_percentage_24h: number
  total_volume: number
  market_cap: number
  last_updated: string
}

function TrendingCoins() {
  const { setSelectedPair } = useChartStore()

  // Fetch trending coins from aggregated backend endpoint
  const { data: trending, isLoading } = useQuery({
    queryKey: ['market-trending'],
    queryFn: async () => {
      const response = await fetch('/api/market/trends?type=trending&limit=10')
      if (!response.ok) throw new Error('Failed to fetch trending data')
      const data = await response.json()

      // Return volume-sorted coins from aggregated endpoint
      return data.volume || data.coinbase || []
    },
    staleTime: 45000, // 45 seconds
    refetchInterval: 45000,
    refetchOnWindowFocus: false,
  })

  const handleCoinClick = (productId: string) => {
    // Product ID is already in format like "BTC-USD" or "ETH-USDC"
    setSelectedPair(productId.toUpperCase())
    // Scroll to chart if on charts page
    document.getElementById('main-chart')?.scrollIntoView({ behavior: 'smooth' })
  }

  if (isLoading) {
    return (
      <div className="glass rounded-lg p-6">
        <h2 className="text-2xl font-bold mb-4">🔥 Trending Now</h2>
        <div className="space-y-4">
          {[...Array(7)].map((_, i) => (
            <div key={i} className="flex items-center space-x-4 animate-pulse">
              <div className="w-10 h-10 bg-gray-800 rounded-full"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-800 rounded w-1/4"></div>
                <div className="h-3 bg-gray-800 rounded w-1/3"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (!trending || trending.length === 0) {
    return (
      <div className="glass rounded-lg p-6">
        <h2 className="text-2xl font-bold mb-4">🔥 Trending Now</h2>
        <p className="text-gray-400">No trending data available</p>
      </div>
    )
  }

  return (
    <div className="glass rounded-lg p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent">
          🔥 Trending Now
        </h2>
        <span className="text-xs text-gray-400">Top volume USD/USDC pairs</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {trending.map((product, index) => (
          <button
            key={product.id}
            onClick={() => handleCoinClick(product.id)}
            className="flex items-center space-x-4 p-3 rounded-lg hover:bg-gray-800/50 transition cursor-pointer group"
          >
            <div className="flex-shrink-0">
              <span className="text-lg font-bold text-gray-500">#{index + 1}</span>
            </div>
            <div className="flex-1 min-w-0 text-left">
              <div className="flex items-center space-x-2">
                <h3 className="font-semibold text-white group-hover:text-blue-400 transition truncate">
                  {product.symbol}
                </h3>
                <span className="text-xs text-gray-400 uppercase">{product.id}</span>
              </div>
              <div className="flex items-center space-x-2 text-xs text-gray-400">
                <span>${product.current_price.toFixed(product.current_price < 1 ? 4 : 2)}</span>
                <span>•</span>
                <span
                  className={
                    product.price_change_percentage_24h >= 0
                      ? 'text-green-400'
                      : 'text-red-400'
                  }
                >
                  {product.price_change_percentage_24h >= 0 ? '+' : ''}
                  {product.price_change_percentage_24h.toFixed(2)}%
                </span>
              </div>
            </div>
            <div className="flex-shrink-0">
              <div className="text-right">
                <div className="text-xs text-gray-400">
                  Vol: ${product.total_volume >= 1e6
                    ? `${(product.total_volume / 1e6).toFixed(2)}M`
                    : `${(product.total_volume / 1e3).toFixed(2)}K`}
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="mt-4 p-2 bg-gray-800/30 rounded text-xs text-gray-400 text-center">
        Click any coin to load in chart • Sorted by 24h volume
      </div>
    </div>
  )
}

export default memo(TrendingCoins)
