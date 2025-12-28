'use client'

import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { formatDistanceToNow } from 'date-fns'

export default function BitcoinCycleChart() {
  // Halving dates (historical and projected)
  // Note: Bitcoin halving #4 occurred at block 840,000 on April 19, 2024 at 8:12 PM ET
  const halvingDates = useMemo(() => [
    { date: new Date('2012-11-28'), number: 1, past: true },
    { date: new Date('2016-07-09'), number: 2, past: true },
    { date: new Date('2020-05-11'), number: 3, past: true },
    { date: new Date('2024-04-19'), number: 4, past: false },
    { date: new Date('2028-04-19'), number: 5, past: false },
  ], [])

  // Get current cycle info
  const currentCycle = useMemo(() => {
    const now = new Date()
    const lastHalving = halvingDates.filter(h => h.date <= now).pop()
    const nextHalving = halvingDates.find(h => h.date > now)

    if (!lastHalving || !nextHalving) {
      return { cycleNumber: 4, daysInCycle: 0, totalCycleDays: 1461, progress: 0, daysUntilNext: 0 }
    }

    const daysInCycle = Math.floor((now.getTime() - lastHalving.date.getTime()) / (1000 * 60 * 60 * 24))
    const totalCycleDays = Math.floor((nextHalving.date.getTime() - lastHalving.date.getTime()) / (1000 * 60 * 60 * 24))
    const daysUntilNext = Math.floor((nextHalving.date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    const progress = (daysInCycle / totalCycleDays) * 100

    return {
      cycleNumber: lastHalving.number,
      daysInCycle,
      totalCycleDays,
      daysUntilNext,
      progress,
      lastHalvingDate: lastHalving.date,
      nextHalvingDate: nextHalving.date,
    }
  }, [halvingDates])

  // Fetch Bitcoin price history (1000 weeks = ~19 years, covers all halvings since 2012)
  const { data: priceData, isLoading } = useQuery({
    queryKey: ['market-historical-btc-all'],
    queryFn: async () => {
      const response = await fetch(
        '/api/market/historical?symbol=BTCUSDT&interval=1w&limit=1000'
      )
      if (!response.ok) throw new Error('Failed to fetch BTC history')
      const result = await response.json()
      // Transform to match CoinGecko format [timestamp, price]
      return {
        prices: result.data.map((item: any) => [item.timestamp, item.close])
      }
    },
    refetchInterval: 300000, // Refresh every 5 minutes (matches historical endpoint TTL)
    staleTime: 300000, // 5 minutes
    refetchOnWindowFocus: false,
  })

  // Get cycle phase (based on historical patterns)
  const cyclePhase = useMemo(() => {
    const progress = currentCycle.progress
    if (progress < 25) {
      return { name: 'Accumulation', color: 'text-blue-400', description: 'Post-halving consolidation' }
    } else if (progress < 50) {
      return { name: 'Bull Run Start', color: 'text-green-400', description: 'Price momentum building' }
    } else if (progress < 75) {
      return { name: 'Peak Zone', color: 'text-yellow-400', description: 'Historical peak period' }
    } else {
      return { name: 'Bear Market', color: 'text-red-400', description: 'Correction phase' }
    }
  }, [currentCycle.progress])

  return (
    <div className="glass rounded-lg p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white">Bitcoin 4-Year Cycle</h3>
        <div className="text-2xl">⏰</div>
      </div>

      {/* Current Cycle Info */}
      <div className="mb-6">
        <div className="text-center mb-4">
          <div className="text-3xl font-bold text-white mb-1">
            Cycle {currentCycle.cycleNumber}
          </div>
          <div className={`text-lg font-medium ${cyclePhase.color}`}>
            {cyclePhase.name}
          </div>
          <div className="text-xs text-gray-400 mt-1">{cyclePhase.description}</div>
        </div>

        {/* Progress Bar */}
        <div className="mb-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-gray-400">Cycle Progress</span>
            <span className="text-xs font-medium text-white">
              {currentCycle.progress.toFixed(1)}%
            </span>
          </div>
          <div className="h-3 bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 via-green-500 via-yellow-500 to-red-500 transition-all duration-1000"
              style={{ width: `${currentCycle.progress}%` }}
            />
          </div>
        </div>

        {/* Days Counter */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-gray-800/30 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-green-400">
              {currentCycle.daysInCycle}
            </div>
            <div className="text-xs text-gray-400">Days Since Halving</div>
          </div>
          <div className="bg-gray-800/30 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-orange-400">
              {currentCycle.daysUntilNext}
            </div>
            <div className="text-xs text-gray-400">Days Until Next</div>
          </div>
        </div>
      </div>

      {/* Halving History */}
      <div className="space-y-2">
        <h4 className="text-xs font-medium text-gray-400 uppercase">Halving Events</h4>
        {halvingDates.map((halving) => {
          const isPast = halving.date <= new Date()
          const isCurrent = halving.number === currentCycle.cycleNumber

          return (
            <div
              key={halving.number}
              className={`flex items-center justify-between p-2 rounded-lg ${
                isCurrent
                  ? 'bg-blue-500/10 border border-blue-500/30'
                  : 'bg-gray-800/30'
              }`}
            >
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${
                  isPast ? 'bg-green-500' : 'bg-gray-500'
                }`} />
                <span className="text-sm text-gray-300">
                  Halving #{halving.number}
                </span>
                {isCurrent && (
                  <span className="px-2 py-0.5 bg-blue-500 text-white text-xs rounded">
                    Current
                  </span>
                )}
              </div>
              <div className="text-xs text-gray-400">
                {halving.date.toLocaleDateString()}
              </div>
            </div>
          )
        })}
      </div>

      {/* Cycle Phases Legend */}
      <div className="mt-4 pt-4 border-t border-gray-700/50">
        <h4 className="text-xs font-medium text-gray-400 uppercase mb-2">Cycle Phases</h4>
        <div className="space-y-2 text-xs">
          <div className={`flex items-center justify-between p-2 rounded ${
            currentCycle.progress < 25 ? 'bg-blue-500/10 border border-blue-500/30' : ''
          }`}>
            <div className={currentCycle.progress < 25 ? 'text-blue-400 font-bold' : 'text-gray-300'}>
              📥 Accumulation {currentCycle.progress < 25 && '← Current'}
            </div>
            <span className="text-blue-400">0-25%</span>
          </div>
          <div className={`flex items-center justify-between p-2 rounded ${
            currentCycle.progress >= 25 && currentCycle.progress < 50 ? 'bg-green-500/10 border border-green-500/30' : ''
          }`}>
            <div className={currentCycle.progress >= 25 && currentCycle.progress < 50 ? 'text-green-400 font-bold' : 'text-gray-300'}>
              📈 Bull Run Start {currentCycle.progress >= 25 && currentCycle.progress < 50 && '← Current'}
            </div>
            <span className="text-green-400">25-50%</span>
          </div>
          <div className={`flex items-center justify-between p-2 rounded ${
            currentCycle.progress >= 50 && currentCycle.progress < 75 ? 'bg-yellow-500/10 border border-yellow-500/30' : ''
          }`}>
            <div className={currentCycle.progress >= 50 && currentCycle.progress < 75 ? 'text-yellow-400 font-bold' : 'text-gray-300'}>
              🚀 Peak Zone {currentCycle.progress >= 50 && currentCycle.progress < 75 && '← Current'}
            </div>
            <span className="text-yellow-400">50-75%</span>
          </div>
          <div className={`flex items-center justify-between p-2 rounded ${
            currentCycle.progress >= 75 ? 'bg-red-500/10 border border-red-500/30' : ''
          }`}>
            <div className={currentCycle.progress >= 75 ? 'text-red-400 font-bold' : 'text-gray-300'}>
              📉 Bear Market {currentCycle.progress >= 75 && '← Current'}
            </div>
            <span className="text-red-400">75-100%</span>
          </div>
        </div>
      </div>

      <div className="mt-4 p-2 bg-gray-800/30 rounded text-xs text-gray-400 text-center">
        Next halving: {formatDistanceToNow(currentCycle.nextHalvingDate || new Date(), { addSuffix: true })}
      </div>
    </div>
  )
}
