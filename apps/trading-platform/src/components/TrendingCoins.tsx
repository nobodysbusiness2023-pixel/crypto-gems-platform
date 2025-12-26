'use client'

import { memo } from 'react'
import { useTrendingCoins } from '@/hooks/useMarketData'
import Image from 'next/image'
import Link from 'next/link'

function TrendingCoins() {
  const { data: trending, isLoading } = useTrendingCoins()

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
        <span className="text-xs text-gray-400">Updated every 5 minutes</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {trending.slice(0, 10).map((item, index) => (
          <Link
            key={item.item.id}
            href={`/coin/${item.item.id}`}
            className="flex items-center space-x-4 p-3 rounded-lg hover:bg-gray-800/50 transition cursor-pointer group"
          >
            <div className="flex-shrink-0">
              <span className="text-lg font-bold text-gray-500">#{index + 1}</span>
            </div>
            <Image
              src={item.item.large}
              alt={item.item.name}
              width={40}
              height={40}
              className="rounded-full"
              unoptimized
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2">
                <h3 className="font-semibold text-white group-hover:text-blue-400 transition truncate">
                  {item.item.name}
                </h3>
                <span className="text-xs text-gray-400 uppercase">{item.item.symbol}</span>
              </div>
              <div className="flex items-center space-x-2 text-xs text-gray-400">
                <span>Rank #{item.item.market_cap_rank || 'N/A'}</span>
                <span>•</span>
                <span>Score: {item.item.score}</span>
              </div>
            </div>
            <div className="flex-shrink-0">
              <div className="text-right">
                <div className="text-xs text-gray-400">₿ {item.item.price_btc.toFixed(8)}</div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

export default memo(TrendingCoins)
