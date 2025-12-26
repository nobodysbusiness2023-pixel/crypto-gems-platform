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
    if (change > 10) return 'bg-green-600 hover:bg-green-500'
    if (change > 5) return 'bg-green-700 hover:bg-green-600'
    if (change > 0) return 'bg-green-800 hover:bg-green-700'
    if (change > -5) return 'bg-red-800 hover:bg-red-700'
    if (change > -10) return 'bg-red-700 hover:bg-red-600'
    return 'bg-red-600 hover:bg-red-500'
  }

  const getSize = (marketCap: number) => {
    // Larger market cap = larger box
    if (marketCap > 100000000000) return 'col-span-2 row-span-2' // >100B
    if (marketCap > 50000000000) return 'col-span-2' // >50B
    return ''
  }

  return (
    <div className="glass rounded-lg p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-white">🔥 Market Heatmap</h2>
        <div className="flex items-center space-x-2 text-xs">
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-green-600 rounded"></div>
            <span className="text-gray-400">Gainers</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-red-600 rounded"></div>
            <span className="text-gray-400">Losers</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-8 gap-1">
        {filteredCoins.slice(0, 40).map((coin) => {
          const change = coin.price_change_percentage_24h
          return (
            <Link
              key={coin.id}
              href={`/coin/${coin.id}`}
              className={`${getColor(change)} ${getSize(coin.market_cap)} rounded-lg p-2 transition relative overflow-hidden group`}
              title={`${coin.name}: ${change > 0 ? '+' : ''}${change.toFixed(2)}%`}
            >
              <div className="flex flex-col justify-between h-full">
                <div className="text-xs font-bold text-white uppercase truncate">
                  {coin.symbol}
                </div>
                <div className="text-xs font-medium text-white/90 mt-auto">
                  {change > 0 ? '+' : ''}{change.toFixed(1)}%
                </div>
              </div>

              {/* Hover overlay */}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center p-2">
                <div className="text-center">
                  <div className="text-xs font-bold text-white mb-1">{coin.name}</div>
                  <div className="text-xs text-gray-300">
                    ${coin.current_price.toLocaleString()}
                  </div>
                </div>
              </div>
            </Link>
          )
        })}
      </div>

      <div className="mt-4 text-xs text-gray-400 text-center">
        Box size = Market cap | Color = 24h change
      </div>
    </div>
  )
}

export default memo(MarketHeatmap)
