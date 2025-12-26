'use client'

import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

interface PricePoint {
  timestamp: number
  price: number
}

interface DrawdownPoint extends PricePoint {
  drawdown: number
  ath: number
}

interface CycleMetrics {
  currentPrice: number
  ath: number
  athDate: Date
  currentDrawdown: number
  regime: 'Bull' | 'Bear' | 'Accumulation'
  regimeColor: string
  regimeIcon: string
  ema200: number
  emaPosition: number
  volatility: number
  daysSinceATH: number
  daysSinceHalving: number
}

interface RegimePeriod {
  startDate: Date
  endDate: Date
  type: 'Bull' | 'Bear' | 'Accumulation'
  startPrice: number
  endPrice: number
  return: number
}

interface TimeRangeConfig {
  interval: string
  start: number
  limit: number
}

function getTimeRangeConfig(timeRange: '1y' | '5y' | 'all'): TimeRangeConfig {
  const now = Date.now()

  switch (timeRange) {
    case '1y':
      return {
        interval: '1d',
        start: now - 365 * 24 * 60 * 60 * 1000,
        limit: 365,
      }
    case '5y':
      return {
        interval: '1d',
        start: now - 1000 * 24 * 60 * 60 * 1000,
        limit: 1000,
      }
    case 'all':
      return {
        interval: '3d',
        start: now - 1000 * 3 * 24 * 60 * 60 * 1000,
        limit: 1000,
      }
  }
}

export function useMarketCycleData(timeRange: '1y' | '5y' | 'all' = '5y') {
  const config = getTimeRangeConfig(timeRange)

  // Single unified query - shared across all components
  const { data: rawData, isLoading, error } = useQuery({
    queryKey: ['market-cycle-data', timeRange],
    queryFn: async () => {
      const response = await fetch(
        `/api/market/historical?symbol=BTCUSDT&interval=${config.interval}&limit=${config.limit}&startTime=${config.start}&endTime=${Date.now()}`
      )
      if (!response.ok) throw new Error('Failed to fetch market cycle data')
      const result = await response.json()

      return result.data.map((item: any) => ({
        timestamp: item.timestamp,
        price: item.close,
        volume: item.volume,
      }))
    },
    staleTime: 300000, // 5 minutes
    refetchInterval: 300000,
    refetchOnWindowFocus: false,
  })

  // Compute all derived data once
  const computedData = useMemo(() => {
    if (!rawData || rawData.length === 0) {
      return {
        priceHistory: [],
        drawdownData: [],
        cycleMetrics: null,
        regimePeriods: [],
      }
    }

    // Calculate drawdowns with rolling ATH
    let rollingATH = rawData[0].price
    const drawdownData: DrawdownPoint[] = rawData.map((point: PricePoint) => {
      if (point.price > rollingATH) rollingATH = point.price
      const drawdown = ((point.price - rollingATH) / rollingATH) * 100
      return {
        timestamp: point.timestamp,
        price: point.price,
        drawdown,
        ath: rollingATH,
      }
    })

    // Calculate cycle metrics
    const currentPrice = rawData[rawData.length - 1].price
    const ath = Math.max(...rawData.map((p: PricePoint) => p.price))
    const athDate = new Date(rawData.find((p: PricePoint) => p.price === ath)?.timestamp || Date.now())
    const currentDrawdown = ((currentPrice - ath) / ath) * 100

    // Determine regime
    let regime: 'Bull' | 'Bear' | 'Accumulation'
    let regimeColor: string
    let regimeIcon: string

    if (currentDrawdown > -20) {
      regime = 'Bull'
      regimeColor = 'text-green-400'
      regimeIcon = '🐂'
    } else if (currentDrawdown < -50) {
      regime = 'Accumulation'
      regimeColor = 'text-blue-400'
      regimeIcon = '📥'
    } else {
      regime = 'Bear'
      regimeColor = 'text-red-400'
      regimeIcon = '🐻'
    }

    // Calculate 200-day EMA
    const last200Days = rawData.slice(-200)
    const ema200 = last200Days.reduce((sum: number, p: PricePoint) => sum + p.price, 0) / last200Days.length
    const emaPosition = ((currentPrice - ema200) / ema200) * 100

    // Calculate volatility (30-day)
    const last30Days = rawData.slice(-30)
    const returns = last30Days.slice(1).map((p: PricePoint, i: number) =>
      (p.price - last30Days[i].price) / last30Days[i].price
    )
    const variance = returns.reduce((sum: number, r: number) => sum + r * r, 0) / returns.length
    const volatility = Math.sqrt(variance) * Math.sqrt(365) * 100

    const daysSinceATH = Math.floor((Date.now() - athDate.getTime()) / (1000 * 60 * 60 * 24))
    const lastHalving = new Date('2024-04-19')
    const daysSinceHalving = Math.floor((Date.now() - lastHalving.getTime()) / (1000 * 60 * 60 * 24))

    const cycleMetrics: CycleMetrics = {
      currentPrice,
      ath,
      athDate,
      currentDrawdown,
      regime,
      regimeColor,
      regimeIcon,
      ema200,
      emaPosition,
      volatility,
      daysSinceATH,
      daysSinceHalving,
    }

    // Identify regime periods
    const regimePeriods: RegimePeriod[] = []
    let currentRegime: 'Bull' | 'Bear' | 'Accumulation' | null = null
    let regimeStart: any = null

    drawdownData.forEach((point, index) => {
      let newRegime: 'Bull' | 'Bear' | 'Accumulation'
      if (point.drawdown > -20) newRegime = 'Bull'
      else if (point.drawdown < -50) newRegime = 'Accumulation'
      else newRegime = 'Bear'

      if (newRegime !== currentRegime) {
        if (regimeStart && currentRegime) {
          const prevPoint = drawdownData[index - 1]
          regimePeriods.push({
            startDate: new Date(regimeStart.timestamp),
            endDate: new Date(prevPoint.timestamp),
            type: currentRegime,
            startPrice: regimeStart.price,
            endPrice: prevPoint.price,
            return: ((prevPoint.price - regimeStart.price) / regimeStart.price) * 100,
          })
        }
        currentRegime = newRegime
        regimeStart = point
      }
    })

    // Close final regime
    if (regimeStart && currentRegime) {
      const lastPoint = drawdownData[drawdownData.length - 1]
      regimePeriods.push({
        startDate: new Date(regimeStart.timestamp),
        endDate: new Date(lastPoint.timestamp),
        type: currentRegime,
        startPrice: regimeStart.price,
        endPrice: lastPoint.price,
        return: ((lastPoint.price - regimeStart.price) / regimeStart.price) * 100,
      })
    }

    return {
      priceHistory: rawData,
      drawdownData,
      cycleMetrics,
      regimePeriods,
    }
  }, [rawData])

  return {
    ...computedData,
    isLoading,
    error,
  }
}
