'use client'

import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'

interface GlobalData {
  data?: {
    market_cap_percentage?: {
      btc?: number
      eth?: number
    }
    total_market_cap?: {
      usd?: number
    }
  }
}

export default function AltCoinMeter() {
  // Fetch global market data from aggregated sentiment endpoint
  const { data: sentimentData, isLoading } = useQuery({
    queryKey: ['market-sentiment'],
    queryFn: async () => {
      const response = await fetch('/api/market/sentiment')
      if (!response.ok) throw new Error('Failed to fetch sentiment data')
      return response.json()
    },
    staleTime: 180000, // 3 minutes
    refetchInterval: 180000,
    refetchOnWindowFocus: false,
  })

  const globalData = sentimentData?.global

  // Calculate altcoin season index
  const altSeasonData = useMemo(() => {
    if (!globalData?.data?.market_cap_percentage) {
      return { index: 50, phase: 'Transitional', btcDominance: 0 }
    }

    const btcDominance = globalData.data.market_cap_percentage.btc || 0

    // Inverse relationship: Lower BTC dominance = Higher alt season
    // BTC dominance typically ranges from 40% to 70%
    // We'll map this to our 0-100 scale inversely

    let index: number
    if (btcDominance >= 60) {
      // Bitcoin season: 0-40
      index = Math.max(0, 40 - (btcDominance - 60) * 4)
    } else if (btcDominance <= 45) {
      // Peak alt season: 75-100
      index = Math.min(100, 75 + (45 - btcDominance) * 2.5)
    } else {
      // Transitional: 40-75
      index = 40 + ((60 - btcDominance) / 15) * 35
    }

    let phase: string
    if (index >= 75) {
      phase = 'Peak Alt Season'
    } else if (index >= 50) {
      phase = 'Alt Season Building'
    } else if (index >= 25) {
      phase = 'Transitional'
    } else {
      phase = 'Bitcoin Season'
    }

    return {
      index: Math.round(index),
      phase,
      btcDominance: btcDominance.toFixed(2),
      ethDominance: (globalData.data.market_cap_percentage.eth || 0).toFixed(2),
    }
  }, [globalData])

  // Get color based on index
  const getColor = (index: number) => {
    if (index >= 75) return 'from-green-500 to-emerald-500'
    if (index >= 50) return 'from-yellow-500 to-green-500'
    if (index >= 25) return 'from-orange-500 to-yellow-500'
    return 'from-red-500 to-orange-500'
  }

  const getPhaseColor = (phase: string) => {
    if (phase.includes('Peak')) return 'text-green-400 bg-green-500/20 border-green-500'
    if (phase.includes('Building')) return 'text-yellow-400 bg-yellow-500/20 border-yellow-500'
    if (phase.includes('Transitional')) return 'text-orange-400 bg-orange-500/20 border-orange-500'
    return 'text-red-400 bg-red-500/20 border-red-500'
  }

  return (
    <div className="glass rounded-lg p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white">Alt Coin Meter</h3>
        <div className="text-2xl">🪙</div>
      </div>

      {isLoading ? (
        <div className="py-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-2"></div>
          <p className="text-gray-400 text-sm">Loading data...</p>
        </div>
      ) : (
        <>
          {/* Circular Gauge */}
          <div className="relative w-full aspect-square max-w-[200px] mx-auto mb-4">
            <svg viewBox="0 0 200 200" className="transform -rotate-90">
              {/* Background circle */}
              <circle
                cx="100"
                cy="100"
                r="80"
                fill="none"
                stroke="#374151"
                strokeWidth="20"
              />
              {/* Progress circle */}
              <circle
                cx="100"
                cy="100"
                r="80"
                fill="none"
                stroke="url(#gradient)"
                strokeWidth="20"
                strokeDasharray={`${(altSeasonData.index / 100) * 502.4} 502.4`}
                strokeLinecap="round"
                className="transition-all duration-1000"
              />
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" className="text-red-500" stopColor="currentColor" />
                  <stop offset="50%" className="text-yellow-500" stopColor="currentColor" />
                  <stop offset="100%" className="text-green-500" stopColor="currentColor" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div
                  className={`text-4xl font-bold bg-gradient-to-r ${getColor(
                    altSeasonData.index
                  )} bg-clip-text text-transparent`}
                >
                  {altSeasonData.index}
                </div>
                <div className="text-xs text-gray-400">/ 100</div>
              </div>
            </div>
          </div>

          {/* Phase Badge */}
          <div className="flex justify-center mb-4">
            <div
              className={`px-4 py-2 rounded-lg border-2 font-medium text-sm ${getPhaseColor(
                altSeasonData.phase
              )}`}
            >
              {altSeasonData.phase}
            </div>
          </div>

          {/* Dominance Stats */}
          <div className="space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-gray-400">BTC Dominance</span>
                <span className="text-sm font-medium text-white">{altSeasonData.btcDominance}%</span>
              </div>
              <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-orange-500 to-yellow-500"
                  style={{ width: `${altSeasonData.btcDominance}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-gray-400">ETH Dominance</span>
                <span className="text-sm font-medium text-white">{altSeasonData.ethDominance}%</span>
              </div>
              <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-cyan-500"
                  style={{ width: `${altSeasonData.ethDominance}%` }}
                />
              </div>
            </div>
          </div>

          {/* Interpretation */}
          <div className="mt-4 pt-4 border-t border-gray-700/50">
            <h4 className="text-xs font-medium text-gray-400 uppercase mb-2">Interpretation</h4>
            <div className="space-y-2 text-xs text-gray-300">
              <div className="flex items-start space-x-2">
                <div className="text-green-400">•</div>
                <p>75-100: Peak Alt Season - Altcoins strongly outperforming BTC</p>
              </div>
              <div className="flex items-start space-x-2">
                <div className="text-yellow-400">•</div>
                <p>50-75: Alt Season Building - Favorable for altcoins</p>
              </div>
              <div className="flex items-start space-x-2">
                <div className="text-orange-400">•</div>
                <p>25-50: Transitional - Mixed market conditions</p>
              </div>
              <div className="flex items-start space-x-2">
                <div className="text-red-400">•</div>
                <p>0-25: Bitcoin Season - BTC dominance high, alts weak</p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
