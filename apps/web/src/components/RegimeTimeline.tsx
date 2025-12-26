'use client'

import { useMarketCycleData } from '@/hooks/useMarketCycleData'
import { useMemo, useState } from 'react'

export default function RegimeTimeline() {
  const [timeRange, setTimeRange] = useState<'1y' | '5y' | 'all'>('5y')

  const { regimePeriods, drawdownData, isLoading } = useMarketCycleData(timeRange)

  const chartData = drawdownData || []

  const { minPrice, maxPrice, minLog, maxLog } = useMemo(() => {
    if (chartData.length === 0) return { minPrice: 0, maxPrice: 0, minLog: 0, maxLog: 0 }

    const prices = chartData.map((d: any) => d.price)
    const minPrice = Math.min(...prices)
    const maxPrice = Math.max(...prices)
    const minLog = Math.log10(minPrice)
    const maxLog = Math.log10(maxPrice)

    return { minPrice, maxPrice, minLog, maxLog }
  }, [chartData])

  const getRegimeColor = (type: string) => {
    switch (type) {
      case 'Bull': return '#10B981' // Green
      case 'Bear': return '#EF4444' // Red
      case 'Accumulation': return '#3B82F6' // Blue
      default: return '#6B7280' // Gray
    }
  }

  const formatPrice = (price: number) => {
    if (price >= 1000) return `$${(price / 1000).toFixed(0)}k`
    return `$${price.toFixed(0)}`
  }

  if (isLoading || chartData.length === 0) {
    return (
      <div className="glass rounded-lg p-6 mb-6 animate-pulse">
        <div className="h-[550px] bg-gray-800/30 rounded"></div>
      </div>
    )
  }

  return (
    <div className="glass rounded-lg p-6 mb-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white">Bitcoin Price with Market Regimes</h3>
        <div className="flex items-center space-x-2">
          {(['1y', '5y', 'all'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-3 py-1.5 rounded text-xs font-medium transition ${
                timeRange === range
                  ? 'bg-purple-500 text-white'
                  : 'bg-gray-800/50 text-gray-400 hover:bg-gray-800'
              }`}
            >
              {range === 'all' ? 'ALL TIME' : range.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="relative" style={{ height: '500px' }}>
        <svg
          viewBox="0 0 1000 500"
          className="w-full h-full"
          style={{ backgroundColor: 'transparent' }}
        >
          {/* Y-axis labels (log scale) */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
            const logPrice = minLog + (maxLog - minLog) * ratio
            const price = Math.pow(10, logPrice)
            return (
              <g key={`y-label-${i}`}>
                <line
                  x1="60"
                  y1={450 - ratio * 400}
                  x2="950"
                  y2={450 - ratio * 400}
                  stroke="#374151"
                  strokeWidth="0.5"
                  strokeDasharray="2,2"
                />
                <text
                  x="55"
                  y={455 - ratio * 400}
                  textAnchor="end"
                  fill="#9CA3AF"
                  fontSize="11"
                >
                  {formatPrice(price)}
                </text>
              </g>
            )
          })}

          {/* Regime background bands */}
          {regimePeriods.map((period, index) => {
            const startX = 60 + ((period.startDate.getTime() - chartData[0].timestamp) / (chartData[chartData.length - 1].timestamp - chartData[0].timestamp)) * 890
            const endX = 60 + ((period.endDate.getTime() - chartData[0].timestamp) / (chartData[chartData.length - 1].timestamp - chartData[0].timestamp)) * 890

            return (
              <rect
                key={`regime-${index}`}
                x={startX}
                y="50"
                width={endX - startX}
                height="400"
                fill={getRegimeColor(period.type)}
                opacity="0.1"
              />
            )
          })}

          {/* Price line (log scale) */}
          <path
            d={chartData
              .map((point: any, i: number) => {
                const x = 60 + (i / (chartData.length - 1)) * 890
                const logPrice = Math.log10(point.price)
                const y = 450 - ((logPrice - minLog) / (maxLog - minLog)) * 400
                return `${i === 0 ? 'M' : 'L'} ${x},${y}`
              })
              .join(' ')}
            stroke="#FFFFFF"
            strokeWidth="2"
            fill="none"
            opacity="0.9"
          />

          {/* X-axis labels (dates) */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
            const dataIndex = Math.floor((chartData.length - 1) * ratio)
            const date = new Date(chartData[dataIndex]?.timestamp || Date.now())
            return (
              <text
                key={`x-label-${i}`}
                x={60 + ratio * 890}
                y="475"
                textAnchor="middle"
                fill="#9CA3AF"
                fontSize="11"
              >
                {date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
              </text>
            )
          })}
        </svg>
      </div>

      {/* Legend & Regime List */}
      <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Legend */}
        <div>
          <h4 className="text-sm font-semibold text-white mb-2">Market Regimes</h4>
          <div className="flex items-center space-x-4 text-xs">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded" style={{ backgroundColor: '#10B981' }}></div>
              <span className="text-gray-300">Bull Market (0-20% DD)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded" style={{ backgroundColor: '#EF4444' }}></div>
              <span className="text-gray-300">Bear Market (20-50% DD)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded" style={{ backgroundColor: '#3B82F6' }}></div>
              <span className="text-gray-300">Accumulation (&gt;50% DD)</span>
            </div>
          </div>
        </div>

        {/* Recent Regime Stats */}
        <div>
          <h4 className="text-sm font-semibold text-white mb-2">Recent Cycles</h4>
          <div className="text-xs text-gray-400">
            {regimePeriods.slice(-3).reverse().map((period, index) => (
              <div key={index} className="flex items-center justify-between py-1">
                <span>
                  <span className={`font-bold ${
                    period.type === 'Bull' ? 'text-green-400' :
                    period.type === 'Bear' ? 'text-red-400' : 'text-blue-400'
                  }`}>
                    {period.type}
                  </span>
                  {' '}
                  ({period.startDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })} - {period.endDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })})
                </span>
                <span className={period.return >= 0 ? 'text-green-400' : 'text-red-400'}>
                  {period.return >= 0 ? '+' : ''}{period.return.toFixed(0)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
