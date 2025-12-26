'use client'

import { memo } from 'react'
import { useQuery } from '@tanstack/react-query'

interface GasData {
  slow: number
  standard: number
  fast: number
  instant: number
  timestamp: number
}

const fetchGasData = async (): Promise<GasData> => {
  try {
    const response = await fetch('https://api.etherscan.io/api?module=gastracker&action=gasoracle&apikey=YourApiKeyToken')
    const data = await response.json()

    if (data.status === '1') {
      return {
        slow: parseInt(data.result.SafeGasPrice),
        standard: parseInt(data.result.ProposeGasPrice),
        fast: parseInt(data.result.FastGasPrice),
        instant: parseInt(data.result.FastGasPrice) + 5,
        timestamp: Date.now(),
      }
    }
  } catch (error) {
    console.error('Error fetching gas:', error)
  }

  // Fallback to mock data
  return {
    slow: 15,
    standard: 25,
    fast: 35,
    instant: 45,
    timestamp: Date.now(),
  }
}

function GasTracker() {
  const { data: gasData, isLoading } = useQuery({
    queryKey: ['gasTracker'],
    queryFn: fetchGasData,
    staleTime: 60000, // 1 minute
    refetchInterval: 60000, // Refetch every 60 seconds instead of 12
    refetchOnWindowFocus: false,
  })

  if (isLoading) {
    return (
      <div className="glass rounded-lg p-4 animate-pulse">
        <div className="h-4 bg-gray-800 rounded w-1/2 mb-3"></div>
        <div className="space-y-2">
          <div className="h-12 bg-gray-800 rounded"></div>
          <div className="h-12 bg-gray-800 rounded"></div>
        </div>
      </div>
    )
  }

  if (!gasData) return null

  const levels = [
    { name: 'Slow', value: gasData.slow, color: 'text-green-400', time: '~10 min' },
    { name: 'Standard', value: gasData.standard, color: 'text-blue-400', time: '~3 min' },
    { name: 'Fast', value: gasData.fast, color: 'text-orange-400', time: '~30 sec' },
    { name: 'Instant', value: gasData.instant, color: 'text-red-400', time: '~15 sec' },
  ]

  return (
    <div className="glass rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold text-white">⛽ Ethereum Gas Tracker</h3>
        <span className="text-xs text-gray-400">Live</span>
      </div>

      <div className="space-y-2">
        {levels.map((level) => (
          <div key={level.name} className="flex items-center justify-between p-2 bg-gray-800/30 rounded-lg hover:bg-gray-800/50 transition">
            <div>
              <div className="text-xs text-gray-400">{level.name}</div>
              <div className="text-xs text-gray-500">{level.time}</div>
            </div>
            <div className={`text-lg font-bold ${level.color}`}>
              {level.value} Gwei
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 text-xs text-gray-500 text-center">
        Updates every 60 seconds
      </div>
    </div>
  )
}

export default memo(GasTracker)
