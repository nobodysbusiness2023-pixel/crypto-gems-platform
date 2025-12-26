'use client'

import { useState } from 'react'

export default function ProfitCalculator() {
  const [investment, setInvestment] = useState('')
  const [entryPrice, setEntryPrice] = useState('')
  const [currentPrice, setCurrentPrice] = useState('')
  const [result, setResult] = useState<{
    coins: number
    currentValue: number
    profit: number
    profitPercent: number
  } | null>(null)

  const calculate = () => {
    const inv = parseFloat(investment)
    const entry = parseFloat(entryPrice)
    const current = parseFloat(currentPrice)

    if (!inv || !entry || !current) return

    const coins = inv / entry
    const currentValue = coins * current
    const profit = currentValue - inv
    const profitPercent = ((currentValue - inv) / inv) * 100

    setResult({ coins, currentValue, profit, profitPercent })
  }

  return (
    <div className="glass rounded-lg p-6">
      <h3 className="text-lg font-bold text-white mb-4">💰 Profit/Loss Calculator</h3>

      <div className="space-y-3">
        <div>
          <label className="block text-xs text-gray-400 mb-1">Investment Amount ($)</label>
          <input
            type="number"
            value={investment}
            onChange={(e) => setInvestment(e.target.value)}
            placeholder="1000"
            className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-xs text-gray-400 mb-1">Entry Price ($)</label>
          <input
            type="number"
            value={entryPrice}
            onChange={(e) => setEntryPrice(e.target.value)}
            placeholder="50000"
            className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-xs text-gray-400 mb-1">Current/Target Price ($)</label>
          <input
            type="number"
            value={currentPrice}
            onChange={(e) => setCurrentPrice(e.target.value)}
            placeholder="60000"
            className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
          />
        </div>

        <button
          onClick={calculate}
          className="w-full px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium rounded-lg hover:from-blue-600 hover:to-purple-700 transition text-sm"
        >
          Calculate
        </button>
      </div>

      {result && (
        <div className="mt-4 space-y-2 animate-fade-in">
          <div className="p-3 bg-gray-800/50 rounded-lg">
            <div className="text-xs text-gray-400">Coins</div>
            <div className="text-lg font-bold text-white">{result.coins.toFixed(8)}</div>
          </div>

          <div className="p-3 bg-gray-800/50 rounded-lg">
            <div className="text-xs text-gray-400">Current Value</div>
            <div className="text-lg font-bold text-white">${result.currentValue.toFixed(2)}</div>
          </div>

          <div className={`p-3 rounded-lg ${result.profit >= 0 ? 'bg-green-500/10 border border-green-500/30' : 'bg-red-500/10 border border-red-500/30'}`}>
            <div className="text-xs text-gray-400">Profit/Loss</div>
            <div className={`text-2xl font-bold ${result.profit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {result.profit >= 0 ? '+' : ''}${result.profit.toFixed(2)}
            </div>
            <div className={`text-sm font-medium ${result.profit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {result.profitPercent >= 0 ? '+' : ''}{result.profitPercent.toFixed(2)}%
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
