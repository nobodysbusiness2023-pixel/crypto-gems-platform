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
      // Fetch from aggregated backend API
      const response = await axios.get('/api/market/price?source=coinbase')
      const data = response.data
      const products = data.coinbase || []

      // Extract unique base currency symbols from product IDs
      const symbols = products
        .map((p: any) => {
          // Extract base currency from product_id (e.g., "BTC-USD" -> "BTC")
          const productId = p.product_id || ''
          const baseCurrency = p.product?.base_currency_id || p.base_currency || productId.split('-')[0]
          return baseCurrency
        })
        .filter(Boolean)

      // Remove duplicates
      const uniqueSymbols = Array.from(new Set(symbols))

      return {
        symbols: uniqueSymbols,
        count: uniqueSymbols.length,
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
