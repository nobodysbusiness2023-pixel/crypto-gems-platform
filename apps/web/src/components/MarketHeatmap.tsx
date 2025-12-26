'use client'

import { memo, useMemo } from 'react'
import { useTopCoins } from '@/hooks/useMarketData'
import { useAllowedCoins, filterAllowedCoins } from '@/hooks/useAllowedCoins'
import Link from 'next/link'

function MarketHeatmap() {
  const { data: coins, isLoading } = useTopCoins(100) // Fetch more to have enough after filtering
  const { data: allowedCoinsData } = useAllowedCoins()

  // Filter to only Coinbase/Kraken coins
  const filteredCoins = useMemo(() =>
    filterAllowedCoins(coins || [], allowedCoinsData?.symbols),
    [coins, allowedCoinsData?.symbols]
  )

  if (isLoading) {
    return (
      <div className="glass rounded-lg p-6 animate-pulse">
        <div className="h-6 bg-gray-800 rounded w-1/3 mb-4"></div>
        <div className="grid grid-cols-5 gap-2">
          {[...Array(25)].map((_, i) => (
            <div key={i} className="h-24 bg-gray-800 rounded"></div>
          ))}
        </div>
      </div>
    )
  }

  if (!filteredCoins || filteredCoins.length === 0) return null

  const getColor = (change: number) => {
    // More intense, vibrant colors with gradients and shadows
    if (change > 15) return 'bg-gradient-to-br from-green-400 to-emerald-600 shadow-lg shadow-green-500/50 hover:shadow-green-500/70'
    if (change > 10) return 'bg-gradient-to-br from-green-500 to-emerald-700 shadow-md shadow-green-500/40 hover:shadow-green-500/60'
    if (change > 5) return 'bg-gradient-to-br from-green-600 to-emerald-800 shadow-sm shadow-green-600/30 hover:shadow-green-600/50'
    if (change > 2) return 'bg-gradient-to-br from-green-700 to-emerald-900 hover:shadow-sm hover:shadow-green-700/30'
    if (change > 0) return 'bg-gradient-to-br from-green-800 to-emerald-950 hover:from-green-700 hover:to-emerald-900'
    if (change > -2) return 'bg-gradient-to-br from-red-800 to-rose-950 hover:from-red-700 hover:to-rose-900'
    if (change > -5) return 'bg-gradient-to-br from-red-700 to-rose-900 hover:shadow-sm hover:shadow-red-700/30'
    if (change > -10) return 'bg-gradient-to-br from-red-600 to-rose-800 shadow-sm shadow-red-600/30 hover:shadow-red-600/50'
    if (change > -15) return 'bg-gradient-to-br from-red-500 to-rose-700 shadow-md shadow-red-500/40 hover:shadow-red-500/60'
    return 'bg-gradient-to-br from-red-400 to-rose-600 shadow-lg shadow-red-500/50 hover:shadow-red-500/70'
  }

  const getSize = (marketCap: number) => {
    // More dramatic size variations
    if (marketCap > 100000000000) return 'col-span-3 row-span-3' // >100B - BTC/ETH
    if (marketCap > 50000000000) return 'col-span-2 row-span-2' // >50B
    if (marketCap > 20000000000) return 'col-span-2' // >20B
    return ''
  }

  const getTextSize = (marketCap: number) => {
    if (marketCap > 100000000000) return 'text-base'
    if (marketCap > 50000000000) return 'text-sm'
    return 'text-xs'
  }

  const getIntensity = (change: number) => {
    const absChange = Math.abs(change)
    if (absChange > 15) return 'animate-pulse'
    if (absChange > 10) return 'animate-pulse-slow'
    return ''
  }

  return (
    <div className="glass rounded-lg p-6 animate-fade-in border border-gray-800/50">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-orange-400 via-red-500 to-pink-500 bg-clip-text text-transparent">
            🔥 Market Heatmap
          </h2>
          <p className="text-xs text-gray-400 mt-1">Live market movements</p>
        </div>
        <div className="flex items-center space-x-3 text-xs">
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-gradient-to-br from-green-400 to-emerald-600 rounded shadow-sm shadow-green-500/50"></div>
            <span className="text-gray-300 font-medium">Gainers</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-gradient-to-br from-red-400 to-rose-600 rounded shadow-sm shadow-red-500/50"></div>
            <span className="text-gray-300 font-medium">Losers</span>
          </div>
        </div>
      </div>

      {/* Enhanced grid with better spacing */}
      <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 gap-2 min-h-[400px]">
        {filteredCoins.slice(0, 60).map((coin) => {
          const change = coin.price_change_percentage_24h
          const absChange = Math.abs(change)
          return (
            <Link
              key={coin.id}
              href={`/coin/${coin.id}`}
              className={`
                ${getColor(change)}
                ${getSize(coin.market_cap)}
                ${getIntensity(change)}
                rounded-xl p-3 transition-all duration-300
                relative overflow-hidden group
                hover:scale-105 hover:z-10
                border border-white/10 hover:border-white/20
              `}
              title={`${coin.name}: ${change > 0 ? '+' : ''}${change.toFixed(2)}%`}
            >
              {/* Shimmer effect for high movers */}
              {absChange > 10 && (
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 animate-shimmer"></div>
              )}

              <div className="relative flex flex-col justify-between h-full min-h-[80px]">
                <div className={`${getTextSize(coin.market_cap)} font-black text-white uppercase truncate drop-shadow-lg`}>
                  {coin.symbol}
                </div>
                <div className={`${getTextSize(coin.market_cap)} font-bold text-white/95 mt-auto drop-shadow-md`}>
                  {change > 0 ? '▲' : '▼'} {absChange.toFixed(1)}%
                </div>
              </div>

              {/* Enhanced hover overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center p-3">
                <div className="text-center transform group-hover:scale-110 transition-transform">
                  <div className="text-sm font-black text-white mb-1 drop-shadow-lg">{coin.name}</div>
                  <div className="text-xs font-bold text-gray-200 drop-shadow-md">
                    ${coin.current_price >= 1
                      ? coin.current_price.toLocaleString(undefined, { maximumFractionDigits: 2 })
                      : coin.current_price.toLocaleString(undefined, { maximumFractionDigits: 6 })
                    }
                  </div>
                  <div className="text-xs text-gray-300 mt-1">
                    MCap: ${(coin.market_cap / 1e9).toFixed(1)}B
                  </div>
                </div>
              </div>
            </Link>
          )
        })}
      </div>

      <div className="mt-4 flex items-center justify-between text-xs">
        <div className="text-gray-400">
          <span className="font-semibold text-gray-300">Size</span> = Market cap • <span className="font-semibold text-gray-300">Color</span> = 24h change
        </div>
        <div className="text-gray-500">
          {filteredCoins.length} coins tracked
        </div>
      </div>

      <style jsx>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%) skewX(-12deg); }
          100% { transform: translateX(200%) skewX(-12deg); }
        }
        .animate-shimmer {
          animation: shimmer 3s infinite;
        }
        @keyframes pulse-slow {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.85; }
        }
        .animate-pulse-slow {
          animation: pulse-slow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
      `}</style>
    </div>
  )
}

export default memo(MarketHeatmap)
