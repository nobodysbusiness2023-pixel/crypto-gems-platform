'use client'

import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

interface DrawdownPoint {
  timestamp: number
  drawdown: number
  price: number
  ath: number
}

interface PricePoint {
  timestamp: number
  price: number
}

export default function DrawdownChart() {
  const { data: priceHistory, isLoading } = useQuery({
    queryKey: ['btc-drawdown'],
    queryFn: async () => {
      const now = Date.now()
      const start = now - 5 * 365 * 24 * 60 * 60 * 1000 // 5 years

      const response = await fetch(
        `/api/binance/klines?symbol=BTCUSDT&interval=1d&startTime=${start}&endTime=${now}&limit=1000`
      )
      if (!response.ok) throw new Error('Failed to fetch BTC history')
      const result = await response.json()

      // Transform Binance klines format to our interface
      // Klines format: [openTime, open, high, low, close, volume, closeTime, ...]
      return result.map((kline: any[]) => ({
        timestamp: kline[0], // openTime
        price: parseFloat(kline[4]) // close price
      }))
    },
    staleTime: 3600000,
  })

  const drawdownData = useMemo(() => {
    if (!priceHistory || priceHistory.length === 0) return []

    let rollingATH = priceHistory[0].price
    return priceHistory.map((point: PricePoint) => {
      if (point.price > rollingATH) {
        rollingATH = point.price
      }
      const drawdown = ((point.price - rollingATH) / rollingATH) * 100
      return {
        timestamp: point.timestamp,
        drawdown,
        price: point.price,
        ath: rollingATH,
      } as DrawdownPoint
    })
  }, [priceHistory])

  const maxDrawdown = useMemo(() => {
    if (drawdownData.length === 0) return 0
    return Math.min(...drawdownData.map((d: DrawdownPoint) => d.drawdown))
  }, [drawdownData])

  const currentDrawdown = drawdownData.length > 0 ? drawdownData[drawdownData.length - 1].drawdown : 0

  const getDrawdownColor = (dd: number) => {
    if (dd > -20) return '#10B981' // Green (Bull)
    if (dd > -50) return '#EF4444' // Red (Bear)
    return '#3B82F6' // Blue (Accumulation)
  }

  const getDrawdownLevel = (dd: number) => {
    if (dd > -10) return 'Minimal'
    if (dd > -20) return 'Shallow'
    if (dd > -35) return 'Moderate'
    if (dd > -50) return 'Deep'
    return 'Extreme'
  }

  if (isLoading || drawdownData.length === 0) {
    return (
      <div className="glass rounded-lg p-6 animate-pulse">
        <div className="h-[250px] bg-gray-800/30 rounded"></div>
      </div>
    )
  }

  return (
    <div className="glass rounded-lg p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-white">Drawdown from All-Time High</h3>
          <p className="text-xs text-gray-400">5-year historical drawdown analysis</p>
        </div>
        <div className="text-right">
          <div className={`text-2xl font-bold ${
            currentDrawdown > -20 ? 'text-green-400' :
            currentDrawdown > -50 ? 'text-red-400' : 'text-blue-400'
          }`}>
            {currentDrawdown.toFixed(1)}%
          </div>
          <div className="text-xs text-gray-400">Current Drawdown</div>
        </div>
      </div>

      {/* Drawdown Chart */}
      <div className="relative" style={{ height: '250px' }}>
        <svg
          viewBox="0 0 1000 250"
          className="w-full h-full"
          style={{ backgroundColor: 'transparent' }}
        >
          {/* Y-axis labels */}
          {[0, -20, -40, -60, -80].map((dd, i) => (
            <g key={`y-label-${i}`}>
              <line
                x1="60"
                y1={30 + (Math.abs(dd) / 80) * 180}
                x2="950"
                y2={30 + (Math.abs(dd) / 80) * 180}
                stroke="#374151"
                strokeWidth="0.5"
                strokeDasharray="2,2"
              />
              <text
                x="55"
                y={35 + (Math.abs(dd) / 80) * 180}
                textAnchor="end"
                fill="#9CA3AF"
                fontSize="11"
              >
                {dd}%
              </text>
            </g>
          ))}

          {/* Regime zones (background) */}
          <rect x="60" y="30" width="890" height={20 * 180 / 80} fill="#10B981" opacity="0.1" />
          <rect x="60" y={30 + 20 * 180 / 80} width="890" height={30 * 180 / 80} fill="#EF4444" opacity="0.1" />
          <rect x="60" y={30 + 50 * 180 / 80} width="890" height={30 * 180 / 80} fill="#3B82F6" opacity="0.1" />

          {/* Drawdown area */}
          <path
            d={drawdownData
              .map((point: DrawdownPoint, i: number) => {
                const x = 60 + (i / (drawdownData.length - 1)) * 890
                const y = 30 + (Math.abs(point.drawdown) / 80) * 180
                return `${i === 0 ? 'M' : 'L'} ${x},${y}`
              })
              .join(' ') + ` L 950,30 L 60,30 Z`}
            fill={getDrawdownColor(currentDrawdown)}
            fillOpacity="0.3"
          />

          {/* Drawdown line */}
          <path
            d={drawdownData
              .map((point: DrawdownPoint, i: number) => {
                const x = 60 + (i / (drawdownData.length - 1)) * 890
                const y = 30 + (Math.abs(point.drawdown) / 80) * 180
                return `${i === 0 ? 'M' : 'L'} ${x},${y}`
              })
              .join(' ')}
            stroke={getDrawdownColor(currentDrawdown)}
            strokeWidth="2"
            fill="none"
          />

          {/* X-axis labels */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
            const dataIndex = Math.floor((drawdownData.length - 1) * ratio)
            const date = new Date(drawdownData[dataIndex]?.timestamp || Date.now())
            return (
              <text
                key={`x-label-${i}`}
                x={60 + ratio * 890}
                y="230"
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

      {/* Drawdown Stats */}
      <div className="mt-4 grid grid-cols-4 gap-4">
        <div className="text-center">
          <div className="text-xs text-gray-400 mb-1">Current Level</div>
          <div className="text-sm font-bold text-white">{getDrawdownLevel(currentDrawdown)}</div>
        </div>
        <div className="text-center">
          <div className="text-xs text-gray-400 mb-1">Max Drawdown</div>
          <div className="text-sm font-bold text-red-400">{maxDrawdown.toFixed(1)}%</div>
        </div>
        <div className="text-center">
          <div className="text-xs text-gray-400 mb-1">Days in Drawdown</div>
          <div className="text-sm font-bold text-orange-400">
            {drawdownData.filter((d: DrawdownPoint) => d.drawdown < -5).length}
          </div>
        </div>
        <div className="text-center">
          <div className="text-xs text-gray-400 mb-1">Recovery Target</div>
          <div className="text-sm font-bold text-purple-400">
            ${drawdownData[drawdownData.length - 1]?.ath.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </div>
        </div>
      </div>

      {/* Drawdown Zones Legend */}
      <div className="mt-4 pt-4 border-t border-gray-700/50">
        <h4 className="text-xs font-semibold text-white mb-2">Drawdown Zones</h4>
        <div className="grid grid-cols-3 gap-3 text-xs">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded bg-green-500"></div>
            <div>
              <div className="text-white font-medium">Bull Zone (0-20%)</div>
              <div className="text-gray-400">Near ATH territory</div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded bg-red-500"></div>
            <div>
              <div className="text-white font-medium">Bear Zone (20-50%)</div>
              <div className="text-gray-400">Correction phase</div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded bg-blue-500"></div>
            <div>
              <div className="text-white font-medium">Accumulation (&gt;50%)</div>
              <div className="text-gray-400">Deep value territory</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
