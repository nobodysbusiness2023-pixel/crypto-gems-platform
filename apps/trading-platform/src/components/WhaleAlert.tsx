'use client'

import { useEffect, useState } from 'react'
import { formatDistanceToNow } from 'date-fns'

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
  const [transactions, setTransactions] = useState<WhaleTransaction[]>([])

  useEffect(() => {
    // Mock whale transactions (in production, use Whale Alert API)
    const generateMockTransaction = (): WhaleTransaction => {
      const symbols = ['BTC', 'ETH', 'USDT', 'BNB', 'XRP', 'SOL']
      const symbol = symbols[Math.floor(Math.random() * symbols.length)]
      const amount = Math.random() * 10000 + 100
      const usdValue = amount * (symbol === 'BTC' ? 50000 : symbol === 'ETH' ? 3000 : 1)

      return {
        id: Math.random().toString(36),
        amount,
        symbol,
        from: `0x${Math.random().toString(16).substring(2, 10)}...`,
        to: `0x${Math.random().toString(16).substring(2, 10)}...`,
        timestamp: Date.now() - Math.random() * 3600000,
        usdValue,
      }
    }

    // Initial transactions
    setTransactions(Array.from({ length: 5 }, generateMockTransaction))

    // Add new transaction every 15 seconds
    const interval = setInterval(() => {
      setTransactions((prev) => [generateMockTransaction(), ...prev.slice(0, 9)])
    }, 15000)

    return () => clearInterval(interval)
  }, [])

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
