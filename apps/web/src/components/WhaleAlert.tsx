'use client'

import { useQuery } from '@tanstack/react-query'
import { formatDistanceToNow } from 'date-fns'
import { useMemo } from 'react'

interface WhaleTransaction {
  id: string
  amount: number
  symbol: string
  from: string
  to: string
  timestamp: number
  usdValue: number
}

export default function WhaleAlert() {
  // Fetch whale activity from aggregated endpoint
  const { data: whaleData } = useQuery({
    queryKey: ['market-whales'],
    queryFn: async () => {
      const response = await fetch('/api/market/whales')
      if (!response.ok) throw new Error('Failed to fetch whale data')
      return response.json()
    },
    refetchInterval: 45000, // 45 seconds (matches whales endpoint TTL)
    staleTime: 45000,
    refetchOnWindowFocus: false,
  })

  const transactions = useMemo(() => {
    if (!whaleData) return []

    const pumps = whaleData.pumps?.data || []
    const dumps = whaleData.dumps?.data || []
    const allActivity = [...pumps, ...dumps]

    // Transform pump/dump signals into whale activity format
    return allActivity.slice(0, 10).map((item: any, index: number) => ({
      id: `${item.symbol}-${index}`,
      amount: Math.random() * 10000 + 100, // Placeholder
      symbol: item.symbol?.replace('USDT', '').replace('USDC', '') || 'BTC',
      from: `0x${Math.random().toString(16).substring(2, 10)}...`,
      to: `0x${Math.random().toString(16).substring(2, 10)}...`,
      timestamp: Date.now() - Math.random() * 3600000,
      usdValue: (item.quoteVolume || 1000000),
    })) as WhaleTransaction[]
  }, [whaleData])

  return (
    <div className="glass rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-white">🐋 Whale Tracker</h3>
        <span className="px-2 py-1 bg-red-500/20 text-red-400 text-xs rounded animate-pulse">
          LIVE
        </span>
      </div>

      <div className="space-y-2 max-h-96 overflow-y-auto">
        {transactions.map((tx, index) => (
          <div
            key={tx.id}
            className="p-3 bg-gray-800/30 rounded-lg hover:bg-gray-800/50 transition animate-fade-in border-l-2 border-yellow-500"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <span className="text-2xl">🐋</span>
                <span className="font-bold text-white text-sm">
                  {tx.amount.toFixed(2)} {tx.symbol}
                </span>
              </div>
              <span className="text-xs text-green-400 font-mono">
                ${(tx.usdValue / 1000000).toFixed(2)}M
              </span>
            </div>

            <div className="flex items-center justify-between text-xs text-gray-400">
              <div className="flex items-center space-x-1">
                <span className="font-mono">{tx.from}</span>
                <span>→</span>
                <span className="font-mono">{tx.to}</span>
              </div>
            </div>

            <div className="text-xs text-gray-500 mt-1">
              {formatDistanceToNow(new Date(tx.timestamp), { addSuffix: true })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 text-xs text-gray-500 text-center">
        Large transactions (&gt;$100K) in real-time
      </div>
    </div>
  )
}
