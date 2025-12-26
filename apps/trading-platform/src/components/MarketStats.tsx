'use client'

import { useEffect, useState, memo } from 'react'

interface GlobalData {
  total_market_cap: { usd: number }
  total_volume: { usd: number }
  market_cap_percentage: { btc: number; eth: number }
  market_cap_change_percentage_24h_usd: number
  active_cryptocurrencies: number
}

function MarketStats() {
  const [data, setData] = useState<GlobalData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchGlobalData = async () => {
      try {
        const response = await fetch('/api/coingecko/global')

        if (response.status === 429) {
          console.warn('Rate limited - using cached data')
          setError('Rate limited')
          setLoading(false)
          return
        }

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }

        const result = await response.json()
        setData(result.data)
        setError(null)
      } catch (err) {
        console.error('Error fetching global data:', err)
        setError(err instanceof Error ? err.message : 'Failed to fetch')
      } finally {
        setLoading(false)
      }
    }

    fetchGlobalData()
    // Reduced polling frequency to avoid rate limits: 10 minutes instead of 1 minute
    const interval = setInterval(fetchGlobalData, 600000)
    return () => clearInterval(interval)
  }, [])

  if (loading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="glass rounded-lg p-4 animate-pulse">
            <div className="h-4 bg-gray-800 rounded w-1/2 mb-2"></div>
            <div className="h-6 bg-gray-800 rounded w-3/4"></div>
          </div>
        ))}
      </div>
    )
  }

  // Show message if rate limited but no data yet
  if (error && !data) {
    return (
      <div className="glass rounded-lg p-4 mb-6 text-center">
        <div className="text-yellow-400 text-sm">
          ⚠️ Market stats temporarily unavailable (API rate limit). Refreshing in 10 minutes...
        </div>
      </div>
    )
  }

  if (!data) return null

  const marketCapChange = data.market_cap_change_percentage_24h_usd
  const isPositive = marketCapChange > 0

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6 animate-fade-in">
      {/* Total Market Cap */}
      <div className="glass rounded-lg p-4 hover:bg-gray-800/30 transition">
        <div className="text-xs text-gray-400 mb-1">Total Market Cap</div>
        <div className="text-xl font-bold text-white">
          ${(data.total_market_cap.usd / 1e12).toFixed(2)}T
        </div>
        <div className={`text-sm font-medium ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
          {isPositive ? '▲' : '▼'} {Math.abs(marketCapChange).toFixed(2)}%
        </div>
      </div>

      {/* 24h Volume */}
      <div className="glass rounded-lg p-4 hover:bg-gray-800/30 transition">
        <div className="text-xs text-gray-400 mb-1">24h Volume</div>
        <div className="text-xl font-bold text-white">
          ${(data.total_volume.usd / 1e9).toFixed(0)}B
        </div>
        <div className="text-sm text-gray-400">
          {((data.total_volume.usd / data.total_market_cap.usd) * 100).toFixed(1)}% of MCap
        </div>
      </div>

      {/* BTC Dominance */}
      <div className="glass rounded-lg p-4 hover:bg-gray-800/30 transition">
        <div className="text-xs text-gray-400 mb-1">BTC Dominance</div>
        <div className="text-xl font-bold text-orange-400">
          {data.market_cap_percentage.btc.toFixed(1)}%
        </div>
        <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
          <div
            className="bg-orange-400 h-2 rounded-full transition-all duration-500"
            style={{ width: `${data.market_cap_percentage.btc}%` }}
          />
        </div>
      </div>

      {/* ETH Dominance */}
      <div className="glass rounded-lg p-4 hover:bg-gray-800/30 transition">
        <div className="text-xs text-gray-400 mb-1">ETH Dominance</div>
        <div className="text-xl font-bold text-blue-400">
          {data.market_cap_percentage.eth.toFixed(1)}%
        </div>
        <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
          <div
            className="bg-blue-400 h-2 rounded-full transition-all duration-500"
            style={{ width: `${data.market_cap_percentage.eth}%` }}
          />
        </div>
      </div>
    </div>
  )
}

export default memo(MarketStats)
