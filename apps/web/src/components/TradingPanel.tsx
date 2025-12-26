'use client'

import { useTradingStore } from '@/stores/tradingStore'
import { useState } from 'react'
import type { StrategyType } from '@/types/trading'

export default function TradingPanel() {
  const {
    strategies,
    autoTradeEnabled,
    positionSizePercent,
    toggleStrategy,
    toggleAutoTrade,
    setPositionSize,
    resetWallet,
    getWalletStats,
  } = useTradingStore()

  const [showResetConfirm, setShowResetConfirm] = useState(false)
  const [activeTab, setActiveTab] = useState<'positions' | 'trades'>('positions')

  const walletStats = getWalletStats()

  const handleReset = () => {
    resetWallet()
    setShowResetConfirm(false)
  }

  const buyStrategies = strategies.filter((s) => s.signalType === 'BUY')
  const sellStrategies = strategies.filter((s) => s.signalType === 'SELL')

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value)
  }

  const formatPercent = (value: number) => {
    const sign = value >= 0 ? '+' : ''
    return `${sign}${value.toFixed(2)}%`
  }

  return (
    <div className="glass rounded-lg p-6 mb-6 animate-fade-in">
      {/* Header Row - Wallet & Controls */}
      <div className="flex items-center justify-between mb-6">
        {/* Wallet Summary */}
        <div className="flex items-center space-x-6">
          <div>
            <p className="text-xs text-gray-400 mb-1">Cash</p>
            <p className="text-lg font-bold text-white">{formatCurrency(walletStats.cash)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-1">Total Value</p>
            <p className="text-lg font-bold text-white">{formatCurrency(walletStats.totalValue)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-1">Total P/L</p>
            <p
              className={`text-lg font-bold ${
                walletStats.totalPnL >= 0 ? 'text-green-400' : 'text-red-400'
              }`}
            >
              {formatCurrency(walletStats.totalPnL)} ({formatPercent(walletStats.totalPnLPercent)})
            </p>
          </div>
          <div className="border-l border-gray-700 pl-6">
            <p className="text-xs text-gray-400 mb-1">Win Rate</p>
            <p className="text-lg font-bold text-blue-400">
              {walletStats.winRate.toFixed(1)}% ({walletStats.winCount}W / {walletStats.lossCount}L)
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center space-x-4">
          {/* Auto-Trade Toggle */}
          <button
            onClick={toggleAutoTrade}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              autoTradeEnabled
                ? 'bg-green-500/20 text-green-400 border border-green-500/50 hover:bg-green-500/30'
                : 'bg-gray-700/50 text-gray-400 border border-gray-600 hover:bg-gray-700'
            }`}
          >
            {autoTradeEnabled ? '🤖 Auto-Trade ON' : '⏸️ Auto-Trade OFF'}
          </button>

          {/* Reset Wallet */}
          {!showResetConfirm ? (
            <button
              onClick={() => setShowResetConfirm(true)}
              className="px-4 py-2 rounded-lg font-medium bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20 transition-all"
            >
              Reset Wallet
            </button>
          ) : (
            <div className="flex items-center space-x-2">
              <p className="text-xs text-gray-400">Are you sure?</p>
              <button
                onClick={handleReset}
                className="px-3 py-1 rounded bg-red-500 text-white text-sm font-medium hover:bg-red-600"
              >
                Yes, Reset
              </button>
              <button
                onClick={() => setShowResetConfirm(false)}
                className="px-3 py-1 rounded bg-gray-700 text-gray-300 text-sm hover:bg-gray-600"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Strategy Controls & Position Size */}
      <div className="grid grid-cols-12 gap-6 mb-6">
        {/* Buy Strategies */}
        <div className="col-span-5">
          <h3 className="text-sm font-semibold text-green-400 mb-3 flex items-center">
            <span className="mr-2">📈</span> Buy Strategies
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {buyStrategies.map((strategy) => (
              <label
                key={strategy.id}
                className="flex items-center space-x-2 cursor-pointer group hover:bg-white/5 p-2 rounded transition-all"
              >
                <input
                  type="checkbox"
                  checked={strategy.enabled}
                  onChange={() => toggleStrategy(strategy.id)}
                  className="w-4 h-4 rounded border-gray-600 bg-gray-800 text-green-500 focus:ring-green-500 focus:ring-offset-gray-900"
                />
                <span className="text-xs text-gray-300 group-hover:text-white">{strategy.name}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Sell Strategies */}
        <div className="col-span-5">
          <h3 className="text-sm font-semibold text-red-400 mb-3 flex items-center">
            <span className="mr-2">📉</span> Sell Strategies
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {sellStrategies.map((strategy) => (
              <label
                key={strategy.id}
                className="flex items-center space-x-2 cursor-pointer group hover:bg-white/5 p-2 rounded transition-all"
              >
                <input
                  type="checkbox"
                  checked={strategy.enabled}
                  onChange={() => toggleStrategy(strategy.id)}
                  className="w-4 h-4 rounded border-gray-600 bg-gray-800 text-red-500 focus:ring-red-500 focus:ring-offset-gray-900"
                />
                <span className="text-xs text-gray-300 group-hover:text-white">{strategy.name}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Position Size Slider */}
        <div className="col-span-2">
          <h3 className="text-sm font-semibold text-blue-400 mb-3 flex items-center">
            <span className="mr-2">💰</span> Position Size
          </h3>
          <div className="space-y-2">
            <input
              type="range"
              min="1"
              max="100"
              value={positionSizePercent}
              onChange={(e) => setPositionSize(Number(e.target.value))}
              className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-gray-700 accent-blue-500"
            />
            <div className="text-center">
              <span className="text-xl font-bold text-blue-400">{positionSizePercent}%</span>
              <p className="text-xs text-gray-500">of cash per trade</p>
            </div>
          </div>
        </div>
      </div>

      {/* Positions & Trades Tabs */}
      <div>
        {/* Tab Headers */}
        <div className="flex items-center space-x-4 border-b border-gray-700 mb-4">
          <button
            onClick={() => setActiveTab('positions')}
            className={`pb-2 px-1 font-medium text-sm transition-all ${
              activeTab === 'positions'
                ? 'text-white border-b-2 border-blue-500'
                : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            Open Positions ({walletStats.positions.length})
          </button>
          <button
            onClick={() => setActiveTab('trades')}
            className={`pb-2 px-1 font-medium text-sm transition-all ${
              activeTab === 'trades'
                ? 'text-white border-b-2 border-blue-500'
                : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            Recent Trades ({walletStats.trades.filter((t) => t.type === 'SELL').length})
          </button>
        </div>

        {/* Positions Table */}
        {activeTab === 'positions' && (
          <div className="overflow-x-auto">
            {walletStats.positions.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-400 text-sm">No open positions</p>
                <p className="text-gray-500 text-xs mt-1">Enable auto-trade to start backtesting</p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-400 border-b border-gray-700">
                    <th className="pb-2">Pair</th>
                    <th className="pb-2">Strategy</th>
                    <th className="pb-2 text-right">Entry Price</th>
                    <th className="pb-2 text-right">Current Price</th>
                    <th className="pb-2 text-right">Quantity</th>
                    <th className="pb-2 text-right">Unrealized P/L</th>
                    <th className="pb-2 text-right">P/L %</th>
                  </tr>
                </thead>
                <tbody>
                  {walletStats.positions.map((position) => (
                    <tr key={position.id} className="border-b border-gray-800 hover:bg-white/5">
                      <td className="py-2 font-medium text-white">{position.pair}</td>
                      <td className="py-2 text-gray-400 text-xs">{position.strategy}</td>
                      <td className="py-2 text-right text-gray-300">
                        {formatCurrency(position.entryPrice)}
                      </td>
                      <td className="py-2 text-right text-gray-300">
                        {formatCurrency(position.currentPrice)}
                      </td>
                      <td className="py-2 text-right text-gray-400 font-mono text-xs">
                        {position.quantity.toFixed(8)}
                      </td>
                      <td
                        className={`py-2 text-right font-medium ${
                          position.unrealizedPnL >= 0 ? 'text-green-400' : 'text-red-400'
                        }`}
                      >
                        {formatCurrency(position.unrealizedPnL)}
                      </td>
                      <td
                        className={`py-2 text-right font-medium ${
                          position.unrealizedPnLPercent >= 0 ? 'text-green-400' : 'text-red-400'
                        }`}
                      >
                        {formatPercent(position.unrealizedPnLPercent)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Trades Table */}
        {activeTab === 'trades' && (
          <div className="overflow-x-auto">
            {walletStats.trades.filter((t) => t.type === 'SELL').length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-400 text-sm">No closed trades yet</p>
                <p className="text-gray-500 text-xs mt-1">Trades will appear here when positions are closed</p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-400 border-b border-gray-700">
                    <th className="pb-2">Time</th>
                    <th className="pb-2">Pair</th>
                    <th className="pb-2">Strategy</th>
                    <th className="pb-2 text-right">Price</th>
                    <th className="pb-2 text-right">Quantity</th>
                    <th className="pb-2 text-right">Realized P/L</th>
                    <th className="pb-2 text-right">P/L %</th>
                  </tr>
                </thead>
                <tbody>
                  {walletStats.trades
                    .filter((t) => t.type === 'SELL')
                    .slice(0, 10)
                    .map((trade) => (
                      <tr key={trade.id} className="border-b border-gray-800 hover:bg-white/5">
                        <td className="py-2 text-gray-400 text-xs">
                          {new Date(trade.timestamp).toLocaleTimeString()}
                        </td>
                        <td className="py-2 font-medium text-white">{trade.pair}</td>
                        <td className="py-2 text-gray-400 text-xs">{trade.strategy}</td>
                        <td className="py-2 text-right text-gray-300">{formatCurrency(trade.price)}</td>
                        <td className="py-2 text-right text-gray-400 font-mono text-xs">
                          {trade.quantity.toFixed(8)}
                        </td>
                        <td
                          className={`py-2 text-right font-medium ${
                            (trade.realizedPnL || 0) >= 0 ? 'text-green-400' : 'text-red-400'
                          }`}
                        >
                          {formatCurrency(trade.realizedPnL || 0)}
                        </td>
                        <td
                          className={`py-2 text-right font-medium ${
                            (trade.realizedPnLPercent || 0) >= 0 ? 'text-green-400' : 'text-red-400'
                          }`}
                        >
                          {formatPercent(trade.realizedPnLPercent || 0)}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
