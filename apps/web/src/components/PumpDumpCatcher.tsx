'use client'

import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { useMemo, useState, useEffect } from 'react'
import { useAllowedCoins, filterAllowedCoins } from '@/hooks/useAllowedCoins'

interface PumpDumpCoin {
  symbol: string
  name: string
  priceChange: number
  currentPrice: string
  volume: string
  timestamp: number
  type: 'PUMP' | 'DUMP'
  detectedAt: number // When we detected this move
}

export default function PumpDumpCatcher() {
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())
  const [currentTime, setCurrentTime] = useState<Date>(new Date())

  // Fetch allowed coins from Coinbase/Kraken
  const { data: allowedCoinsData } = useAllowedCoins()

  // Update current time every second for accurate relative timestamps
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  // Fetch pump/dump data from aggregated backend endpoint
  const { data: whaleData, refetch: refetchPumpDumps, isFetching } = useQuery({
    queryKey: ['market-whales', allowedCoinsData?.symbols],
    queryFn: async () => {
      const response = await axios.get('/api/market/whales')
      return response.data
    },
    enabled: !!allowedCoinsData?.symbols,
    staleTime: 60000, // 60 seconds (optimized)
    refetchInterval: 60000, // 60 seconds (optimized)
    refetchOnWindowFocus: false,
  })

  // Transform whale data to pump/dump format and filter by allowed coins
  const pumpDumps = useMemo(() => {
    if (!whaleData || !allowedCoinsData?.symbols) return []

    const allowedSet = new Set(allowedCoinsData.symbols.map((s: string) => s.toUpperCase()))
    const results: PumpDumpCoin[] = []
    const now = Date.now()

    // Process pumps
    whaleData.pumps?.data?.forEach((pump: any) => {
      const baseSymbol = pump.symbol.replace('USDT', '')
      if (allowedSet.has(baseSymbol)) {
        results.push({
          symbol: baseSymbol,
          name: baseSymbol,
          priceChange: pump.priceChange5m,
          currentPrice: '0', // Not needed for display
          volume: pump.volume24h?.toString() || '0',
          timestamp: now,
          detectedAt: now,
          type: 'PUMP',
        })
      }
    })

    // Process dumps
    whaleData.dumps?.data?.forEach((dump: any) => {
      const baseSymbol = dump.symbol.replace('USDT', '')
      if (allowedSet.has(baseSymbol)) {
        results.push({
          symbol: baseSymbol,
          name: baseSymbol,
          priceChange: dump.priceChange5m,
          currentPrice: '0', // Not needed for display
          volume: dump.volume24h?.toString() || '0',
          timestamp: now,
          detectedAt: now,
          type: 'DUMP',
        })
      }
    })

    // Sort by absolute price change (biggest moves first)
    const sorted = results.sort((a, b) => Math.abs(b.priceChange) - Math.abs(a.priceChange))

    return sorted
  }, [whaleData, allowedCoinsData])

  // Update last update time when data changes
  useEffect(() => {
    if (whaleData) {
      setLastUpdate(new Date())
    }
  }, [whaleData])

  const pumps = useMemo(() => pumpDumps?.filter((coin) => coin.type === 'PUMP') || [], [pumpDumps])
  const dumps = useMemo(() => pumpDumps?.filter((coin) => coin.type === 'DUMP') || [], [pumpDumps])

  // Get relative time (e.g., "2 min ago", "just now")
  const getRelativeTime = (timestamp: number) => {
    const seconds = Math.floor((currentTime.getTime() - timestamp) / 1000)

    if (seconds < 10) return 'just now'
    if (seconds < 60) return `${seconds}s ago`

    const minutes = Math.floor(seconds / 60)
    if (minutes < 60) return `${minutes}m ago`

    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours}h ago`

    return 'over 24h ago'
  }

  // Manual refresh handler
  const handleRefresh = async () => {
    await refetchPumpDumps()
  }

  return (
    <div className="glass rounded-lg border border-gray-800 overflow-hidden">
      <div className="bg-gradient-to-r from-yellow-600/20 to-red-600/20 border-b border-gray-800 px-4 py-3">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-bold text-white uppercase tracking-wide">Pump & Dump Catcher</h2>
          <button
            onClick={handleRefresh}
            disabled={isFetching}
            className="px-3 py-1 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white text-xs font-medium rounded transition flex items-center space-x-1"
          >
            {isFetching ? (
              <>
                <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Updating...</span>
              </>
            ) : (
              <>
                <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span>Refresh</span>
              </>
            )}
          </button>
        </div>
        <div className="flex items-center justify-between text-xs">
          <div className="text-gray-400">5min • 3%+ moves</div>
          <div className="text-gray-500">
            Updated: {getRelativeTime(lastUpdate.getTime())}
          </div>
        </div>
      </div>

      <div className="p-4">
        {/* Pumps Section */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-bold text-green-400 uppercase flex items-center space-x-1">
              <span>🚀</span>
              <span>Pumps</span>
            </h3>
            <span className="text-xs text-gray-500">{pumps.length} detected</span>
          </div>

          {pumps.length === 0 ? (
            <div className="text-center py-3 text-xs text-gray-500">
              No pumps detected yet
            </div>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {pumps.slice(0, 5).map((coin, index) => (
                <div
                  key={`${coin.symbol}-${coin.detectedAt}-${index}`}
                  className="bg-green-500/10 border border-green-500/30 rounded p-2 hover:bg-green-500/20 transition"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-bold text-white text-sm">{coin.symbol}</div>
                      <div className="text-xs text-green-400 font-medium">{getRelativeTime(coin.detectedAt)}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-green-400 font-bold text-sm">
                        +{coin.priceChange.toFixed(2)}%
                      </div>
                      <div className="text-xs text-gray-400">${parseFloat(coin.currentPrice).toFixed(6)}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Dumps Section */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-bold text-red-400 uppercase flex items-center space-x-1">
              <span>💥</span>
              <span>Dumps</span>
            </h3>
            <span className="text-xs text-gray-500">{dumps.length} detected</span>
          </div>

          {dumps.length === 0 ? (
            <div className="text-center py-3 text-xs text-gray-500">
              No dumps detected yet
            </div>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {dumps.slice(0, 5).map((coin, index) => (
                <div
                  key={`${coin.symbol}-${coin.detectedAt}-${index}`}
                  className="bg-red-500/10 border border-red-500/30 rounded p-2 hover:bg-red-500/20 transition"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-bold text-white text-sm">{coin.symbol}</div>
                      <div className="text-xs text-red-400 font-medium">{getRelativeTime(coin.detectedAt)}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-red-400 font-bold text-sm">
                        {coin.priceChange.toFixed(2)}%
                      </div>
                      <div className="text-xs text-gray-400">${parseFloat(coin.currentPrice).toFixed(6)}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-4 pt-3 border-t border-gray-700/50">
          <div className="text-xs text-gray-500 text-center">
            Monitoring top 30 USD pairs • Auto-refresh every 60s
          </div>
        </div>
      </div>
    </div>
  )
}
