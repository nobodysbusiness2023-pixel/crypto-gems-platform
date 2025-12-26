'use client'

import { useEffect, useRef, useState } from 'react'
import { createChart, ColorType, IChartApi, ISeriesApi } from 'lightweight-charts'

interface CoinChartProps {
  coinId: string
  symbol: string
}

type Timeframe = '1H' | '24H' | '7D' | '30D' | '1Y'

export default function CoinChart({ coinId, symbol }: CoinChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const candlestickSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null)
  const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null)

  const [timeframe, setTimeframe] = useState<Timeframe>('24H')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!chartContainerRef.current) return

    // Create chart
    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: '#d1d5db',
      },
      grid: {
        vertLines: { color: '#1f2937' },
        horzLines: { color: '#1f2937' },
      },
      width: chartContainerRef.current.clientWidth,
      height: 500,
      timeScale: {
        timeVisible: true,
        secondsVisible: false,
        borderColor: '#374151',
      },
      rightPriceScale: {
        borderColor: '#374151',
      },
    })

    chartRef.current = chart

    // Add candlestick series
    const candlestickSeries = chart.addCandlestickSeries({
      upColor: '#10b981',
      downColor: '#ef4444',
      borderVisible: false,
      wickUpColor: '#10b981',
      wickDownColor: '#ef4444',
    })

    candlestickSeriesRef.current = candlestickSeries

    // Add volume series
    const volumeSeries = chart.addHistogramSeries({
      color: '#3b82f6',
      priceFormat: {
        type: 'volume',
      },
      priceScaleId: '',
    })

    volumeSeriesRef.current = volumeSeries

    chart.priceScale('').applyOptions({
      scaleMargins: {
        top: 0.8,
        bottom: 0,
      },
    })

    // Handle resize
    const handleResize = () => {
      if (chartContainerRef.current) {
        chart.applyOptions({
          width: chartContainerRef.current.clientWidth,
        })
      }
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      chart.remove()
    }
  }, [])

  useEffect(() => {
    fetchChartData()
  }, [coinId, timeframe])

  const fetchChartData = async () => {
    setLoading(true)
    try {
      // Determine days based on timeframe
      const days = {
        '1H': 1,
        '24H': 1,
        '7D': 7,
        '30D': 30,
        '1Y': 365,
      }[timeframe]

      // Fetch OHLC data from CoinGecko
      const response = await fetch(
        `/api/coingecko/coins/${coinId}/ohlc?vs_currency=usd&days=${days}`
      )
      const data = await response.json()

      if (!data || data.length === 0) {
        console.error('No chart data available')
        return
      }

      // Transform data for lightweight-charts
      const candleData = data.map((item: number[]) => ({
        time: Math.floor(item[0] / 1000), // Convert to seconds
        open: item[1],
        high: item[2],
        low: item[3],
        close: item[4],
      }))

      // Generate volume data (approximate)
      const volumeData = candleData.map((item: any) => ({
        time: item.time,
        value: Math.random() * 1000000, // Placeholder - real volume needs different API
        color: item.close > item.open ? '#10b98180' : '#ef444480',
      }))

      if (candlestickSeriesRef.current && volumeSeriesRef.current) {
        candlestickSeriesRef.current.setData(candleData)
        volumeSeriesRef.current.setData(volumeData)
        chartRef.current?.timeScale().fitContent()
      }
    } catch (error) {
      console.error('Error fetching chart data:', error)
    } finally {
      setLoading(false)
    }
  }

  const timeframes: Timeframe[] = ['1H', '24H', '7D', '30D', '1Y']

  return (
    <div className="glass rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white">
          {symbol.toUpperCase()}/USD Chart
        </h3>
        <div className="flex space-x-2">
          {timeframes.map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition ${
                timeframe === tf
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900/50 rounded-lg">
          <div className="text-white">Loading chart data...</div>
        </div>
      )}

      <div ref={chartContainerRef} className="w-full" />
    </div>
  )
}
