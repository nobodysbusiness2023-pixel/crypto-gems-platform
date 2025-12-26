'use client'

import { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'

interface MoverData {
  id: string
  symbol: string
  name: string
  current_price: number
  price_change_percentage_24h: number | null
  total_volume: number
  market_cap: number
}

export default function MoversGrid() {
  const router = useRouter()
  const [showType, setShowType] = useState<'gainers' | 'losers'>('gainers')

  // Fetch market data from aggregated endpoint
  const { data: marketsData, isLoading } = useQuery({
    queryKey: ['market-trends-movers'],
    queryFn: async () => {
      const response = await fetch('/api/market/trends')
      if (!response.ok) throw new Error('Failed to fetch markets')
      const result = await response.json()

      // Use Coinbase USD/USDC pairs from aggregated endpoint
      const products = result.coinbase || []
      const data: MoverData[] = products.map((product: any) => ({
        id: product.id,
        symbol: product.symbol,
        name: product.name,
        current_price: product.current_price,
        price_change_percentage_24h: product.price_change_percentage_24h,
        total_volume: product.total_volume,
        market_cap: product.market_cap,
      }))

      return data
    },
    refetchInterval: 45000, // 45 seconds (matches trends endpoint TTL)
    staleTime: 45000,
    refetchOnWindowFocus: false,
  })

  // Get top 10 gainers and losers
  const { topGainers, topLosers } = useMemo(() => {
    if (!marketsData) return { topGainers: [], topLosers: [] }

    const sorted = [...marketsData].filter(coin => coin.price_change_percentage_24h !== null)

    const gainers = sorted
      .filter(coin => (coin.price_change_percentage_24h ?? 0) > 0)
      .sort((a, b) => (b.price_change_percentage_24h ?? 0) - (a.price_change_percentage_24h ?? 0))
      .slice(0, 10)

    const losers = sorted
      .filter(coin => (coin.price_change_percentage_24h ?? 0) < 0)
      .sort((a, b) => (a.price_change_percentage_24h ?? 0) - (b.price_change_percentage_24h ?? 0))
      .slice(0, 10)

    return { topGainers: gainers, topLosers: losers }
  }, [marketsData])

  const displayData = showType === 'gainers' ? topGainers : topLosers

  const formatNumber = (num: number, decimals: number = 2) => {
    if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`
    if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`
    if (num >= 1e3) return `$${(num / 1e3).toFixed(2)}K`
    return `$${num.toFixed(decimals)}`
  }

  return (
    <div className="relative">
      {/* Geometric Header */}
      <div className="relative mb-8">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 via-purple-600/20 to-pink-600/20 transform -skew-y-1"></div>
        <div className="relative p-6 border-2 border-gray-700">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-black text-white uppercase tracking-wider">Market Movers</h2>
            <div className="flex gap-3">
              <button
                onClick={() => setShowType('gainers')}
                className={`px-6 py-2 font-bold uppercase tracking-wide transition-all transform hover:scale-105 ${
                  showType === 'gainers'
                    ? 'bg-green-600 text-white clip-path-pentagon'
                    : 'bg-gray-800 text-gray-400 clip-path-pentagon'
                }`}
              >
                🚀 Gainers
              </button>
              <button
                onClick={() => setShowType('losers')}
                className={`px-6 py-2 font-bold uppercase tracking-wide transition-all transform hover:scale-105 ${
                  showType === 'losers'
                    ? 'bg-red-600 text-white clip-path-pentagon'
                    : 'bg-gray-800 text-gray-400 clip-path-pentagon'
                }`}
              >
                📉 Losers
              </button>
            </div>
          </div>
          <p className="text-gray-400 mt-2 text-sm">Coinbase USD/USDC Pairs • Top 10 • 24H Performance</p>
        </div>
      </div>

      {/* Geometric Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {isLoading ? (
          Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="h-32 bg-gray-800/30 rounded animate-pulse"></div>
          ))
        ) : (
          displayData.map((coin, index) => {
            const change = coin.price_change_percentage_24h ?? 0
            const isPositive = change > 0

            return (
              <div
                key={coin.id}
                onClick={() => router.push(`/market/${coin.id}`)}
                className="group relative cursor-pointer transform hover:scale-105 transition-all duration-200"
              >
                {/* Geometric Border Effect */}
                <div className={`absolute inset-0 bg-gradient-to-br ${
                  isPositive
                    ? 'from-green-600/30 via-green-500/20 to-green-400/10'
                    : 'from-red-600/30 via-red-500/20 to-red-400/10'
                } transform rotate-1 group-hover:rotate-0 transition-transform`}></div>

                {/* Card Content */}
                <div className="relative bg-gray-900 border-2 border-gray-700 p-5">
                  {/* Rank Badge - Geometric */}
                  <div className={`absolute -top-3 -left-3 w-10 h-10 flex items-center justify-center font-black text-sm ${
                    isPositive ? 'bg-green-600' : 'bg-red-600'
                  } text-white transform rotate-45`}>
                    <span className="-rotate-45">#{index + 1}</span>
                  </div>

                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-2xl font-black text-white uppercase tracking-wider">{coin.symbol}</span>
                        <span className={`px-3 py-1 text-xs font-bold ${
                          isPositive ? 'bg-green-600/20 text-green-400' : 'bg-red-600/20 text-red-400'
                        } border ${
                          isPositive ? 'border-green-600' : 'border-red-600'
                        }`}>
                          {isPositive ? '+' : ''}{change.toFixed(2)}%
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 uppercase tracking-wide">{coin.name}</p>
                    </div>
                  </div>

                  {/* Price & Stats - Geometric Layout */}
                  <div className="grid grid-cols-3 gap-3 mt-4">
                    <div className="bg-gray-800/50 p-2 border-l-2 border-blue-500">
                      <p className="text-xs text-gray-500 uppercase">Price</p>
                      <p className="text-sm font-mono font-bold text-white">
                        {coin.current_price < 1
                          ? `$${coin.current_price.toFixed(6)}`
                          : `$${coin.current_price.toLocaleString()}`}
                      </p>
                    </div>
                    <div className="bg-gray-800/50 p-2 border-l-2 border-purple-500">
                      <p className="text-xs text-gray-500 uppercase">Volume</p>
                      <p className="text-sm font-mono font-bold text-white">{formatNumber(coin.total_volume)}</p>
                    </div>
                    <div className="bg-gray-800/50 p-2 border-l-2 border-pink-500">
                      <p className="text-xs text-gray-500 uppercase">MCap</p>
                      <p className="text-sm font-mono font-bold text-white">{formatNumber(coin.market_cap)}</p>
                    </div>
                  </div>

                  {/* Hover Indicator */}
                  <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Geometric Footer */}
      <div className="mt-8 p-4 bg-gray-800/30 border-2 border-gray-700 transform -skew-x-1">
        <p className="text-center text-sm text-gray-400 skew-x-1">
          <span className="font-bold text-white">Live Data</span> • Updates every 30s • Click any card to view details
        </p>
      </div>
    </div>
  )
}
