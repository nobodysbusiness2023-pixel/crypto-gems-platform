'use client'

import { memo } from 'react'
import { useTopCoins } from '@/hooks/useMarketData'

function LiveTicker() {
  const { data: coins, isLoading } = useTopCoins(20)

  if (isLoading || !coins) {
    return (
      <div className="bg-gray-900 border-b border-gray-800 overflow-hidden">
        <div className="py-3 px-4">
          <div className="flex space-x-8 animate-pulse">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-gray-800 rounded-full"></div>
                <div className="w-20 h-4 bg-gray-800 rounded"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 border-b border-gray-700 overflow-hidden">
      <div className="relative flex overflow-x-hidden">
        <div className="py-3 animate-marquee whitespace-nowrap flex space-x-8">
          {coins.concat(coins).map((coin, index) => (
            <div key={`${coin.id}-${index}`} className="inline-flex items-center space-x-2 px-4">
              <span className="font-semibold text-gray-200">{coin.symbol.toUpperCase()}</span>
              <span className="text-white font-mono">
                ${coin.current_price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
              </span>
              <span
                className={`font-mono text-sm ${
                  coin.price_change_percentage_24h > 0 ? 'text-green-400' : 'text-red-400'
                }`}
              >
                {coin.price_change_percentage_24h > 0 ? '▲' : '▼'}{' '}
                {Math.abs(coin.price_change_percentage_24h).toFixed(2)}%
              </span>
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        @keyframes marquee {
          0% {
            transform: translate(0, 0);
          }
          100% {
            transform: translate(-50%, 0);
          }
        }
        .animate-marquee {
          animation: marquee 30s linear infinite;
        }
      `}</style>
    </div>
  )
}

export default memo(LiveTicker)
