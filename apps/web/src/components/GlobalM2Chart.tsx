'use client'

import { useQuery } from '@tanstack/react-query'
import { fetchM2Data, getPlaceholderM2Data, parseM2Value } from '@/lib/fred'

export default function GlobalM2Chart() {
  const fredApiKey = process.env.NEXT_PUBLIC_FRED_API_KEY || ''

  // Fetch M2 data
  const { data: m2Data, isLoading } = useQuery({
    queryKey: ['m2-data'],
    queryFn: async () => {
      if (!fredApiKey || fredApiKey === 'your_fred_api_key_here') {
        // Use placeholder data if no API key
        return getPlaceholderM2Data()
      }
      return fetchM2Data(fredApiKey, 5) // Last 5 years
    },
    staleTime: 86400000, // 24 hours
  })

  // Calculate M2 growth
  const m2Growth = m2Data && m2Data.length > 12 ?
    ((parseM2Value(m2Data[m2Data.length - 1]) - parseM2Value(m2Data[m2Data.length - 13])) /
    parseM2Value(m2Data[m2Data.length - 13]) * 100).toFixed(2) : '0.00'

  const currentM2 = m2Data && m2Data.length > 0 ?
    (parseM2Value(m2Data[m2Data.length - 1]) / 1000).toFixed(2) : '0.00' // Convert to trillions

  return (
    <div className="glass rounded-lg p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white">Global M2</h3>
        <div className="text-2xl">💵</div>
      </div>

      {isLoading ? (
        <div className="py-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-2"></div>
          <p className="text-gray-400 text-sm">Loading M2 data...</p>
        </div>
      ) : (
        <>
          {/* Current M2 Value */}
          <div className="mb-6 text-center">
            <div className="text-4xl font-bold bg-gradient-to-r from-green-400 to-blue-500 bg-clip-text text-transparent mb-1">
              ${currentM2}T
            </div>
            <div className="text-sm text-gray-400">US M2 Money Supply</div>
          </div>

          {/* Year-over-Year Growth */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-300">YoY Growth</span>
              <span className={`text-lg font-bold ${
                parseFloat(m2Growth) >= 0 ? 'text-green-400' : 'text-red-400'
              }`}>
                {parseFloat(m2Growth) >= 0 ? '+' : ''}{m2Growth}%
              </span>
            </div>
            <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
              <div
                className={`h-full ${
                  parseFloat(m2Growth) >= 0
                    ? 'bg-gradient-to-r from-green-500 to-emerald-500'
                    : 'bg-gradient-to-r from-red-500 to-orange-500'
                } transition-all duration-1000`}
                style={{ width: `${Math.min(Math.abs(parseFloat(m2Growth)) * 5, 100)}%` }}
              />
            </div>
          </div>

          {/* Simple Trend Visualization */}
          <div className="bg-gray-800/30 rounded-lg p-4">
            <div className="text-xs text-gray-400 mb-2">Last 6 Months Trend</div>
            <div className="flex items-end justify-between h-20 space-x-1">
              {m2Data && m2Data.slice(-6).map((obs, index) => {
                const value = parseM2Value(obs)
                const maxValue = Math.max(...m2Data.slice(-6).map(parseM2Value))
                const height = (value / maxValue) * 100

                return (
                  <div
                    key={index}
                    className="flex-1 bg-gradient-to-t from-blue-500 to-cyan-500 rounded-t transition-all duration-300 hover:opacity-80"
                    style={{ height: `${height}%` }}
                    title={`${obs.date}: $${(value / 1000).toFixed(2)}T`}
                  />
                )
              })}
            </div>
          </div>

          {/* Key Insights */}
          <div className="mt-4 space-y-2">
            <div className="flex items-start space-x-2 text-xs">
              <div className="text-blue-400">💡</div>
              <p className="text-gray-300">
                M2 money supply includes cash, checking deposits, savings deposits, and money market securities.
              </p>
            </div>
            <div className="flex items-start space-x-2 text-xs">
              <div className="text-blue-400">📊</div>
              <p className="text-gray-300">
                Historically, M2 expansion has correlated with Bitcoin price increases as liquidity flows into risk assets.
              </p>
            </div>
          </div>

          {!fredApiKey || fredApiKey === 'your_fred_api_key_here' ? (
            <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
              <p className="text-xs text-yellow-300">
                ⚠️ Using placeholder data. Add FRED API key to .env.local for real data.
              </p>
            </div>
          ) : (
            <div className="mt-4 p-2 bg-gray-800/30 rounded text-xs text-gray-400 text-center">
              Data from Federal Reserve Economic Data (FRED)
            </div>
          )}
        </>
      )}
    </div>
  )
}
