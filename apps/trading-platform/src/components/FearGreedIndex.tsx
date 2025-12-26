'use client'

import { useEffect, useState } from 'react'

interface FearGreedData {
  value: string
  value_classification: string
  timestamp: string
}

export default function FearGreedIndex() {
  const [data, setData] = useState<FearGreedData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchFearGreed = async () => {
      try {
        const response = await fetch('https://api.alternative.me/fng/')
        const json = await response.json()
        setData(json.data[0])
      } catch (error) {
        console.error('Error fetching fear & greed:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchFearGreed()
    const interval = setInterval(fetchFearGreed, 300000) // Update every 5 minutes
    return () => clearInterval(interval)
  }, [])

  if (loading) {
    return (
      <div className="glass rounded-lg p-6 animate-pulse">
        <div className="h-6 bg-gray-800 rounded w-1/2 mb-4"></div>
        <div className="h-32 bg-gray-800 rounded"></div>
      </div>
    )
  }

  if (!data) return null

  const value = parseInt(data.value)
  const classification = data.value_classification

  // Determine color based on value
  let color = 'text-gray-400'
  let bgColor = 'from-gray-600 to-gray-700'
  let emoji = '😐'

  if (value >= 75) {
    color = 'text-green-400'
    bgColor = 'from-green-500 to-emerald-600'
    emoji = '🤑'
  } else if (value >= 50) {
    color = 'text-blue-400'
    bgColor = 'from-blue-500 to-cyan-600'
    emoji = '😊'
  } else if (value >= 25) {
    color = 'text-yellow-400'
    bgColor = 'from-yellow-500 to-orange-600'
    emoji = '😟'
  } else {
    color = 'text-red-400'
    bgColor = 'from-red-500 to-rose-600'
    emoji = '😱'
  }

  return (
    <div className="glass rounded-lg p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white">Fear & Greed Index</h3>
        <span className="text-xs text-gray-400">Updated daily</span>
      </div>

      <div className="relative">
        {/* Gauge Background */}
        <div className="w-full h-4 bg-gray-700 rounded-full overflow-hidden">
          <div
            className={`h-full bg-gradient-to-r ${bgColor} transition-all duration-1000 ease-out`}
            style={{ width: `${value}%` }}
          />
        </div>

        {/* Value Display */}
        <div className="mt-6 text-center">
          <div className="text-6xl mb-2">{emoji}</div>
          <div className={`text-4xl font-bold ${color} mb-2`}>{value}</div>
          <div className={`text-xl font-semibold ${color} uppercase tracking-wider`}>
            {classification}
          </div>
        </div>

        {/* Scale Labels */}
        <div className="flex justify-between mt-6 text-xs text-gray-500">
          <span>😱 Extreme Fear</span>
          <span>😐 Neutral</span>
          <span>🤑 Extreme Greed</span>
        </div>
      </div>

      {/* Explanation */}
      <div className="mt-6 p-3 bg-gray-800/50 rounded-lg text-xs text-gray-400">
        <p>
          <strong className="text-white">What is this?</strong> The Fear & Greed Index measures
          market sentiment from 0 (Extreme Fear) to 100 (Extreme Greed). Fear = buying opportunity,
          Greed = time to be cautious.
        </p>
      </div>
    </div>
  )
}
