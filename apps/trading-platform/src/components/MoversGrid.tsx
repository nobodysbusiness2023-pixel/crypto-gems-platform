'use client'

import { useState, useMemo, useCallback, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'

interface MoverData {
  id: string
  symbol: string
  name: string
  current_price: number
  price_change_percentage_1h_in_currency?: number | null
  price_change_percentage_24h: number | null
  price_change_percentage_7d_in_currency?: number | null
  total_volume: number
  market_cap: number
  sparkline_in_7d?: { price: number[] }
  last_updated: string
}

type TimeframeKey = '1h' | '24h' | '7d'
type SortKey = 'symbol' | 'price' | '1h' | '24h' | '7d' | 'volume' | 'mcap'

export default function MoversGrid() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [timeframe, setTimeframe] = useState<TimeframeKey>('24h')
  const [sortBy, setSortBy] = useState<SortKey>('24h')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc')
  const [selectedRow, setSelectedRow] = useState<string | null>(null)
  const [layout, setLayout] = useState<'compact' | 'standard' | 'wide'>('standard')

  // Fetch market data
  const { data: marketsData, isLoading } = useQuery({
    queryKey: ['all-markets-movers'],
    queryFn: async () => {
      const response = await fetch('/api/binance/ticker/24hr')
      if (!response.ok) throw new Error('Failed to fetch markets')
      const result = await response.json()

      // Transform Binance data to match our interface
      // Filter for USDT pairs only
      const usdtPairs = result.filter((ticker: any) => ticker.symbol.endsWith('USDT'))

      const data: MoverData[] = usdtPairs.map((ticker: any) => {
        // Extract base symbol (e.g., "BTC" from "BTCUSDT")
        const baseSymbol = ticker.symbol.replace('USDT', '')

        return {
          id: ticker.symbol.toLowerCase(),
          symbol: baseSymbol,
          name: baseSymbol, // Binance doesn't provide full name
          current_price: parseFloat(ticker.lastPrice),
          price_change_percentage_1h_in_currency: null, // Binance 24hr doesn't provide 1h
          price_change_percentage_24h: parseFloat(ticker.priceChangePercent),
          price_change_percentage_7d_in_currency: null, // Not available in 24hr ticker
          total_volume: parseFloat(ticker.quoteVolume), // Volume in USDT
          market_cap: 0, // Not available from Binance
          sparkline_in_7d: undefined,
          last_updated: new Date().toISOString(),
        }
      })

      return data
    },
    refetchInterval: 30000, // 30 seconds
    staleTime: 30000,
  })

  // Filter and sort data
  const processedData = useMemo(() => {
    if (!marketsData) return []

    let filtered = marketsData.filter((coin) =>
      coin.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
      coin.name.toLowerCase().includes(searchQuery.toLowerCase())
    )

    // Sort
    filtered.sort((a, b) => {
      let aVal: number = 0
      let bVal: number = 0

      switch (sortBy) {
        case 'symbol':
          return sortDirection === 'asc'
            ? a.symbol.localeCompare(b.symbol)
            : b.symbol.localeCompare(a.symbol)
        case 'price':
          aVal = a.current_price
          bVal = b.current_price
          break
        case '1h':
          aVal = a.price_change_percentage_1h_in_currency || 0
          bVal = b.price_change_percentage_1h_in_currency || 0
          break
        case '24h':
          aVal = a.price_change_percentage_24h || 0
          bVal = b.price_change_percentage_24h || 0
          break
        case '7d':
          aVal = a.price_change_percentage_7d_in_currency || 0
          bVal = b.price_change_percentage_7d_in_currency || 0
          break
        case 'volume':
          aVal = a.total_volume
          bVal = b.total_volume
          break
        case 'mcap':
          aVal = a.market_cap
          bVal = b.market_cap
          break
      }

      return sortDirection === 'asc' ? aVal - bVal : bVal - aVal
    })

    return filtered
  }, [marketsData, searchQuery, sortBy, sortDirection])

  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === '/') {
        e.preventDefault()
        document.getElementById('search-input')?.focus()
      }
      if (e.key === 'Escape') {
        setSearchQuery('')
        setSelectedRow(null)
      }
      if (e.key === 'Enter' && selectedRow) {
        handleRowClick(selectedRow)
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [selectedRow])

  const handleSort = (key: SortKey) => {
    if (sortBy === key) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(key)
      setSortDirection('desc')
    }
  }

  const handleRowClick = (coinId: string) => {
    router.push(`/coin/${coinId}`)
  }

  const getChangeColor = (value: number | undefined) => {
    if (!value) return 'text-gray-400'
    if (value > 10) return 'text-green-400 bg-green-500/10'
    if (value > 5) return 'text-green-400'
    if (value > 0) return 'text-green-300'
    if (value < -10) return 'text-red-400 bg-red-500/10'
    if (value < -5) return 'text-red-400'
    return 'text-red-300'
  }

  const formatNumber = (num: number, decimals: number = 2) => {
    if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`
    if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`
    if (num >= 1e3) return `$${(num / 1e3).toFixed(2)}K`
    return `$${num.toFixed(decimals)}`
  }

  return (
    <div className="glass rounded-lg animate-fade-in">
      {/* Command Bar */}
      <div className="p-4 border-b border-gray-700/50">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          {/* Search */}
          <div className="flex-1 min-w-[300px]">
            <input
              id="search-input"
              type="text"
              placeholder="Search pairs... (press / to focus)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-800/50 text-white px-4 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Timeframe */}
          <div className="flex items-center space-x-2">
            <span className="text-xs text-gray-400">View:</span>
            {(['1h', '24h', '7d'] as TimeframeKey[]).map((tf) => (
              <button
                key={tf}
                onClick={() => {
                  setTimeframe(tf)
                  setSortBy(tf)
                }}
                className={`px-3 py-1.5 rounded text-xs font-medium transition ${
                  timeframe === tf
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-800/50 text-gray-400 hover:bg-gray-800'
                }`}
              >
                {tf.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Layout */}
          <div className="flex items-center space-x-2">
            {(['compact', 'standard', 'wide'] as const).map((l) => (
              <button
                key={l}
                onClick={() => setLayout(l)}
                className={`px-3 py-1.5 rounded text-xs font-medium transition capitalize ${
                  layout === l
                    ? 'bg-gray-700 text-white'
                    : 'bg-gray-800/50 text-gray-400 hover:bg-gray-800'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-800/50 sticky top-0 z-10">
            <tr className="text-xs text-gray-400 uppercase">
              <th className="text-left p-3 cursor-pointer hover:text-white" onClick={() => handleSort('symbol')}>
                Symbol {sortBy === 'symbol' && (sortDirection === 'asc' ? '↑' : '↓')}
              </th>
              <th className="text-right p-3 cursor-pointer hover:text-white" onClick={() => handleSort('price')}>
                Price {sortBy === 'price' && (sortDirection === 'asc' ? '↑' : '↓')}
              </th>
              <th className="text-right p-3 cursor-pointer hover:text-white" onClick={() => handleSort('1h')}>
                1H % {sortBy === '1h' && (sortDirection === 'asc' ? '↑' : '↓')}
              </th>
              <th className="text-right p-3 cursor-pointer hover:text-white" onClick={() => handleSort('24h')}>
                24H % {sortBy === '24h' && (sortDirection === 'asc' ? '↑' : '↓')}
              </th>
              <th className="text-right p-3 cursor-pointer hover:text-white" onClick={() => handleSort('7d')}>
                7D % {sortBy === '7d' && (sortDirection === 'asc' ? '↑' : '↓')}
              </th>
              <th className="text-right p-3 cursor-pointer hover:text-white" onClick={() => handleSort('volume')}>
                Volume {sortBy === 'volume' && (sortDirection === 'asc' ? '↑' : '↓')}
              </th>
              <th className="text-right p-3 cursor-pointer hover:text-white" onClick={() => handleSort('mcap')}>
                Market Cap {sortBy === 'mcap' && (sortDirection === 'asc' ? '↑' : '↓')}
              </th>
              {layout !== 'compact' && <th className="text-center p-3">7D Chart</th>}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              Array.from({ length: 10 }).map((_, i) => (
                <tr key={i} className="border-b border-gray-800/50">
                  <td colSpan={layout === 'compact' ? 7 : 8} className="p-3">
                    <div className="h-12 bg-gray-800/30 rounded animate-pulse"></div>
                  </td>
                </tr>
              ))
            ) : (
              processedData.map((coin) => (
                <tr
                  key={coin.id}
                  onClick={() => handleRowClick(coin.id)}
                  className={`border-b border-gray-800/50 hover:bg-gray-800/30 cursor-pointer transition ${
                    selectedRow === coin.id ? 'bg-blue-500/10' : ''
                  }`}
                >
                  <td className="p-3">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-white uppercase">{coin.symbol}</span>
                      {layout !== 'compact' && (
                        <span className="text-xs text-gray-500">{coin.name}</span>
                      )}
                    </div>
                  </td>
                  <td className="p-3 text-right font-mono text-white">
                    {coin.current_price < 1
                      ? `$${coin.current_price.toFixed(6)}`
                      : `$${coin.current_price.toLocaleString()}`}
                  </td>
                  <td className={`p-3 text-right font-mono font-medium ${getChangeColor(coin.price_change_percentage_1h_in_currency ?? undefined)}`}>
                    {coin.price_change_percentage_1h_in_currency !== null &&
                    coin.price_change_percentage_1h_in_currency !== undefined
                      ? `${coin.price_change_percentage_1h_in_currency >= 0 ? '+' : ''}${coin.price_change_percentage_1h_in_currency.toFixed(2)}%`
                      : '-'}
                  </td>
                  <td className={`p-3 text-right font-mono font-medium ${getChangeColor(coin.price_change_percentage_24h ?? undefined)}`}>
                    {coin.price_change_percentage_24h !== null && coin.price_change_percentage_24h !== undefined
                      ? `${coin.price_change_percentage_24h >= 0 ? '+' : ''}${coin.price_change_percentage_24h.toFixed(2)}%`
                      : '-'}
                  </td>
                  <td className={`p-3 text-right font-mono font-medium ${getChangeColor(coin.price_change_percentage_7d_in_currency ?? undefined)}`}>
                    {coin.price_change_percentage_7d_in_currency !== null &&
                    coin.price_change_percentage_7d_in_currency !== undefined
                      ? `${coin.price_change_percentage_7d_in_currency >= 0 ? '+' : ''}${coin.price_change_percentage_7d_in_currency.toFixed(2)}%`
                      : '-'}
                  </td>
                  <td className="p-3 text-right font-mono text-gray-300">
                    {formatNumber(coin.total_volume)}
                  </td>
                  <td className="p-3 text-right font-mono text-gray-300">
                    {formatNumber(coin.market_cap)}
                  </td>
                  {layout !== 'compact' && (
                    <td className="p-3">
                      {coin.sparkline_in_7d?.price && (
                        <div className="w-24 h-8 mx-auto">
                          <svg viewBox="0 0 100 30" className="w-full h-full">
                            <polyline
                              points={coin.sparkline_in_7d.price
                                .slice(-20)
                                .map((price, i, arr) => {
                                  const minPrice = Math.min(...arr)
                                  const maxPrice = Math.max(...arr)
                                  const x = (i / (arr.length - 1)) * 100
                                  const y = 30 - ((price - minPrice) / (maxPrice - minPrice)) * 25
                                  return `${x},${y}`
                                })
                                .join(' ')}
                              fill="none"
                              stroke={coin.price_change_percentage_7d_in_currency && coin.price_change_percentage_7d_in_currency >= 0 ? '#22c55e' : '#ef4444'}
                              strokeWidth="2"
                            />
                          </svg>
                        </div>
                      )}
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-700/50">
        <div className="flex items-center justify-between text-xs text-gray-400">
          <div>
            Showing {processedData.length} pairs • Updates every 30s
          </div>
          <div className="flex items-center space-x-4">
            <span>Press / to search • ESC to clear • Enter to open</span>
          </div>
        </div>
      </div>
    </div>
  )
}
