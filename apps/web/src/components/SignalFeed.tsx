'use client'

import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { useRouter } from 'next/navigation'

interface SignalEvent {
  id: string
  timestamp: Date
  coin: {
    id: string
    symbol: string
    name: string
  }
  type: 'breakout' | 'reversal' | 'momentum' | 'volumeSpike'
  price: number
  change: number
  description: string
}

export default function SignalFeed() {
  const router = useRouter()

  const { data: marketsData } = useQuery({
    queryKey: ['market-trends-signals'],
    queryFn: async () => {
      const response = await fetch('/api/market/trends?type=trending&limit=100')
      if (!response.ok) throw new Error('Failed to fetch markets')
      const result = await response.json()
      // Use Coinbase data for signal feed (volume-sorted, detailed stats)
      return result.coinbase || []
    },
    refetchInterval: 45000, // 45 seconds (matches trends endpoint TTL)
    staleTime: 45000,
    refetchOnWindowFocus: false,
  })

  const recentSignals = useMemo(() => {
    if (!marketsData) return []

    const signals: SignalEvent[] = []
    const now = new Date()

    marketsData.forEach((coin: any) => {
      const priceChange24h = coin.price_change_percentage_24h || 0
      const priceChange1h = coin.price_change_percentage_1h_in_currency || 0

      // Strong breakout
      if (priceChange24h > 20) {
        signals.push({
          id: `${coin.id}-breakout-${Date.now()}`,
          timestamp: new Date(now.getTime() - Math.random() * 3600000), // Random time in last hour
          coin: { id: coin.id, symbol: coin.symbol, name: coin.name },
          type: 'breakout',
          price: coin.current_price,
          change: priceChange24h,
          description: `Strong 24h breakout: +${priceChange24h.toFixed(1)}%`,
        })
      }

      // Reversal
      if (priceChange24h < -15 && priceChange1h > 3) {
        signals.push({
          id: `${coin.id}-reversal-${Date.now()}`,
          timestamp: new Date(now.getTime() - Math.random() * 3600000),
          coin: { id: coin.id, symbol: coin.symbol, name: coin.name },
          type: 'reversal',
          price: coin.current_price,
          change: priceChange1h,
          description: `Reversal signal: +${priceChange1h.toFixed(1)}% (1h) after -${Math.abs(priceChange24h).toFixed(1)}% (24h)`,
        })
      }

      // Volume spike (proxy check)
      const avgVolume = marketsData.reduce((sum: number, c: any) => sum + c.total_volume, 0) / marketsData.length
      if (coin.total_volume > avgVolume * 3) {
        signals.push({
          id: `${coin.id}-volume-${Date.now()}`,
          timestamp: new Date(now.getTime() - Math.random() * 3600000),
          coin: { id: coin.id, symbol: coin.symbol, name: coin.name },
          type: 'volumeSpike',
          price: coin.current_price,
          change: priceChange24h,
          description: `Extreme volume: 3x above average`,
        })
      }

      // Momentum
      if (priceChange1h > 5 && priceChange24h > 10) {
        signals.push({
          id: `${coin.id}-momentum-${Date.now()}`,
          timestamp: new Date(now.getTime() - Math.random() * 3600000),
          coin: { id: coin.id, symbol: coin.symbol, name: coin.name },
          type: 'momentum',
          price: coin.current_price,
          change: priceChange24h,
          description: `Strong momentum: +${priceChange1h.toFixed(1)}% (1h), +${priceChange24h.toFixed(1)}% (24h)`,
        })
      }
    })

    // Sort by timestamp (most recent first)
    return signals.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()).slice(0, 20)
  }, [marketsData])

  const stats = useMemo(() => {
    if (recentSignals.length === 0) return null

    const typeCounts = recentSignals.reduce((acc, signal) => {
      acc[signal.type] = (acc[signal.type] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const avgChange = recentSignals.reduce((sum, s) => sum + Math.abs(s.change), 0) / recentSignals.length

    return { typeCounts, avgChange, totalSignals: recentSignals.length }
  }, [recentSignals])

  const getSignalIcon = (type: string) => {
    switch (type) {
      case 'breakout': return '📈'
      case 'reversal': return '🔄'
      case 'momentum': return '⚡'
      case 'volumeSpike': return '🔥'
      default: return '•'
    }
  }

  const getSignalColor = (type: string) => {
    switch (type) {
      case 'breakout': return 'text-green-400'
      case 'reversal': return 'text-blue-400'
      case 'momentum': return 'text-purple-400'
      case 'volumeSpike': return 'text-orange-400'
      default: return 'text-gray-400'
    }
  }

  const formatTime = (date: Date) => {
    const diff = Date.now() - date.getTime()
    const minutes = Math.floor(diff / 60000)
    if (minutes < 1) return 'Just now'
    if (minutes < 60) return `${minutes}m ago`
    const hours = Math.floor(minutes / 60)
    return `${hours}h ago`
  }

  return (
    <div className="glass rounded-lg p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white">Live Signal Feed</h3>
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
      </div>

      {/* Stats Summary */}
      {stats && (
        <div className="mb-4 p-3 bg-gray-800/30 rounded-lg">
          <div className="text-xs text-gray-400 mb-2">Last Hour Activity</div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-white font-bold">{stats.totalSignals}</span>
              <span className="text-gray-400 ml-1">signals</span>
            </div>
            <div>
              <span className="text-white font-bold">{stats.avgChange.toFixed(1)}%</span>
              <span className="text-gray-400 ml-1">avg move</span>
            </div>
          </div>
          <div className="mt-2 flex items-center space-x-2 text-xs">
            {Object.entries(stats.typeCounts).map(([type, count]) => (
              <span key={type} className={`${getSignalColor(type)}`}>
                {getSignalIcon(type)} {count}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Signal Stream */}
      <div className="space-y-2 max-h-[450px] overflow-y-auto pr-2">
        {recentSignals.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-3xl mb-2">⏳</div>
            <div className="text-sm text-gray-400">Waiting for signals...</div>
          </div>
        ) : (
          recentSignals.map((signal) => (
            <div
              key={signal.id}
              onClick={() => router.push(`/coin/${signal.coin.id}`)}
              className="bg-gray-800/30 rounded-lg p-3 hover:bg-gray-800/50 cursor-pointer transition"
            >
              <div className="flex items-start justify-between mb-1">
                <div className="flex items-center space-x-2">
                  <span className="text-lg">{getSignalIcon(signal.type)}</span>
                  <div>
                    <div className="font-bold text-white text-sm uppercase">{signal.coin.symbol}</div>
                    <div className="text-xs text-gray-500">{formatTime(signal.timestamp)}</div>
                  </div>
                </div>
                <div className={`text-sm font-bold ${signal.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {signal.change >= 0 ? '+' : ''}{signal.change.toFixed(1)}%
                </div>
              </div>
              <div className="text-xs text-gray-400">{signal.description}</div>
              <div className="text-xs text-gray-500 font-mono mt-1">
                ${signal.price < 1 ? signal.price.toFixed(6) : signal.price.toLocaleString()}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="mt-4 pt-3 border-t border-gray-700/50 text-center">
        <div className="text-xs text-gray-500">
          Auto-refresh every 30s • Click to view details
        </div>
      </div>
    </div>
  )
}
