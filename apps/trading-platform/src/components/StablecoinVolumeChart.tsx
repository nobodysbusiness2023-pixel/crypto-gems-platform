'use client'

import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'

interface VolumeDataPoint {
  date: string
  usdt: number
  usdc: number
  dai: number
  fdusd: number
  others: number
  btcPrice: number
  btcChange: number
}

export default function StablecoinVolumeChart() {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d')

  // Fetch historical data for stablecoins and BTC using Binance API
  const { data: chartData, isLoading, error } = useQuery({
    queryKey: ['stablecoin-volume-history', timeRange],
    queryFn: async () => {
      const now = Date.now()
      const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90
      const start = now - days * 24 * 60 * 60 * 1000

      // Fetch stablecoin trading volumes from Binance
      // Using pairs that trade against USDT to measure their activity
      const stablecoins = [
        { symbol: 'BTCUSDT', key: 'usdt' }, // Use BTC/USDT volume as proxy for USDT activity
        { symbol: 'USDCUSDT', key: 'usdc' },
        { symbol: 'DAIUSDT', key: 'dai' },
        { symbol: 'FDUSDUSDT', key: 'fdusd' },
      ]

      const stablecoinPromises = stablecoins.map(async (stable) => {
        try {
          const response = await fetch(
            `/api/binance/klines?symbol=${stable.symbol}&interval=1d&startTime=${start}&endTime=${now}&limit=${days}`
          )

          if (!response.ok) {
            console.error(`Failed to fetch ${stable.symbol}: ${response.status}`)
            return { key: stable.key, data: [] }
          }

          const data = await response.json()
          // Binance klines format: [timestamp, open, high, low, close, volume, ...]
          // We want volume (index 5) converted to USD value
          const volumeData = data.map((kline: any[]) => [
            kline[0], // timestamp
            parseFloat(kline[7]), // quoteAssetVolume (volume in USDT)
          ])
          return { key: stable.key, data: volumeData }
        } catch (err) {
          console.error(`Error fetching ${stable.symbol}:`, err)
          return { key: stable.key, data: [] }
        }
      })

      // Fetch BTC price history from Binance
      let btcPriceData: any[] = []
      try {
        const btcResponse = await fetch(
          `/api/binance/klines?symbol=BTCUSDT&interval=1d&startTime=${start}&endTime=${now}&limit=${days}`
        )
        if (btcResponse.ok) {
          const btcKlines = await btcResponse.json()
          btcPriceData = btcKlines.map((kline: any[]) => [
            kline[0], // timestamp
            parseFloat(kline[4]), // close price
          ])
        } else {
          console.warn(`BTC data fetch failed: ${btcResponse.status}`)
        }
      } catch (err) {
        console.error('Error fetching BTC data:', err)
      }

      const stablecoinResults = await Promise.all(stablecoinPromises)

      // Check if we have any valid data
      const hasData = stablecoinResults.some(r => r.data.length > 0)
      if (!hasData) {
        throw new Error('No stablecoin data available')
      }

      // Combine data into daily points
      const dataPoints: VolumeDataPoint[] = []
      const validResults = stablecoinResults.filter(r => r.data.length > 0)

      if (validResults.length === 0) {
        throw new Error('No stablecoin data available')
      }

      const numDays = Math.min(...validResults.map(r => r.data.length))

      for (let i = 0; i < numDays; i++) {
        const timestamp = validResults[0].data[i][0]
        const date = new Date(timestamp).toLocaleDateString()

        const volumes: any = { date, others: 0, btcPrice: 0, btcChange: 0, usdt: 0, usdc: 0, dai: 0, fdusd: 0 }

        stablecoinResults.forEach(({ key, data }) => {
          volumes[key] = (data[i] && data[i][1]) || 0
        })

        if (btcPriceData[i]) {
          volumes.btcPrice = btcPriceData[i][1]
          if (i > 0 && btcPriceData[i - 1]) {
            volumes.btcChange = ((btcPriceData[i][1] - btcPriceData[i - 1][1]) / btcPriceData[i - 1][1]) * 100
          }
        }

        dataPoints.push(volumes as VolumeDataPoint)
      }

      return dataPoints
    },
    refetchInterval: 300000, // 5 minutes (Binance has no rate limits)
    staleTime: 300000,
    retry: 1,
  })

  const { maxVolume, maxBtcPrice, minBtcPrice } = useMemo(() => {
    if (!chartData) return { maxVolume: 0, maxBtcPrice: 0, minBtcPrice: 0 }

    const maxVolume = Math.max(
      ...chartData.map(d => d.usdt + d.usdc + d.dai + d.fdusd + d.others)
    )
    const maxBtcPrice = Math.max(...chartData.map(d => d.btcPrice))
    const minBtcPrice = Math.min(...chartData.map(d => d.btcPrice))

    return { maxVolume, maxBtcPrice, minBtcPrice }
  }, [chartData])

  const formatVolume = (num: number) => {
    if (num >= 1e9) return `$${(num / 1e9).toFixed(1)}B`
    if (num >= 1e6) return `$${(num / 1e6).toFixed(1)}M`
    return `$${num.toFixed(0)}`
  }

  const formatPrice = (num: number) => {
    if (num >= 1e3) return `$${(num / 1e3).toFixed(0)}k`
    return `$${num.toFixed(0)}`
  }

  if (isLoading) {
    return (
      <div className="glass rounded-lg p-6 animate-pulse">
        <div className="h-[450px] bg-gray-800/30 rounded"></div>
      </div>
    )
  }

  if (error || !chartData) {
    return (
      <div className="glass rounded-lg p-6">
        <div className="h-[450px] flex items-center justify-center">
          <div className="text-center">
            <div className="text-4xl mb-4">⚠️</div>
            <h3 className="text-xl font-bold text-white mb-2">Stablecoin Data Unavailable</h3>
            <p className="text-gray-400 mb-2">
              {error instanceof Error ? error.message : 'Unable to fetch stablecoin volume data'}
            </p>
            <p className="text-sm text-gray-500">
              This is likely due to API rate limits. Data will refresh in 10 minutes.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="glass rounded-lg p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-white">Stablecoin Volume Trends</h3>
          <p className="text-xs text-gray-500">Trading volume on Binance • Updated every 5 min</p>
        </div>
        <div className="flex items-center space-x-2">
          {(['7d', '30d', '90d'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-3 py-1.5 rounded text-xs font-medium transition ${
                timeRange === range
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-800/50 text-gray-400 hover:bg-gray-800'
              }`}
            >
              {range.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="relative" style={{ height: '400px' }}>
        <svg
          viewBox="0 0 800 400"
          className="w-full h-full"
          style={{ backgroundColor: 'transparent' }}
        >
          {/* Y-axis labels (Volume) */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
            <g key={`y-label-${i}`}>
              <line
                x1="50"
                y1={350 - ratio * 300}
                x2="750"
                y2={350 - ratio * 300}
                stroke="#374151"
                strokeWidth="0.5"
                strokeDasharray="2,2"
              />
              <text
                x="45"
                y={355 - ratio * 300}
                textAnchor="end"
                fill="#9CA3AF"
                fontSize="10"
              >
                {formatVolume(maxVolume * ratio)}
              </text>
            </g>
          ))}

          {/* BTC Price Y-axis (right side) */}
          {[0, 0.5, 1].map((ratio, i) => (
            <text
              key={`btc-label-${i}`}
              x="755"
              y={355 - ratio * 300}
              textAnchor="start"
              fill="#F59E0B"
              fontSize="10"
            >
              {formatPrice(minBtcPrice + (maxBtcPrice - minBtcPrice) * ratio)}
            </text>
          ))}

          {/* Stacked area chart */}
          {chartData.length > 1 && (
            <>
              {/* USDT area (bottom layer) */}
              <path
                d={chartData
                  .map((d, i) => {
                    const x = 50 + (i / (chartData.length - 1)) * 700
                    const y = 350 - (d.usdt / maxVolume) * 300
                    return `${i === 0 ? 'M' : 'L'} ${x},${y}`
                  })
                  .join(' ') + ` L ${750},${350} L ${50},${350} Z`}
                fill="#10B981"
                fillOpacity="0.6"
              />

              {/* USDC area (stacked on USDT) */}
              <path
                d={chartData
                  .map((d, i) => {
                    const x = 50 + (i / (chartData.length - 1)) * 700
                    const yBase = 350 - (d.usdt / maxVolume) * 300
                    const yTop = yBase - ((d.usdc) / maxVolume) * 300
                    return i === 0
                      ? `M ${x},${yBase} L ${x},${yTop}`
                      : `L ${x},${yTop}`
                  })
                  .join(' ') +
                  chartData
                    .reverse()
                    .map((d, i) => {
                      const x = 750 - (i / (chartData.length - 1)) * 700
                      const yBase = 350 - (d.usdt / maxVolume) * 300
                      return `L ${x},${yBase}`
                    })
                    .join(' ') + ' Z'}
                fill="#3B82F6"
                fillOpacity="0.6"
              />

              {/* DAI area */}
              <path
                d={chartData
                  .map((d, i) => {
                    const x = 50 + (i / (chartData.length - 1)) * 700
                    const yBase = 350 - ((d.usdt + d.usdc) / maxVolume) * 300
                    const yTop = yBase - ((d.dai) / maxVolume) * 300
                    return i === 0
                      ? `M ${x},${yBase} L ${x},${yTop}`
                      : `L ${x},${yTop}`
                  })
                  .join(' ') +
                  chartData
                    .reverse()
                    .map((d, i) => {
                      const x = 750 - (i / (chartData.length - 1)) * 700
                      const yBase = 350 - ((d.usdt + d.usdc) / maxVolume) * 300
                      return `L ${x},${yBase}`
                    })
                    .join(' ') + ' Z'}
                fill="#F59E0B"
                fillOpacity="0.6"
              />

              {/* FDUSD area */}
              <path
                d={chartData
                  .map((d, i) => {
                    const x = 50 + (i / (chartData.length - 1)) * 700
                    const yBase = 350 - ((d.usdt + d.usdc + d.dai) / maxVolume) * 300
                    const yTop = yBase - ((d.fdusd) / maxVolume) * 300
                    return i === 0
                      ? `M ${x},${yBase} L ${x},${yTop}`
                      : `L ${x},${yTop}`
                  })
                  .join(' ') +
                  chartData
                    .reverse()
                    .map((d, i) => {
                      const x = 750 - (i / (chartData.length - 1)) * 700
                      const yBase = 350 - ((d.usdt + d.usdc + d.dai) / maxVolume) * 300
                      return `L ${x},${yBase}`
                    })
                    .join(' ') + ' Z'}
                fill="#8B5CF6"
                fillOpacity="0.6"
              />

              {/* BTC Price overlay line */}
              <path
                d={chartData
                  .map((d, i) => {
                    const x = 50 + (i / (chartData.length - 1)) * 700
                    const y = 350 - ((d.btcPrice - minBtcPrice) / (maxBtcPrice - minBtcPrice)) * 300
                    return `${i === 0 ? 'M' : 'L'} ${x},${y}`
                  })
                  .join(' ')}
                stroke="#F59E0B"
                strokeWidth="2"
                fill="none"
                opacity="0.8"
              />
            </>
          )}

          {/* X-axis labels (dates) */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
            const dataIndex = Math.floor((chartData.length - 1) * ratio)
            return (
              <text
                key={`x-label-${i}`}
                x={50 + ratio * 700}
                y="375"
                textAnchor="middle"
                fill="#9CA3AF"
                fontSize="10"
              >
                {chartData[dataIndex]?.date || ''}
              </text>
            )
          })}
        </svg>
      </div>

      {/* Legend */}
      <div className="mt-4 flex items-center justify-center space-x-6 text-xs">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded" style={{ backgroundColor: '#10B981' }}></div>
          <span className="text-gray-300">USDT</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded" style={{ backgroundColor: '#3B82F6' }}></div>
          <span className="text-gray-300">USDC</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded" style={{ backgroundColor: '#F59E0B' }}></div>
          <span className="text-gray-300">DAI</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded" style={{ backgroundColor: '#8B5CF6' }}></div>
          <span className="text-gray-300">FDUSD</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded border-2" style={{ borderColor: '#F59E0B', backgroundColor: 'transparent' }}></div>
          <span className="text-gray-300">BTC Price</span>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="mt-4 pt-4 border-t border-gray-700/50 grid grid-cols-3 gap-4 text-center">
        <div>
          <div className="text-xs text-gray-400">Avg Daily Volume</div>
          <div className="text-lg font-bold text-white">
            {formatVolume(
              chartData.reduce((sum, d) => sum + d.usdt + d.usdc + d.dai + d.fdusd, 0) / chartData.length
            )}
          </div>
        </div>
        <div>
          <div className="text-xs text-gray-400">BTC Change (Period)</div>
          <div className={`text-lg font-bold ${
            chartData[chartData.length - 1].btcPrice >= chartData[0].btcPrice ? 'text-green-400' : 'text-red-400'
          }`}>
            {((chartData[chartData.length - 1].btcPrice - chartData[0].btcPrice) / chartData[0].btcPrice * 100).toFixed(2)}%
          </div>
        </div>
        <div>
          <div className="text-xs text-gray-400">Volume Trend</div>
          <div className="text-lg font-bold text-blue-400">
            {((chartData[chartData.length - 1].usdt + chartData[chartData.length - 1].usdc) >
              (chartData[0].usdt + chartData[0].usdc) * 1.1) ? '↑ Increasing' : '→ Stable'}
          </div>
        </div>
      </div>
    </div>
  )
}
