import { useQuery } from '@tanstack/react-query'
import axios from 'axios'

interface AllowedCoinsResponse {
  symbols: string[]
  count: number
  exchanges: string[]
}

export function useAllowedCoins() {
  return useQuery({
    queryKey: ['allowed-coins'],
    queryFn: async () => {
      // Fetch from Coinbase products which already works
      const response = await axios.get('/api/coinbase/products/stats')
      const products = response.data

      // Extract unique symbols
      const symbols = products.map((p: any) => p.symbol).filter(Boolean)

      return {
        symbols,
        count: symbols.length,
        exchanges: ['coinbase']
      }
    },
    staleTime: 1000 * 60 * 60, // 1 hour - don't refetch too often
    gcTime: 1000 * 60 * 60 * 24, // 24 hours
    refetchOnWindowFocus: false,
  })
}

/**
 * Filter coins to only include those available on Coinbase or Kraken
 */
export function filterAllowedCoins<T extends { symbol?: string }>(
  coins: T[],
  allowedSymbols: string[] | undefined
): T[] {
  if (!allowedSymbols || allowedSymbols.length === 0) {
    return coins
  }

  const allowedSet = new Set(allowedSymbols.map(s => s.toUpperCase()))

  return coins.filter(coin => {
    if (!coin.symbol) return false
    return allowedSet.has(coin.symbol.toUpperCase())
  })
}

/**
 * Check if a single coin symbol is allowed
 */
export function isSymbolAllowed(symbol: string, allowedSymbols: string[] | undefined): boolean {
  if (!allowedSymbols || allowedSymbols.length === 0) {
    return true
  }

  const allowedSet = new Set(allowedSymbols.map(s => s.toUpperCase()))
  return allowedSet.has(symbol.toUpperCase())
}
