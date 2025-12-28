'use client'

import { useState, useEffect, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useChartStore } from '@/stores/chartStore'

export default function PairSelector() {
  const {
    selectedPair,
    setSelectedPair,
    favoritePairs,
    recentPairs,
    toggleFavorite,
    timeframe,
    setTimeframe,
  } = useChartStore()

  const [searchQuery, setSearchQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<'all' | 'favorites' | 'recent'>('recent')

  // Fetch all trading pairs from aggregated endpoint
  const { data: allPairs, isLoading } = useQuery({
    queryKey: ['market-price-pairs'],
    queryFn: async () => {
      const response = await fetch('/api/market/price?source=coinbase')
      if (!response.ok) throw new Error('Failed to fetch pairs')
      const result = await response.json()
      // Transform Coinbase products to pair format
      return (result.coinbase || []).map((product: any) => ({
        id: product.product_id,
        base_currency: product.product?.base_currency_id || 'UNKNOWN',
        quote_currency: product.product?.quote_currency_id || 'USD',
        display_name: product.product?.display_name || product.product_id,
        trading_disabled: false,
      }))
    },
    staleTime: 10000, // 10 seconds (matches price endpoint TTL)
  })

  // Filter to USD pairs only
  const usdPairs = useMemo(() => {
    if (!allPairs) return []
    return allPairs
      .filter((p) => p.id?.endsWith('-USD') && !p.trading_disabled)
      .sort((a, b) => a.base_currency.localeCompare(b.base_currency))
  }, [allPairs])

  // Filter pairs based on search
  const filteredPairs = useMemo(() => {
    if (!usdPairs) return []

    let pairs = usdPairs

    // Filter by tab
    if (activeTab === 'favorites') {
      pairs = pairs.filter((p) => favoritePairs.includes(p.id))
    } else if (activeTab === 'recent') {
      pairs = pairs.filter((p) => recentPairs.includes(p.id))
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      pairs = pairs.filter(
        (p) =>
          p.base_currency.toLowerCase().includes(query) ||
          p.display_name.toLowerCase().includes(query)
      )
    }

    return pairs
  }, [usdPairs, searchQuery, activeTab, favoritePairs, recentPairs])

  const handleSelectPair = (pairId: string) => {
    setSelectedPair(pairId)
    setIsOpen(false)
    setSearchQuery('')
  }

  const handleToggleFavorite = (e: React.MouseEvent, pairId: string) => {
    e.stopPropagation()
    toggleFavorite(pairId)
  }

  const timeframes = [
    { value: '5m', label: '5min' },
    { value: '15m', label: '15min' },
    { value: '1h', label: '1hr' },
    { value: '4h', label: '4hr' },
    { value: '1d', label: 'Day' },
  ] as const

  return (
    <div className="glass rounded-lg p-6 animate-fade-in">
      <h3 className="text-lg font-bold text-white mb-4">Trading Pair</h3>

      {/* Selected Pair Display */}
      <div className="w-full flex items-center justify-between bg-gray-800/50 hover:bg-gray-800 rounded-lg p-3 transition mb-4">
        <div className="flex items-center space-x-2 flex-1 cursor-pointer" onClick={() => setIsOpen(!isOpen)}>
          <span className="text-lg font-bold text-white">{selectedPair}</span>
          <span
            onClick={(e) => handleToggleFavorite(e, selectedPair)}
            className="text-yellow-500 hover:scale-110 transition cursor-pointer"
          >
            {favoritePairs.includes(selectedPair) ? '⭐' : '☆'}
          </span>
        </div>
        <div className="text-gray-400 cursor-pointer" onClick={() => setIsOpen(!isOpen)}>{isOpen ? '▲' : '▼'}</div>
      </div>

      {/* Dropdown Panel */}
      {isOpen && (
        <div className="mb-4 bg-gray-800/30 rounded-lg border border-gray-700/50">
          {/* Search Bar */}
          <div className="p-3 border-b border-gray-700/50">
            <input
              type="text"
              placeholder="Search pairs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-900/50 text-white px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              autoFocus
            />
          </div>

          {/* Tabs */}
          <div className="flex border-b border-gray-700/50">
            <button
              onClick={() => setActiveTab('recent')}
              className={`flex-1 px-3 py-2 text-xs font-medium transition ${
                activeTab === 'recent'
                  ? 'text-blue-400 border-b-2 border-blue-400'
                  : 'text-gray-400 hover:text-gray-300'
              }`}
            >
              Recent
            </button>
            <button
              onClick={() => setActiveTab('favorites')}
              className={`flex-1 px-3 py-2 text-xs font-medium transition ${
                activeTab === 'favorites'
                  ? 'text-blue-400 border-b-2 border-blue-400'
                  : 'text-gray-400 hover:text-gray-300'
              }`}
            >
              Favorites
            </button>
            <button
              onClick={() => setActiveTab('all')}
              className={`flex-1 px-3 py-2 text-xs font-medium transition ${
                activeTab === 'all'
                  ? 'text-blue-400 border-b-2 border-blue-400'
                  : 'text-gray-400 hover:text-gray-300'
              }`}
            >
              All Pairs
            </button>
          </div>

          {/* Pairs List */}
          <div className="max-h-64 overflow-y-auto">
            {isLoading ? (
              <div className="p-4 text-center text-gray-400 text-sm">Loading pairs...</div>
            ) : filteredPairs.length === 0 ? (
              <div className="p-4 text-center text-gray-400 text-sm">No pairs found</div>
            ) : (
              filteredPairs.map((pair) => (
                <div
                  key={pair.id}
                  className={`w-full flex items-center justify-between p-3 hover:bg-gray-700/30 transition cursor-pointer ${
                    selectedPair === pair.id ? 'bg-blue-500/10' : ''
                  }`}
                >
                  <div className="flex items-center space-x-2 flex-1" onClick={() => handleSelectPair(pair.id)}>
                    <span className="font-medium text-white text-sm">{pair.base_currency}</span>
                    <span className="text-gray-500 text-xs">/USD</span>
                  </div>
                  <span
                    onClick={(e) => handleToggleFavorite(e, pair.id)}
                    className="text-yellow-500 hover:scale-110 transition cursor-pointer"
                  >
                    {favoritePairs.includes(pair.id) ? '⭐' : '☆'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Timeframe Selector */}
      <div className="mt-4">
        <h4 className="text-sm font-medium text-gray-400 mb-2">Timeframe</h4>
        <div className="grid grid-cols-5 gap-2">
          {timeframes.map((tf) => (
            <button
              key={tf.value}
              onClick={() => setTimeframe(tf.value)}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition ${
                timeframe === tf.value
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-800/50 text-gray-400 hover:bg-gray-800'
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Access to Popular Pairs */}
      <div className="mt-4">
        <h4 className="text-sm font-medium text-gray-400 mb-2">Quick Access</h4>
        <div className="grid grid-cols-2 gap-2">
          {['BTC-USD', 'ETH-USD', 'SOL-USD', 'DOGE-USD'].map((pair) => (
            <button
              key={pair}
              onClick={() => handleSelectPair(pair)}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition ${
                selectedPair === pair
                  ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                  : 'bg-gray-800/30 text-gray-400 hover:bg-gray-800/50 border border-gray-700/50'
              }`}
            >
              {pair.split('-')[0]}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
