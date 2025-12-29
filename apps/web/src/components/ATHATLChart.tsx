'use client'

import { useEffect, useState } from 'react'

interface ATHATLChartProps {
  coinId: string
  currentPrice: number
  ath: number
  athDate: string
  atl: number
  atlDate: string
}

interface SparklineData {
  prices: number[]
  dates: Date[]
}

export default function ATHATLChart({
  coinId,
  currentPrice,
  ath,
  athDate,
  atl,
  atlDate
}: ATHATLChartProps) {
  const [sparklineData, setSparklineData] = useState<SparklineData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchSparkline = async () => {
      try {
        setLoading(true)

        // Fetch chart data from our API endpoint (server-side to avoid CORS)
        const response = await fetch(`/api/market/chart?id=${coinId}`)

        if (!response.ok) {
          throw new Error('Failed to fetch chart data')
        }

        const data = await response.json()

        if (data.prices && data.prices.length > 0) {
          const prices = data.prices.map((p: [number, number]) => p[1])
          const dates = data.prices.map((p: [number, number]) => new Date(p[0]))

          console.log(`📊 Loaded ${prices.length} data points spanning ${Math.floor(prices.length / 365)} years`)
          setSparklineData({ prices, dates })
        }
      } catch (error) {
        console.error('❌ Error fetching chart data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchSparkline()
  }, [coinId])

  if (loading) {
    return (
      <div className="glass rounded-lg p-6 border-2 border-purple-500/30">
        <h3 className="text-xl font-bold text-white mb-4">📈 Price History Chart</h3>
        <div className="flex items-center justify-center h-64">
          <div className="inline-block w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    )
  }

  if (!sparklineData || sparklineData.prices.length === 0) {
    return (
      <div className="glass rounded-lg p-6 border-2 border-purple-500/30">
        <h3 className="text-xl font-bold text-white mb-4">📈 Price History Chart</h3>
        <p className="text-gray-400 text-center py-12">Chart data not available</p>
      </div>
    )
  }

  const { prices, dates } = sparklineData

  // Find min and max for scaling
  const minPrice = Math.min(...prices)
  const maxPrice = Math.max(...prices)
  const priceRange = maxPrice - minPrice

  // Chart dimensions
  const width = 1000
  const height = 300
  const paddingLeft = 80  // Extra space for price labels
  const paddingRight = 100 // Extra space for current price label
  const paddingTop = 60   // Space for ATH labels
  const paddingBottom = 60 // Space for ATL labels

  // Scale functions
  const scaleX = (index: number) => {
    return paddingLeft + (index / (prices.length - 1)) * (width - paddingLeft - paddingRight)
  }

  const scaleY = (price: number) => {
    return height - paddingBottom - ((price - minPrice) / priceRange) * (height - paddingTop - paddingBottom)
  }

  // Generate SVG path
  const pathData = prices
    .map((price, i) => {
      const x = scaleX(i)
      const y = scaleY(price)
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`
    })
    .join(' ')

  // Find ATH and ATL positions in the data
  const athIndex = prices.findIndex(p => Math.abs(p - ath) < ath * 0.01)
  const atlIndex = prices.findIndex(p => Math.abs(p - atl) < atl * 0.01)
  const currentIndex = prices.length - 1

  // Create area gradient
  const areaPathData = `${pathData} L ${scaleX(prices.length - 1)} ${height - paddingBottom} L ${paddingLeft} ${height - paddingBottom} Z`

  const formatPrice = (price: number) => {
    if (price >= 1) return `$${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    if (price >= 0.01) return `$${price.toFixed(4)}`
    return `$${price.toFixed(8)}`
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
  }

  // Calculate date range and years
  const dateRangeText = () => {
    if (dates.length === 0) return ''
    const firstDate = dates[0]
    const lastDate = dates[dates.length - 1]
    return `${firstDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })} - ${lastDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`
  }

  const yearsOfData = () => {
    if (prices.length < 365) return `${prices.length} days`
    const years = Math.floor(prices.length / 365)
    return years === 1 ? '1 year' : `${years} years`
  }

  return (
    <div className="glass rounded-lg p-6 border-2 border-purple-500/30">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-white">📈 Complete Price History ({yearsOfData()})</h3>
        <span className="text-xs text-gray-400">{dateRangeText()} • {prices.length} days • CryptoCompare</span>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 mb-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <span className="text-gray-300">All-Time Low</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
          <span className="text-gray-300">All-Time High</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-blue-500"></div>
          <span className="text-gray-300">Current Price</span>
        </div>
      </div>

      {/* Chart */}
      <div className="relative bg-gray-900/50 rounded-lg p-4 overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto"
          style={{ minHeight: '300px' }}
        >
          {/* Grid lines */}
          <defs>
            <linearGradient id="areaGradient" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.05" />
            </linearGradient>
          </defs>

          {/* Horizontal grid lines */}
          {[0, 25, 50, 75, 100].map((percent) => {
            const y = height - paddingBottom - (percent / 100) * (height - paddingTop - paddingBottom)
            const price = minPrice + (priceRange * percent / 100)
            return (
              <g key={percent}>
                <line
                  x1={paddingLeft}
                  y1={y}
                  x2={width - paddingRight}
                  y2={y}
                  stroke="#374151"
                  strokeWidth="1"
                  strokeDasharray="4"
                />
                <text
                  x={paddingLeft - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="#9ca3af"
                  fontSize="11"
                >
                  {formatPrice(price)}
                </text>
              </g>
            )
          })}

          {/* Area fill */}
          <path
            d={areaPathData}
            fill="url(#areaGradient)"
          />

          {/* Price line */}
          <path
            d={pathData}
            fill="none"
            stroke="#8b5cf6"
            strokeWidth="2"
          />

          {/* ATL marker */}
          {atlIndex >= 0 && (
            <g>
              <circle
                cx={scaleX(atlIndex)}
                cy={scaleY(prices[atlIndex])}
                r="6"
                fill="#ef4444"
                stroke="#fff"
                strokeWidth="2"
              />
              <line
                x1={scaleX(atlIndex)}
                y1={scaleY(prices[atlIndex])}
                x2={scaleX(atlIndex)}
                y2={height - paddingBottom + 20}
                stroke="#ef4444"
                strokeWidth="1"
                strokeDasharray="4"
              />
              <text
                x={scaleX(atlIndex)}
                y={height - paddingBottom + 35}
                textAnchor="middle"
                fill="#ef4444"
                fontSize="11"
                fontWeight="bold"
              >
                ATL: {formatPrice(atl)}
              </text>
              <text
                x={scaleX(atlIndex)}
                y={height - paddingBottom + 48}
                textAnchor="middle"
                fill="#9ca3af"
                fontSize="9"
              >
                {formatDate(new Date(atlDate))}
              </text>
            </g>
          )}

          {/* ATH marker */}
          {athIndex >= 0 && (
            <g>
              <circle
                cx={scaleX(athIndex)}
                cy={scaleY(prices[athIndex])}
                r="6"
                fill="#22c55e"
                stroke="#fff"
                strokeWidth="2"
              />
              <line
                x1={scaleX(athIndex)}
                y1={scaleY(prices[athIndex])}
                x2={scaleX(athIndex)}
                y2={paddingTop - 35}
                stroke="#22c55e"
                strokeWidth="1"
                strokeDasharray="4"
              />
              <text
                x={scaleX(athIndex)}
                y={paddingTop - 20}
                textAnchor="middle"
                fill="#22c55e"
                fontSize="11"
                fontWeight="bold"
              >
                ATH: {formatPrice(ath)}
              </text>
              <text
                x={scaleX(athIndex)}
                y={paddingTop - 8}
                textAnchor="middle"
                fill="#9ca3af"
                fontSize="9"
              >
                {formatDate(new Date(athDate))}
              </text>
            </g>
          )}

          {/* Current price marker */}
          <g>
            <circle
              cx={scaleX(currentIndex)}
              cy={scaleY(currentPrice)}
              r="6"
              fill="#3b82f6"
              stroke="#fff"
              strokeWidth="2"
            />
            <line
              x1={scaleX(currentIndex)}
              y1={scaleY(currentPrice)}
              x2={width - paddingRight + 10}
              y2={scaleY(currentPrice)}
              stroke="#3b82f6"
              strokeWidth="1"
              strokeDasharray="4"
            />
            <text
              x={width - paddingRight + 15}
              y={scaleY(currentPrice) + 4}
              fill="#3b82f6"
              fontSize="11"
              fontWeight="bold"
            >
              Current: {formatPrice(currentPrice)}
            </text>
          </g>
        </svg>
      </div>

      {/* Chart Info */}
      <div className="mt-4 grid grid-cols-3 gap-4 text-center text-sm">
        <div className="p-3 bg-red-500/10 rounded-lg border border-red-500/30">
          <p className="text-gray-400 mb-1">Distance from ATL</p>
          <p className="text-red-400 font-bold">
            +{((currentPrice - atl) / atl * 100).toFixed(2)}%
          </p>
        </div>
        <div className="p-3 bg-purple-500/10 rounded-lg border border-purple-500/30">
          <p className="text-gray-400 mb-1">Time Since ATL</p>
          <p className="text-purple-400 font-bold">
            {Math.floor((Date.now() - new Date(atlDate).getTime()) / (1000 * 60 * 60 * 24 * 365))} years
          </p>
        </div>
        <div className="p-3 bg-green-500/10 rounded-lg border border-green-500/30">
          <p className="text-gray-400 mb-1">Time Since ATH</p>
          <p className="text-green-400 font-bold">
            {Math.floor((Date.now() - new Date(athDate).getTime()) / (1000 * 60 * 60 * 24))} days
          </p>
        </div>
      </div>
    </div>
  )
}
