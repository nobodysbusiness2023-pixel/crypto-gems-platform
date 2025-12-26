'use client'

import { useQuery } from '@tanstack/react-query'
import {
  getTopCoins,
  getTrendingCoins,
  getCoinDetails,
  getCryptoNews,
  searchDexPairs,
  type Coin,
  type TrendingCoin,
  type NewsArticle,
  type DexPair,
} from '@/lib/api'

export function useTopCoins(limit = 100) {
  return useQuery({
    queryKey: ['topCoins', limit],
    queryFn: () => getTopCoins(limit),
    staleTime: 300000, // 5 minutes - longer cache
    refetchInterval: 300000,
    refetchOnWindowFocus: false, // Don't refetch on focus
  })
}

export function useTrendingCoins() {
  return useQuery({
    queryKey: ['trendingCoins'],
    queryFn: getTrendingCoins,
    staleTime: 300000, // 5 minutes - longer cache
    refetchInterval: 300000,
    refetchOnWindowFocus: false,
  })
}

export function useCoinDetails(id: string) {
  return useQuery({
    queryKey: ['coinDetails', id],
    queryFn: () => getCoinDetails(id),
    enabled: !!id,
    staleTime: 30000,
  })
}

export function useCryptoNews(limit = 20) {
  return useQuery({
    queryKey: ['cryptoNews', limit],
    queryFn: () => getCryptoNews(limit),
    staleTime: 300000, // 5 minutes
    refetchInterval: 300000,
    refetchOnWindowFocus: false,
  })
}

export function useDexPairs(query: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ['dexPairs', query],
    queryFn: () => searchDexPairs(query),
    enabled: options?.enabled !== undefined ? options.enabled && query.length > 0 : query.length > 0,
    staleTime: 180000, // 3 minutes
    refetchOnWindowFocus: false,
  })
}
