'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { coinGeckoAPI } from '@/lib/api'

interface SearchResult {
  id: string
  name: string
  symbol: string
  thumb: string
  market_cap_rank: number
}

export default function QuickSearch() {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const router = useRouter()

  // CMD+K or CTRL+K to open
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setIsOpen(true)
      }
      if (e.key === 'Escape') {
        setIsOpen(false)
        setQuery('')
        setResults([])
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Search coins
  useEffect(() => {
    if (query.length < 2) {
      setResults([])
      return
    }

    const searchCoins = async () => {
      setLoading(true)
      try {
        const { data } = await coinGeckoAPI.get('/search', {
          params: { query },
        })
        setResults(data.coins?.slice(0, 8) || [])
        setSelectedIndex(0)
      } catch (error) {
        console.error('Search error:', error)
      } finally {
        setLoading(false)
      }
    }

    const debounce = setTimeout(searchCoins, 300)
    return () => clearTimeout(debounce)
  }, [query])

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex((prev) => (prev + 1) % results.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex((prev) => (prev - 1 + results.length) % results.length)
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      handleSelect(results[selectedIndex])
    }
  }

  const handleSelect = (coin: SearchResult) => {
    router.push(`/coin/${coin.id}`)
    setIsOpen(false)
    setQuery('')
    setResults([])
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh] p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setIsOpen(false)} />

      <div className="relative glass rounded-lg border border-gray-700 w-full max-w-2xl overflow-hidden">
        {/* Search Input */}
        <div className="flex items-center border-b border-gray-700 p-4">
          <svg className="w-5 h-5 text-gray-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search any cryptocurrency..."
            className="flex-1 bg-transparent text-white placeholder-gray-400 outline-none text-lg"
            autoFocus
          />
          <kbd className="hidden sm:inline-block px-2 py-1 text-xs text-gray-400 bg-gray-800 rounded border border-gray-700">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div className="max-h-96 overflow-y-auto">
          {loading && (
            <div className="p-8 text-center text-gray-400">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
            </div>
          )}

          {!loading && query.length >= 2 && results.length === 0 && (
            <div className="p-8 text-center text-gray-400">
              No results found for "{query}"
            </div>
          )}

          {!loading && results.length > 0 && (
            <div className="py-2">
              {results.map((coin, index) => (
                <button
                  key={coin.id}
                  onClick={() => handleSelect(coin)}
                  className={`w-full flex items-center space-x-4 px-4 py-3 transition ${
                    index === selectedIndex
                      ? 'bg-blue-500/20 border-l-4 border-blue-500'
                      : 'hover:bg-gray-800/50'
                  }`}
                >
                  <Image
                    src={coin.thumb}
                    alt={coin.name}
                    width={32}
                    height={32}
                    className="rounded-full"
                    unoptimized
                  />
                  <div className="flex-1 text-left">
                    <div className="font-semibold text-white">{coin.name}</div>
                    <div className="text-sm text-gray-400 uppercase">{coin.symbol}</div>
                  </div>
                  <div className="text-sm text-gray-500">
                    #{coin.market_cap_rank || 'N/A'}
                  </div>
                </button>
              ))}
            </div>
          )}

          {query.length < 2 && (
            <div className="p-8 text-center text-gray-400">
              <div className="text-4xl mb-2">🔍</div>
              <p>Type to search for any cryptocurrency</p>
              <div className="flex items-center justify-center space-x-2 mt-4 text-xs">
                <kbd className="px-2 py-1 bg-gray-800 rounded border border-gray-700">↑↓</kbd>
                <span>to navigate</span>
                <kbd className="px-2 py-1 bg-gray-800 rounded border border-gray-700">Enter</kbd>
                <span>to select</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
