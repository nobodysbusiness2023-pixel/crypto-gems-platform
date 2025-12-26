'use client'

import { useEffect, useRef, useState } from 'react'
import {
  createChart,
  ColorType,
  CrosshairMode,
  IChartApi,
  ISeriesApi,
  LineStyle,
} from 'lightweight-charts'
import { useChartStore } from '@/stores/chartStore'
import { useTradingStore } from '@/stores/tradingStore'
import {
  fetchCoinbaseCandles,
  getGranularityFromTimeframe,
  getStartTimeFromTimeframe,
  subscribeToCoinbaseWebSocket,
} from '@/lib/coinbase'
import { calculateAllIndicators } from '@/lib/indicators'
import { detectTradingSignals } from '@/lib/signals'
import type { TradingSignal } from '@/lib/signals'
import { useTradeExecution } from '@/hooks/useTradeExecution'
import type { RSIResult, MACDResult, BBResult, MAResult, StochResult } from '@/lib/indicators'

export default function AdvancedChart() {
  const chartContainerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const candlestickSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null)
  const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null)
  const indicatorSeriesRefs = useRef<Map<string, ISeriesApi<any>>>(new Map())

  const { selectedPair, timeframe, indicators, drawings, selectedTool, drawMode, addDrawing } = useChartStore()
  const { trades } = useTradingStore()
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentPrice, setCurrentPrice] = useState<number>(0)
  const [currentIndicators, setCurrentIndicators] = useState<{
    rsi?: RSIResult[]
    macd?: MACDResult[]
    bb?: BBResult[]
    ema50?: MAResult[]
    ema200?: MAResult[]
    sma50?: MAResult[]
    sma200?: MAResult[]
    stoch?: StochResult[]
  }>({})

  // Drawing state
  const [drawingPoints, setDrawingPoints] = useState<{ time: number; price: number }[]>([])
  const priceLineRefs = useRef<Map<string, any>>(new Map())
  const lineSeriesRefs = useRef<Map<string, ISeriesApi<'Line'>>>(new Map())

  // Trading signals
  const signalMarkersRef = useRef<any[]>([])

  // Trade execution hook
  useTradeExecution({
    pair: selectedPair,
    currentPrice,
    currentIndicators,
    enabled: true,
  })

  // Helper function to deduplicate and sort time-series data
  const deduplicateTimeSeriesData = <T extends { time: number }>(data: T[]): T[] => {
    return Array.from(
      new Map(data.map(item => [item.time, item])).values()
    ).sort((a, b) => a.time - b.time)
  }

  // Handle drawing click
  const handleDrawingClick = (point: { time: number; price: number }) => {
    if (!selectedTool || !candlestickSeriesRef.current) return

    // Add point and check if we have enough points
    const currentPoints = drawingPoints
    const newPoints = [...currentPoints, point]

    // Determine how many points needed for the tool
    const pointsNeeded = selectedTool === 'horizontal' || selectedTool === 'vertical' ? 1 : 2

    if (newPoints.length >= pointsNeeded) {
      // Create the drawing with unique ID (timestamp + random to prevent duplicates)
      const drawingId = `${selectedTool}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      const color = selectedTool === 'trendline' ? '#3b82f6' :
                   selectedTool === 'horizontal' ? '#22c55e' :
                   selectedTool === 'vertical' ? '#ef4444' :
                   selectedTool === 'rectangle' ? '#f59e0b' :
                   '#8b5cf6'

      // Add drawing to store (moved outside setState to avoid render-during-render)
      addDrawing({
        id: drawingId,
        type: selectedTool,
        points: newPoints.slice(0, pointsNeeded),
        color,
        lineWidth: 2,
      })

      // Reset points for next drawing
      setDrawingPoints([])
    } else {
      // Not enough points yet, add to collection
      setDrawingPoints(newPoints)
    }
  }

  // Initialize chart
  useEffect(() => {
    if (!chartContainerRef.current) return

    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: '#9ca3af',
      },
      grid: {
        vertLines: { color: '#374151' },
        horzLines: { color: '#374151' },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
      },
      rightPriceScale: {
        borderColor: '#374151',
      },
      timeScale: {
        borderColor: '#374151',
        timeVisible: true,
        secondsVisible: false,
      },
      width: chartContainerRef.current.clientWidth,
      height: 600,
    })

    chartRef.current = chart

    // Create candlestick series
    const candlestickSeries = chart.addCandlestickSeries({
      upColor: '#22c55e',
      downColor: '#ef4444',
      borderVisible: false,
      wickUpColor: '#22c55e',
      wickDownColor: '#ef4444',
    })
    candlestickSeriesRef.current = candlestickSeries

    // Create volume series
    const volumeSeries = chart.addHistogramSeries({
      color: '#3b82f6',
      priceFormat: {
        type: 'volume',
      },
      priceScaleId: 'volume',
    })
    volumeSeriesRef.current = volumeSeries

    chart.priceScale('volume').applyOptions({
      scaleMargins: {
        top: 0.8,
        bottom: 0,
      },
    })

    // Handle resize
    const handleResize = () => {
      if (chartContainerRef.current && chartRef.current) {
        chartRef.current.applyOptions({
          width: chartContainerRef.current.clientWidth,
        })
      }
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      chart.remove()
      chartRef.current = null
      candlestickSeriesRef.current = null
      volumeSeriesRef.current = null
      indicatorSeriesRefs.current.clear()
    }
  }, [])

  // Handle click events for drawing tools
  useEffect(() => {
    if (!chartRef.current || !candlestickSeriesRef.current) return

    const clickHandler = (param: any) => {
      if (!selectedTool || !drawMode) return
      if (!param.time || param.point === undefined) return

      const price = candlestickSeriesRef.current?.coordinateToPrice(param.point.y)
      if (!price) return

      const clickPoint = { time: param.time as number, price }
      handleDrawingClick(clickPoint)
    }

    chartRef.current.subscribeClick(clickHandler)
  }, [selectedTool, drawMode, handleDrawingClick])

  // Fetch and update chart data
  useEffect(() => {
    const fetchData = async () => {
      if (!selectedPair || !candlestickSeriesRef.current || !volumeSeriesRef.current) return

      setIsLoading(true)
      setError(null)

      try {
        const granularity = getGranularityFromTimeframe(timeframe)
        const startTime = getStartTimeFromTimeframe(timeframe)
        const endTime = new Date().toISOString()

        const candles = await fetchCoinbaseCandles(selectedPair, granularity, startTime, endTime)

        if (candles.length === 0) {
          setError('No data available for this pair')
          setIsLoading(false)
          return
        }

        // Update candlestick data - deduplicate by time and ensure ascending order
        const uniqueCandles = Array.from(
          new Map(candles.map(c => [c.time, c])).values()
        ).sort((a, b) => a.time - b.time)

        const candleData = uniqueCandles.map((c) => ({
          time: c.time as any,
          open: c.open,
          high: c.high,
          low: c.low,
          close: c.close,
        }))
        candlestickSeriesRef.current.setData(candleData as any)

        // Update volume data
        const volumeData = uniqueCandles.map((c, index) => {
          const isUp = c.close >= c.open
          return {
            time: c.time as any,
            value: c.volume,
            color: isUp ? '#22c55e80' : '#ef444480',
          }
        })
        volumeSeriesRef.current.setData(volumeData as any)

        // Calculate and display indicators
        const indicatorData = calculateAllIndicators(uniqueCandles, indicators)

        // Store current price and indicators for trade execution
        const latestPrice = uniqueCandles[uniqueCandles.length - 1]?.close || 0
        setCurrentPrice(latestPrice)
        setCurrentIndicators({
          rsi: indicatorData['RSI_14'] as RSIResult[],
          macd: indicatorData['MACD_default'] as MACDResult[],
          bb: indicatorData['BB_20'] as BBResult[],
          ema50: indicatorData['EMA_50'] as MAResult[],
          ema200: indicatorData['EMA_200'] as MAResult[],
          sma50: indicatorData['SMA_50'] as MAResult[],
          sma200: indicatorData['SMA_200'] as MAResult[],
          stoch: indicatorData['STOCH_14'] as StochResult[],
        })

        // Detect trading signals (5 EMA x 14 EMA with RSI filter)
        const ema5 = indicatorData['EMA_5'] as MAResult[]
        const ema14 = indicatorData['EMA_14'] as MAResult[]
        const rsi14 = indicatorData['RSI_14'] as RSIResult[]

        console.log('Signal Detection Debug:', {
          ema5Length: ema5?.length || 0,
          ema14Length: ema14?.length || 0,
          rsi14Length: rsi14?.length || 0,
          hasCandlestickSeries: !!candlestickSeriesRef.current
        })

        if (ema5 && ema5.length > 0 && ema14 && ema14.length > 0 && rsi14 && rsi14.length > 0 && candlestickSeriesRef.current) {
          const signals = detectTradingSignals(
            ema5,
            ema14,
            rsi14,
            uniqueCandles.map(c => ({ time: c.time, close: c.close }))
          )

          console.log(`Detected ${signals.length} trading signals:`, signals)

          // Create new signal markers
          const markers = signals.map(signal => ({
            time: signal.time,
            position: signal.type === 'BUY' ? 'belowBar' : 'aboveBar',
            color: signal.type === 'BUY' ? '#22c55e' : '#ef4444',
            shape: signal.type === 'BUY' ? 'arrowUp' : 'arrowDown',
            text: signal.type,
            size: 1.5,
          }))

          console.log(`Adding ${markers.length} signal markers to chart`)
          // Set markers (this replaces all existing markers)
          candlestickSeriesRef.current.setMarkers(markers as any)
          signalMarkersRef.current = markers
        } else {
          console.warn('Cannot detect signals - missing required indicators:', {
            hasEma5: !!ema5,
            hasEma14: !!ema14,
            hasRsi: !!rsi14,
            hasChart: !!candlestickSeriesRef.current
          })
        }

        // Clear old indicator series
        indicatorSeriesRefs.current.forEach((series) => {
          chartRef.current?.removeSeries(series)
        })
        indicatorSeriesRefs.current.clear()

        // Add new indicator series
        Object.entries(indicatorData).forEach(([key, data]) => {
          if (!chartRef.current || !Array.isArray(data) || data.length === 0) return

          const config = indicators.find((ind) => {
            const configKey = `${ind.type}_${ind.period || 'default'}`
            return configKey === key && ind.enabled
          })

          if (!config) return

          // Handle different indicator types
          if (key.startsWith('RSI') || key.startsWith('STOCH')) {
            // Oscillator-type indicators (separate pane)
            const lineSeries = chartRef.current.addLineSeries({
              color: config.color || '#9333ea',
              lineWidth: 2,
              priceScaleId: key,
            })

            const lineData = deduplicateTimeSeriesData(data.map((d: any) => ({
              time: d.time,
              value: d.value || d.k || 0,
            })))

            lineSeries.setData(lineData)
            indicatorSeriesRefs.current.set(key, lineSeries)

            chartRef.current.priceScale(key).applyOptions({
              scaleMargins: {
                top: 0.9,
                bottom: 0,
              },
            })
          } else if (key.startsWith('MACD')) {
            // MACD with histogram and signal line
            const macdLine = chartRef.current.addLineSeries({
              color: config.color || '#3b82f6',
              lineWidth: 2,
              priceScaleId: 'macd',
            })

            const signalLine = chartRef.current.addLineSeries({
              color: '#f59e0b',
              lineWidth: 1,
              priceScaleId: 'macd',
            })

            const histogram = chartRef.current.addHistogramSeries({
              priceScaleId: 'macd',
            })

            const macdData = deduplicateTimeSeriesData(data.map((d: any) => ({
              time: d.time,
              value: d.MACD,
            })))

            const signalData = deduplicateTimeSeriesData(data.map((d: any) => ({
              time: d.time,
              value: d.signal,
            })))

            const histData = deduplicateTimeSeriesData(data.map((d: any) => ({
              time: d.time,
              value: d.histogram,
              color: d.histogram >= 0 ? '#22c55e80' : '#ef444480',
            })))

            macdLine.setData(macdData)
            signalLine.setData(signalData)
            histogram.setData(histData)

            indicatorSeriesRefs.current.set(`${key}_macd`, macdLine)
            indicatorSeriesRefs.current.set(`${key}_signal`, signalLine)
            indicatorSeriesRefs.current.set(`${key}_hist`, histogram)

            chartRef.current.priceScale('macd').applyOptions({
              scaleMargins: {
                top: 0.9,
                bottom: 0,
              },
            })
          } else if (key.startsWith('BB')) {
            // Bollinger Bands (overlay on main chart)
            const upperBand = chartRef.current.addLineSeries({
              color: config.color || '#06b6d4',
              lineWidth: 1,
              lineStyle: LineStyle.Dashed,
            })

            const middleBand = chartRef.current.addLineSeries({
              color: config.color || '#06b6d4',
              lineWidth: 1,
            })

            const lowerBand = chartRef.current.addLineSeries({
              color: config.color || '#06b6d4',
              lineWidth: 1,
              lineStyle: LineStyle.Dashed,
            })

            const upperData = deduplicateTimeSeriesData(data.map((d: any) => ({
              time: d.time,
              value: d.upper,
            })))

            const middleData = deduplicateTimeSeriesData(data.map((d: any) => ({
              time: d.time,
              value: d.middle,
            })))

            const lowerData = deduplicateTimeSeriesData(data.map((d: any) => ({
              time: d.time,
              value: d.lower,
            })))

            upperBand.setData(upperData)
            middleBand.setData(middleData)
            lowerBand.setData(lowerData)

            indicatorSeriesRefs.current.set(`${key}_upper`, upperBand)
            indicatorSeriesRefs.current.set(`${key}_middle`, middleBand)
            indicatorSeriesRefs.current.set(`${key}_lower`, lowerBand)
          } else {
            // EMA/SMA - simple line overlay
            const lineSeries = chartRef.current.addLineSeries({
              color: config.color || '#22c55e',
              lineWidth: 2,
            })

            const lineData = deduplicateTimeSeriesData(data.map((d: any) => ({
              time: d.time,
              value: d.value,
            })))

            lineSeries.setData(lineData)
            indicatorSeriesRefs.current.set(key, lineSeries)
          }
        })

        chartRef.current?.timeScale().fitContent()
        setIsLoading(false)
      } catch (err) {
        console.error('Error fetching chart data:', err)
        setError('Failed to load chart data')
        setIsLoading(false)
      }
    }

    fetchData()
  }, [selectedPair, timeframe, indicators])

  // Live price polling for paper trading (every 5 seconds)
  useEffect(() => {
    if (!selectedPair || !candlestickSeriesRef.current) return

    const pollPrice = async () => {
      try {
        const granularity = getGranularityFromTimeframe(timeframe)
        const endTime = new Date().toISOString()
        const startTime = new Date(Date.now() - 60 * 1000).toISOString() // Last minute

        const candles = await fetchCoinbaseCandles(selectedPair, granularity, startTime, endTime)

        if (candles.length > 0) {
          const latestCandle = candles[candles.length - 1]
          const price = latestCandle.close

          // Update current price for trade execution
          setCurrentPrice(price)

          // Update last candle on chart
          candlestickSeriesRef.current?.update({
            time: latestCandle.time as any,
            open: latestCandle.open,
            high: latestCandle.high,
            low: latestCandle.low,
            close: latestCandle.close,
          })
        }
      } catch (error) {
        console.error('Error polling price:', error)
      }
    }

    // Poll every 5 seconds
    const interval = setInterval(pollPrice, 5000)

    return () => {
      clearInterval(interval)
    }
  }, [selectedPair, timeframe])

  // Add trade markers to chart
  useEffect(() => {
    if (!chartRef.current || !candlestickSeriesRef.current) return

    // Filter trades for current pair
    const pairTrades = trades.filter((t) => t.pair === selectedPair)

    // Create markers for buy/sell trades
    const markers = pairTrades.map((trade) => ({
      time: Math.floor(trade.timestamp / 1000) as any,
      position: trade.type === 'BUY' ? ('belowBar' as const) : ('aboveBar' as const),
      color: trade.type === 'BUY' ? '#22c55e' : '#ef4444',
      shape: trade.type === 'BUY' ? ('arrowUp' as const) : ('arrowDown' as const),
      text: `${trade.type} ${trade.strategy}`,
    }))

    candlestickSeriesRef.current.setMarkers(markers)
  }, [trades, selectedPair])

  // Handle drawing tools
  useEffect(() => {
    if (!chartRef.current || !candlestickSeriesRef.current) return

    // Clear existing price lines
    priceLineRefs.current.forEach((line) => {
      try {
        candlestickSeriesRef.current?.removePriceLine(line)
      } catch (e) {
        // Price line might already be removed
      }
    })
    priceLineRefs.current.clear()

    // Clear existing line series (trendlines, rectangles, fibonacci, vertical)
    lineSeriesRefs.current.forEach((series) => {
      try {
        chartRef.current?.removeSeries(series)
      } catch (e) {
        // Series might already be removed
      }
    })
    lineSeriesRefs.current.clear()

    // Render each drawing
    drawings.forEach((drawing) => {
      if (drawing.points.length === 0) return

      switch (drawing.type) {
        case 'horizontal': {
          // Horizontal line at the price level
          const priceLine = candlestickSeriesRef.current?.createPriceLine({
            price: drawing.points[0].price,
            color: drawing.color,
            lineWidth: drawing.lineWidth || 2,
            lineStyle: LineStyle.Solid,
            axisLabelVisible: true,
            title: 'H-Line',
          })
          if (priceLine) {
            priceLineRefs.current.set(drawing.id, priceLine)
          }
          break
        }

        case 'trendline':
        case 'rectangle':
        case 'fibonacci':
        case 'vertical': {
          // For trendlines and other tools, use line series
          if (drawing.points.length >= 2) {
            const lineSeries = chartRef.current?.addLineSeries({
              color: drawing.color,
              lineWidth: drawing.lineWidth || 2,
              lineStyle: LineStyle.Solid,
              crosshairMarkerVisible: false,
              lastValueVisible: false,
              priceLineVisible: false,
            })

            if (lineSeries) {
              // Store the main line series
              lineSeriesRefs.current.set(drawing.id, lineSeries)

              // Create line data between the two points (sorted by time)
              const [point1, point2] = drawing.points
              const lineData = [
                { time: point1.time as any, value: point1.price },
                { time: point2.time as any, value: point2.price },
              ].sort((a, b) => Number(a.time) - Number(b.time))
              lineSeries.setData(lineData)

              // For rectangles, add additional lines
              if (drawing.type === 'rectangle') {
                // Top line
                const topLine = chartRef.current?.addLineSeries({
                  color: drawing.color,
                  lineWidth: drawing.lineWidth || 2,
                  lineStyle: LineStyle.Solid,
                  crosshairMarkerVisible: false,
                  lastValueVisible: false,
                  priceLineVisible: false,
                })
                if (topLine) {
                  lineSeriesRefs.current.set(`${drawing.id}-top`, topLine)
                  topLine.setData([
                    { time: point1.time as any, value: Math.max(point1.price, point2.price) },
                    { time: point2.time as any, value: Math.max(point1.price, point2.price) },
                  ].sort((a, b) => Number(a.time) - Number(b.time)))
                }

                // Bottom line
                const bottomLine = chartRef.current?.addLineSeries({
                  color: drawing.color,
                  lineWidth: drawing.lineWidth || 2,
                  lineStyle: LineStyle.Solid,
                  crosshairMarkerVisible: false,
                  lastValueVisible: false,
                  priceLineVisible: false,
                })
                if (bottomLine) {
                  lineSeriesRefs.current.set(`${drawing.id}-bottom`, bottomLine)
                  bottomLine.setData([
                    { time: point1.time as any, value: Math.min(point1.price, point2.price) },
                    { time: point2.time as any, value: Math.min(point1.price, point2.price) },
                  ].sort((a, b) => Number(a.time) - Number(b.time)))
                }

                // Vertical lines (left and right)
                const leftLine = chartRef.current?.addLineSeries({
                  color: drawing.color,
                  lineWidth: drawing.lineWidth || 2,
                  lineStyle: LineStyle.Solid,
                  crosshairMarkerVisible: false,
                  lastValueVisible: false,
                  priceLineVisible: false,
                })
                if (leftLine) {
                  lineSeriesRefs.current.set(`${drawing.id}-left`, leftLine)
                  leftLine.setData([
                    { time: point1.time as any, value: point1.price },
                    { time: point1.time as any, value: point2.price },
                  ])
                }

                const rightLine = chartRef.current?.addLineSeries({
                  color: drawing.color,
                  lineWidth: drawing.lineWidth || 2,
                  lineStyle: LineStyle.Solid,
                  crosshairMarkerVisible: false,
                  lastValueVisible: false,
                  priceLineVisible: false,
                })
                if (rightLine) {
                  lineSeriesRefs.current.set(`${drawing.id}-right`, rightLine)
                  rightLine.setData([
                    { time: point2.time as any, value: point1.price },
                    { time: point2.time as any, value: point2.price },
                  ])
                }
              }

              // For Fibonacci retracement levels
              if (drawing.type === 'fibonacci') {
                const priceRange = Math.abs(point2.price - point1.price)
                const levels = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1.0]
                const basePrice = Math.min(point1.price, point2.price)

                levels.forEach((level) => {
                  const fibPrice = basePrice + (priceRange * level)
                  const fibLine = candlestickSeriesRef.current?.createPriceLine({
                    price: fibPrice,
                    color: drawing.color,
                    lineWidth: 1,
                    lineStyle: LineStyle.Dashed,
                    axisLabelVisible: true,
                    title: `${(level * 100).toFixed(1)}%`,
                  })
                  if (fibLine) {
                    priceLineRefs.current.set(`${drawing.id}-fib-${level}`, fibLine)
                  }
                })
              }
            }
          }
          break
        }
      }
    })
  }, [drawings])

  return (
    <div className="glass rounded-lg p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold text-white">{selectedPair}</h2>
          <p className="text-xs text-gray-400">{timeframe} Timeframe</p>
        </div>
        <div className="flex items-center space-x-2">
          {Object.keys(
            indicators.filter((i) => i.enabled).reduce((acc, ind) => {
              acc[ind.type] = true
              return acc
            }, {} as Record<string, boolean>)
          ).map((type) => (
            <span
              key={type}
              className="px-2 py-1 bg-blue-500/20 text-blue-300 text-xs rounded border border-blue-500/30"
            >
              {type}
            </span>
          ))}
        </div>
      </div>

      {error ? (
        <div className="h-[600px] flex items-center justify-center">
          <div className="text-center">
            <div className="text-4xl mb-2">📉</div>
            <p className="text-red-400">{error}</p>
            <p className="text-xs text-gray-500 mt-2">Try selecting a different pair</p>
          </div>
        </div>
      ) : (
        <div className="relative">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900/50 rounded-lg z-10">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-2"></div>
                <p className="text-gray-400 text-sm">Loading chart data...</p>
              </div>
            </div>
          )}
          {drawMode && drawingPoints.length > 0 && (
            <div className="absolute top-4 left-4 bg-blue-500/20 border border-blue-500 rounded-lg px-4 py-2 z-20">
              <p className="text-blue-300 text-sm font-medium">
                📍 Click second point to complete drawing ({drawingPoints.length}/2)
              </p>
            </div>
          )}
          <div ref={chartContainerRef} className="w-full" />
        </div>
      )}

      <div className="mt-4 flex items-center justify-between text-xs text-gray-400">
        <div>
          Powered by Coinbase Exchange • Live Data
        </div>
        <div>
          Last updated: {new Date().toLocaleTimeString()}
        </div>
      </div>
    </div>
  )
}
