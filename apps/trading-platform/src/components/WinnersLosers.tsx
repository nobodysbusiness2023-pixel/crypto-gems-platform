'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useChartStore } from '@/stores/chartStore'
import { mapCoinGeckoToCoinbase } from '@/lib/coinbase'

interface CoinMarket {
  id: string
  symbol: string
  name: string
  current_price: number
  price_change_percentage_24h: number
  market_cap: number
  total_volume: number
}

export default function WinnersLosers() {
  const [timeframe, setTimeframe] = useState<'1h' | '24h' | '7d'>('24h')
  const { setSelectedPair } = useChartStore()

  // Fetch top coins for gainers/losers from Binance
  const { data: marketsData, isLoading } = useQuery({
    queryKey: ['binance-winners-losers', timeframe],
    queryFn: async () => {
      const response = await fetch('/api/binance/ticker/24hr')
      if (!response.ok) throw new Error('Failed to fetch markets data')
      const allTickers = await response.json()

      // Filter for USDT pairs
      const usdtPairs = allTickers
        .filter((ticker: any) => ticker.symbol.endsWith('USDT'))
        .map((ticker: any) => {
          const baseSymbol = ticker.symbol.replace('USDT', '')
          return {
            id: ticker.symbol.toLowerCase(),
            symbol: baseSymbol,
            name: baseSymbol,
            current_price: parseFloat(ticker.lastPrice),
            price_change_percentage_24h: parseFloat(ticker.priceChangePercent),
            market_cap: 0,
            total_volume: parseFloat(ticker.quoteVolume),
          }
        })

      return usdtPairs as CoinMarket[]
    },
    refetchInterval: 30000, // 30 seconds
    staleTime: 20000,
  })

  // Get top gainers and losers
  const topGainers = marketsData
    ?.filter((c) => c.price_change_percentage_24h !== null && c.price_change_percentage_24h !== undefined)
    .sort((a, b) => (b.price_change_percentage_24h || 0) - (a.price_change_percentage_24h || 0))
    .slice(0, 5) || []

  const topLosers = marketsData
    ?.filter((c) => c.price_change_percentage_24h !== null && c.price_change_percentage_24h !== undefined)
    .sort((a, b) => (a.price_change_percentage_24h || 0) - (b.price_change_percentage_24h || 0))
    .slice(0, 5) || []

  const handleCoinClick = (coinId: string) => {
    const pair = mapCoinGeckoToCoinbase(coinId)
    setSelectedPair(pair)
    // Scroll to chart
    document.getElementById('main-chart')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="glass rounded-lg p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white">Winners & Losers</h3>
        <div className="text-2xl">📊</div>
      </div>

      {/* Timeframe Selector */}
      <div className="flex space-x-2 mb-4">
        {(['1h', '24h', '7d'] as const).map((tf) => (
          <button
            key={tf}
            onClick={() => setTimeframe(tf)}
            className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              timeframe === tf
                ? 'bg-blue-500 text-white'
                : 'bg-gray-800/50 text-gray-400 hover:bg-gray-800'
            }`}
          >
            {tf.toUpperCase()}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="py-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
          <p className="text-gray-400 text-xs">Loading...</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Top Gainers */}
          <div>
            <div className="flex items-center space-x-2 mb-3">
              <div className="text-lg">🔥</div>
              <h4 className="text-sm font-bold text-green-400">Top Gainers</h4>
            </div>
            <div className="space-y-2">
              {topGainers.map((coin, index) => (
                <button
                  key={coin.id}
                  onClick={() => handleCoinClick(coin.id)}
                  className="w-full flex items-center justify-between p-2.5 rounded-lg bg-gray-800/30 hover:bg-gray-800/50 border border-gray-700/50 hover:border-green-500/50 transition group"
                >
                  <div className="flex items-center space-x-2">
                    <div className="text-xs font-medium text-gray-400 w-4">
                      {index + 1}
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-medium text-white group-hover:text-green-400 transition">
                        {coin.symbol.toUpperCase()}
                      </div>
                      <div className="text-xs text-gray-500">
                        ${coin.current_price.toFixed(coin.current_price < 1 ? 4 : 2)}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-green-400">
                      +{coin.price_change_percentage_24h?.toFixed(2)}%
                    </div>
                    <div className="text-xs text-gray-500">
                      📈
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-gray-700/50"></div>

          {/* Top Losers */}
          <div>
            <div className="flex items-center space-x-2 mb-3">
              <div className="text-lg">📉</div>
              <h4 className="text-sm font-bold text-red-400">Top Losers</h4>
            </div>
            <div className="space-y-2">
              {topLosers.map((coin, index) => (
                <button
                  key={coin.id}
                  onClick={() => handleCoinClick(coin.id)}
                  className="w-full flex items-center justify-between p-2.5 rounded-lg bg-gray-800/30 hover:bg-gray-800/50 border border-gray-700/50 hover:border-red-500/50 transition group"
                >
                  <div className="flex items-center space-x-2">
                    <div className="text-xs font-medium text-gray-400 w-4">
                      {index + 1}
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-medium text-white group-hover:text-red-400 transition">
                        {coin.symbol.toUpperCase()}
                      </div>
                      <div className="text-xs text-gray-500">
                        ${coin.current_price.toFixed(coin.current_price < 1 ? 4 : 2)}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-red-400">
                      {coin.price_change_percentage_24h?.toFixed(2)}%
                    </div>
                    <div className="text-xs text-gray-500">
                      📉
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="mt-4 p-2 bg-gray-800/30 rounded text-xs text-gray-400 text-center">
        Click any coin to load in chart • Updates every minute
      </div>
    </div>
  )
}
