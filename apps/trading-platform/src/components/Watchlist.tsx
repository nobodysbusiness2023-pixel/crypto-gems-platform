'use client'

import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase, isSupabaseAvailable } from '@/lib/supabase'
import { useAuth } from './auth/AuthProvider'
import { useAuthModal } from '@/contexts/AuthModalContext'

interface WatchlistItem {
  token_id: string
  symbol: string
  name: string
  current_price: number
  price_change_percentage_24h: number
  market_cap: number
  notes: string | null
}

interface Watchlist {
  id: string
  name: string
  is_default: boolean
  items: WatchlistItem[]
}

export default function Watchlist() {
  const { user } = useAuth()
  const { showAuthModal } = useAuthModal()
  const queryClient = useQueryClient()
  const [selectedWatchlistId, setSelectedWatchlistId] = useState<string | null>(null)
  const [showAddCoin, setShowAddCoin] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])

  // Fetch user's watchlists
  const { data: watchlists, isLoading } = useQuery({
    queryKey: ['watchlists', user?.id],
    queryFn: async () => {
      if (!user || !isSupabaseAvailable() || !supabase) return []

      const { data: lists, error } = await supabase
        .from('watchlists')
        .select('*')
        .eq('user_id', user.id)
        .order('is_default', { ascending: false })

      if (error) throw error

      // Fetch items for each watchlist
      const listsWithItems = await Promise.all(
        lists.map(async (list: any) => {
          const { data: items } = await supabase
            .from('watchlist_items')
            .select('*')
            .eq('watchlist_id', list.id)

          // Fetch current prices from Binance
          const itemsWithPrices = await Promise.all(
            (items || []).map(async (item: any) => {
              try {
                const response = await fetch('/api/binance/ticker/24hr')
                const allTickers = await response.json()
                const ticker = allTickers.find(
                  (t: any) => t.symbol === `${item.token_id.toUpperCase()}USDT`
                )

                return {
                  ...item,
                  symbol: item.token_id.toUpperCase(),
                  name: item.token_id,
                  current_price: ticker ? parseFloat(ticker.lastPrice) : 0,
                  price_change_percentage_24h: ticker ? parseFloat(ticker.priceChangePercent) : 0,
                  market_cap: 0,
                }
              } catch {
                return {
                  ...item,
                  symbol: item.token_id.toUpperCase(),
                  name: item.token_id,
                  current_price: 0,
                  price_change_percentage_24h: 0,
                  market_cap: 0,
                }
              }
            })
          )

          return {
            ...list,
            items: itemsWithPrices,
          }
        })
      )

      return listsWithItems as Watchlist[]
    },
    enabled: !!user,
    refetchInterval: 30000, // Refresh prices every 30 seconds
  })

  // Set default watchlist
  useEffect(() => {
    if (watchlists && watchlists.length > 0 && !selectedWatchlistId) {
      const defaultList = watchlists.find(w => w.is_default) || watchlists[0]
      setSelectedWatchlistId(defaultList.id)
    }
  }, [watchlists, selectedWatchlistId])

  // Create watchlist mutation
  const createWatchlist = useMutation({
    mutationFn: async (name: string) => {
      if (!user) throw new Error('Must be logged in')

      const { data, error } = await supabase
        .from('watchlists')
        .insert({
          user_id: user.id,
          name,
          is_default: false,
        })
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['watchlists'] })
    },
  })

  // Add coin to watchlist mutation
  const addCoinToWatchlist = useMutation({
    mutationFn: async ({ watchlistId, tokenId }: { watchlistId: string; tokenId: string }) => {
      const { error } = await supabase
        .from('watchlist_items')
        .insert({
          watchlist_id: watchlistId,
          token_id: tokenId.toLowerCase(),
        })

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['watchlists'] })
      setShowAddCoin(false)
      setSearchQuery('')
      setSearchResults([])
    },
  })

  // Remove coin from watchlist mutation
  const removeCoinFromWatchlist = useMutation({
    mutationFn: async ({ watchlistId, tokenId }: { watchlistId: string; tokenId: string }) => {
      const { error } = await supabase
        .from('watchlist_items')
        .delete()
        .eq('watchlist_id', watchlistId)
        .eq('token_id', tokenId)

      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['watchlists'] })
    },
  })

  // Search coins
  const searchCoins = async (query: string) => {
    if (query.length < 2) {
      setSearchResults([])
      return
    }

    try {
      const response = await fetch('/api/binance/ticker/24hr')
      const allTickers = await response.json()

      const results = allTickers
        .filter((t: any) =>
          t.symbol.endsWith('USDT') &&
          t.symbol.toLowerCase().includes(query.toLowerCase())
        )
        .slice(0, 10)
        .map((t: any) => ({
          symbol: t.symbol.replace('USDT', ''),
          name: t.symbol.replace('USDT', ''),
          current_price: parseFloat(t.lastPrice),
          price_change_percentage_24h: parseFloat(t.priceChangePercent),
        }))

      setSearchResults(results)
    } catch (error) {
      console.error('Search error:', error)
    }
  }

  const selectedWatchlist = watchlists?.find(w => w.id === selectedWatchlistId)

  const formatPrice = (price: number) => {
    if (price >= 1) return `$${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    return `$${price.toFixed(6)}`
  }

  if (!user) {
    return (
      <div className="glass rounded-lg p-8 text-center">
        <div className="text-4xl mb-4">🔒</div>
        <h3 className="text-xl font-bold text-white mb-2">Create Account to Access Watchlist</h3>
        <p className="text-gray-400 mb-4">
          Save your favorite coins and track their performance in real-time. Create an account at oiebet.cc to get started.
        </p>
        <a
          href="https://oiebet.cc"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold rounded-lg hover:from-blue-600 hover:to-purple-700 transition"
        >
          Create Account at oiebet.cc
        </a>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="glass rounded-lg p-6 animate-pulse">
        <div className="h-8 bg-gray-800 rounded w-1/3 mb-4"></div>
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-800/50 rounded"></div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="glass rounded-lg p-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <span className="text-2xl">⭐</span>
          <h3 className="text-xl font-bold text-white">My Watchlist</h3>
        </div>
        <button
          onClick={() => setShowAddCoin(true)}
          className="px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition font-medium text-sm border border-blue-500/30"
        >
          + Add Coin
        </button>
      </div>

      {/* Watchlist Tabs */}
      {watchlists && watchlists.length > 1 && (
        <div className="flex items-center space-x-2 mb-4 overflow-x-auto">
          {watchlists.map(list => (
            <button
              key={list.id}
              onClick={() => setSelectedWatchlistId(list.id)}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition whitespace-nowrap ${
                selectedWatchlistId === list.id
                  ? 'bg-purple-500 text-white'
                  : 'bg-gray-800/50 text-gray-400 hover:bg-gray-800'
              }`}
            >
              {list.name}
              {list.is_default && ' ⭐'}
            </button>
          ))}
        </div>
      )}

      {/* Watchlist Items */}
      {selectedWatchlist && selectedWatchlist.items.length > 0 ? (
        <div className="space-y-2">
          {selectedWatchlist.items.map((item) => (
            <div
              key={item.token_id}
              className="flex items-center justify-between bg-gray-800/30 rounded-lg p-4 hover:bg-gray-800/50 transition group"
            >
              <div className="flex items-center space-x-4 flex-1">
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-white text-lg">{item.symbol}</span>
                    <span className="text-xs text-gray-500">{item.name}</span>
                  </div>
                  {item.notes && (
                    <p className="text-xs text-gray-400 mt-1">{item.notes}</p>
                  )}
                </div>

                <div className="text-right">
                  <div className="text-lg font-bold text-white">
                    {formatPrice(item.current_price)}
                  </div>
                  <div className={`text-sm font-medium ${
                    item.price_change_percentage_24h >= 0 ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {item.price_change_percentage_24h >= 0 ? '+' : ''}
                    {item.price_change_percentage_24h.toFixed(2)}%
                  </div>
                </div>

                <button
                  onClick={() => removeCoinFromWatchlist.mutate({
                    watchlistId: selectedWatchlist.id,
                    tokenId: item.token_id,
                  })}
                  className="opacity-0 group-hover:opacity-100 transition px-3 py-1 bg-red-500/20 text-red-400 rounded hover:bg-red-500/30 text-sm"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="text-4xl mb-4">📊</div>
          <p className="text-gray-400">No coins in watchlist yet</p>
          <button
            onClick={() => setShowAddCoin(true)}
            className="mt-4 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold rounded-lg hover:from-blue-600 hover:to-purple-700 transition"
          >
            Add Your First Coin
          </button>
        </div>
      )}

      {/* Add Coin Modal */}
      {showAddCoin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShowAddCoin(false)} />

          <div className="relative glass rounded-lg p-6 w-full max-w-md border border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-bold text-white">Add Coin to Watchlist</h4>
              <button
                onClick={() => setShowAddCoin(false)}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                searchCoins(e.target.value)
              }}
              placeholder="Search for a coin (e.g., BTC, ETH)..."
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-blue-500 mb-4"
            />

            {searchResults.length > 0 && (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {searchResults.map((coin) => (
                  <button
                    key={coin.symbol}
                    onClick={() => {
                      if (selectedWatchlistId) {
                        addCoinToWatchlist.mutate({
                          watchlistId: selectedWatchlistId,
                          tokenId: coin.symbol.toLowerCase(),
                        })
                      }
                    }}
                    className="w-full flex items-center justify-between bg-gray-800/50 rounded-lg p-3 hover:bg-gray-800 transition text-left"
                  >
                    <div>
                      <div className="font-bold text-white">{coin.symbol}</div>
                      <div className="text-xs text-gray-400">{coin.name}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-white">
                        {formatPrice(coin.current_price)}
                      </div>
                      <div className={`text-xs ${
                        coin.price_change_percentage_24h >= 0 ? 'text-green-400' : 'text-red-400'
                      }`}>
                        {coin.price_change_percentage_24h >= 0 ? '+' : ''}
                        {coin.price_change_percentage_24h.toFixed(2)}%
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {searchQuery.length >= 2 && searchResults.length === 0 && (
              <div className="text-center py-8 text-gray-400">
                No coins found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
