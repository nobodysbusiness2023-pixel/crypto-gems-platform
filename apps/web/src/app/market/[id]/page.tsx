'use client'

import { use, useState, useEffect, Suspense } from 'react'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { useChartStore } from '@/stores/chartStore'
import IndicatorsPanel from '@/components/IndicatorsPanel'

// Dynamically import chart to avoid SSR issues
const AdvancedChart = dynamic(() => import('@/components/AdvancedChart'), {
  ssr: false,
  loading: () => (
    <div className="glass rounded-lg p-6 h-[500px] flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto mb-4"></div>
        <p className="text-gray-400">Loading chart...</p>
      </div>
    </div>
  ),
})

interface ProductDetails {
  product: {
    id: string
    base_currency: string
    quote_currency: string
    display_name: string
    status: string
    trading_disabled: boolean
  }
  stats: {
    open: string
    high: string
    low: string
    volume: string
    last: string
    volume_30day: string
  }
  ticker: {
    price: string
    bid: string
    ask: string
    volume: string
  }
  price_change_24h: number
  price_change_percentage_24h: number
  high_24h: number
  low_24h: number
  current_price: number
  volume_24h: number
  volume_30d: number
  spread: number
  spread_percentage: number
}

export default function MarketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const productId = id.toUpperCase()
  const { setSelectedPair, timeframe, setTimeframe } = useChartStore()

  // Fetch product details from aggregated market price endpoint
  const { data: product, isLoading, error: fetchError } = useQuery({
    queryKey: ['market-product', productId],
    queryFn: async () => {
      const response = await fetch(`/api/market/price?source=coinbase&symbol=${productId}`)
      if (!response.ok) {
        throw new Error('Failed to fetch product details')
      }
      const data = await response.json()
      const coinbaseData = data.coinbase || []
      const productMatch = coinbaseData.find((p: any) => p.product_id === productId)

      if (!productMatch) {
        throw new Error('Product not found')
      }

      return productMatch as ProductDetails
    },
    refetchInterval: 10000, // 10 seconds (matches price endpoint TTL)
    staleTime: 10000,
    retry: 1, // Only retry once
  })

  // Set the selected pair when product data loads
  useEffect(() => {
    if (product) {
      setSelectedPair(productId)
    }
  }, [product, productId, setSelectedPair])

  // Calculate market sentiment
  const getMarketSentiment = () => {
    if (!product) return { label: 'NEUTRAL', color: 'text-gray-400', bg: 'bg-gray-500/10' }

    const change = product.price_change_percentage_24h
    if (change > 10) return { label: 'VERY BULLISH', color: 'text-green-500', bg: 'bg-green-500/20', icon: '🚀' }
    if (change > 5) return { label: 'BULLISH', color: 'text-green-400', bg: 'bg-green-500/10', icon: '📈' }
    if (change > 0) return { label: 'SLIGHTLY BULLISH', color: 'text-green-300', bg: 'bg-green-500/5', icon: '📊' }
    if (change < -10) return { label: 'VERY BEARISH', color: 'text-red-500', bg: 'bg-red-500/20', icon: '🔻' }
    if (change < -5) return { label: 'BEARISH', color: 'text-red-400', bg: 'bg-red-500/10', icon: '📉' }
    if (change < 0) return { label: 'SLIGHTLY BEARISH', color: 'text-red-300', bg: 'bg-red-500/5', icon: '📊' }
    return { label: 'NEUTRAL', color: 'text-gray-400', bg: 'bg-gray-500/10', icon: '➡️' }
  }

  // Calculate buy/sell recommendation
  const getTradeRecommendation = () => {
    if (!product) return { action: 'HOLD', color: 'text-gray-400', bg: 'bg-gray-500/10', reason: 'Loading...' }

    const change24h = product.price_change_percentage_24h
    const currentPrice = product.current_price
    const high24h = product.high_24h
    const low24h = product.low_24h
    const priceRange = high24h - low24h
    const pricePosition = ((currentPrice - low24h) / priceRange) * 100

    // Strong buy signals
    if (change24h > 5 && pricePosition > 80) {
      return {
        action: 'STRONG BUY',
        color: 'text-green-500',
        bg: 'bg-green-500/20',
        reason: 'Strong upward momentum near 24h high'
      }
    }
    if (change24h > 0 && pricePosition < 30) {
      return {
        action: 'BUY',
        color: 'text-green-400',
        bg: 'bg-green-500/10',
        reason: 'Positive momentum near 24h low - good entry point'
      }
    }

    // Strong sell signals
    if (change24h < -5 && pricePosition < 20) {
      return {
        action: 'STRONG SELL',
        color: 'text-red-500',
        bg: 'bg-red-500/20',
        reason: 'Strong downward momentum near 24h low'
      }
    }
    if (change24h < 0 && pricePosition > 70) {
      return {
        action: 'SELL',
        color: 'text-red-400',
        bg: 'bg-red-500/10',
        reason: 'Negative momentum near 24h high - consider taking profit'
      }
    }

    // Neutral signals
    if (Math.abs(change24h) < 2) {
      return {
        action: 'HOLD',
        color: 'text-yellow-400',
        bg: 'bg-yellow-500/10',
        reason: 'Low volatility - wait for clearer signals'
      }
    }

    return {
      action: 'HOLD',
      color: 'text-gray-400',
      bg: 'bg-gray-500/10',
      reason: 'Mixed signals - monitor closely'
    }
  }

  // Calculate volume trend
  const getVolumeTrend = () => {
    if (!product) return { label: 'NORMAL', color: 'text-gray-400' }

    const avgDaily30d = product.volume_30d / 30
    const current24h = product.volume_24h
    const ratio = current24h / avgDaily30d

    if (ratio > 1.5) return { label: 'VERY HIGH', color: 'text-orange-500', icon: '🔥' }
    if (ratio > 1.2) return { label: 'HIGH', color: 'text-orange-400', icon: '📊' }
    if (ratio < 0.5) return { label: 'VERY LOW', color: 'text-blue-500', icon: '💤' }
    if (ratio < 0.8) return { label: 'LOW', color: 'text-blue-400', icon: '📉' }
    return { label: 'NORMAL', color: 'text-gray-400', icon: '➡️' }
  }

  const sentiment = getMarketSentiment()
  const recommendation = getTradeRecommendation()
  const volumeTrend = getVolumeTrend()

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-12 bg-gray-800 rounded w-1/3"></div>
            <div className="h-96 bg-gray-800 rounded"></div>
            <div className="grid grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-24 bg-gray-800 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (fetchError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-8 flex items-center justify-center">
        <div className="text-center glass rounded-lg p-8 max-w-md">
          <div className="text-6xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold text-white mb-4">Product Not Available</h1>
          <p className="text-gray-400 mb-2">
            {productId} is not available on Coinbase Advanced or data could not be loaded.
          </p>
          <p className="text-sm text-gray-500 mb-6">
            Error: {fetchError.message}
          </p>
          <Link href="/movers" className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg inline-block transition">
            ← Back to Market Movers
          </Link>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-8 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Product not found</h1>
          <Link href="/movers" className="text-blue-400 hover:underline">
            Back to Market Movers
          </Link>
        </div>
      </div>
    )
  }

  const isPositive = product.price_change_percentage_24h > 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Header */}
      <header className="glass border-b border-gray-800 sticky top-0 z-50 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link href="/movers" className="text-blue-400 hover:text-blue-300 text-sm">
            ← Back to Market Movers
          </Link>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Product Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white flex items-center space-x-3">
              <span>{product.product.base_currency}</span>
              <span className="text-gray-400 text-2xl">/ {product.product.quote_currency}</span>
            </h1>
            <div className="flex items-center space-x-4 mt-2">
              <span className="text-gray-400">{product.product.display_name}</span>
              <span className="text-gray-600">•</span>
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${sentiment.bg} ${sentiment.color}`}>
                {sentiment.icon} {sentiment.label}
              </span>
            </div>
          </div>

          {/* Live Status Indicator */}
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-xs text-gray-400">LIVE</span>
          </div>
        </div>

        {/* Main Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Current Price */}
          <div className="glass rounded-lg p-6">
            <div className="text-sm text-gray-400 mb-1">Current Price</div>
            <div className="text-3xl font-bold text-white mb-2">
              ${product.current_price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 8 })}
            </div>
            <div className={`text-sm font-medium ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
              {isPositive ? '▲' : '▼'} ${Math.abs(product.price_change_24h).toFixed(2)} ({isPositive ? '+' : ''}{product.price_change_percentage_24h.toFixed(2)}%)
            </div>
          </div>

          {/* 24h Volume */}
          <div className="glass rounded-lg p-6">
            <div className="text-sm text-gray-400 mb-1">24h Volume</div>
            <div className="text-2xl font-bold text-white mb-2">
              {product.volume_24h >= 1e9
                ? `$${(product.volume_24h / 1e9).toFixed(2)}B`
                : product.volume_24h >= 1e6
                ? `$${(product.volume_24h / 1e6).toFixed(2)}M`
                : `$${(product.volume_24h / 1e3).toFixed(2)}K`}
            </div>
            <div className={`text-xs ${volumeTrend.color}`}>
              {volumeTrend.icon} {volumeTrend.label} Volume
            </div>
          </div>

          {/* 24h High/Low */}
          <div className="glass rounded-lg p-6">
            <div className="text-sm text-gray-400 mb-1">24h Range</div>
            <div className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">High:</span>
                <span className="text-green-400 font-mono">${product.high_24h.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Low:</span>
                <span className="text-red-400 font-mono">${product.low_24h.toLocaleString()}</span>
              </div>
            </div>
            <div className="mt-2 text-xs text-gray-500">
              Range: ${(product.high_24h - product.low_24h).toFixed(2)}
            </div>
          </div>

          {/* Spread */}
          <div className="glass rounded-lg p-6">
            <div className="text-sm text-gray-400 mb-1">Bid/Ask Spread</div>
            <div className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Bid:</span>
                <span className="text-blue-400 font-mono">${parseFloat(product.ticker.bid).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Ask:</span>
                <span className="text-purple-400 font-mono">${parseFloat(product.ticker.ask).toLocaleString()}</span>
              </div>
            </div>
            <div className="mt-2 text-xs text-gray-500">
              Spread: {product.spread_percentage.toFixed(3)}%
            </div>
          </div>
        </div>

        {/* Trading Recommendation Banner */}
        <div className={`${recommendation.bg} rounded-lg p-6 mb-8 border-l-4 ${recommendation.color.replace('text-', 'border-')}`}>
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <h3 className="text-2xl font-bold text-white">Trade Recommendation:</h3>
                <span className={`text-3xl font-bold ${recommendation.color}`}>{recommendation.action}</span>
              </div>
              <p className="text-gray-300">{recommendation.reason}</p>
              <p className="text-xs text-gray-500 mt-2">
                * This is an automated recommendation based on technical analysis. Always do your own research.
              </p>
            </div>
          </div>
        </div>

        {/* Price Chart + Technical Indicators Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
          {/* Chart (9 cols) */}
          <div className="lg:col-span-9">
            <div className="glass rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-white">Price Chart</h3>

                {/* Timeframe Selector */}
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-gray-400 mr-2">Timeframe:</span>
                  {(['5m', '15m', '1h', '4h', '1d'] as const).map((tf) => (
                    <button
                      key={tf}
                      onClick={() => setTimeframe(tf)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                        timeframe === tf
                          ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/50'
                          : 'bg-gray-800/50 text-gray-400 hover:bg-gray-800 hover:text-white'
                      }`}
                    >
                      {tf.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
              <AdvancedChart />
            </div>
          </div>

          {/* Technical Indicators Panel (3 cols) */}
          <div className="lg:col-span-3">
            <Suspense fallback={<div className="glass rounded-lg p-6 h-96 animate-pulse"></div>}>
              <IndicatorsPanel />
            </Suspense>
          </div>
        </div>

        {/* Detailed Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Price Statistics */}
          <div className="glass rounded-lg p-6">
            <h3 className="text-lg font-bold text-white mb-4">📊 Price Statistics</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-400">Open (24h)</span>
                <span className="text-white font-mono">${parseFloat(product.stats.open).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">High (24h)</span>
                <span className="text-green-400 font-mono">${product.high_24h.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Low (24h)</span>
                <span className="text-red-400 font-mono">${product.low_24h.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Current</span>
                <span className="text-white font-mono">${product.current_price.toLocaleString()}</span>
              </div>
              <div className="flex justify-between border-t border-gray-700 pt-3">
                <span className="text-gray-400">24h Change</span>
                <span className={`font-mono ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
                  {isPositive ? '+' : ''}${product.price_change_24h.toFixed(2)} ({isPositive ? '+' : ''}{product.price_change_percentage_24h.toFixed(2)}%)
                </span>
              </div>
            </div>
          </div>

          {/* Volume Statistics */}
          <div className="glass rounded-lg p-6">
            <h3 className="text-lg font-bold text-white mb-4">📈 Volume Analysis</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-400">24h Volume</span>
                <span className="text-white font-mono">
                  {product.volume_24h >= 1e9
                    ? `$${(product.volume_24h / 1e9).toFixed(2)}B`
                    : product.volume_24h >= 1e6
                    ? `$${(product.volume_24h / 1e6).toFixed(2)}M`
                    : `$${(product.volume_24h / 1e3).toFixed(2)}K`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">30d Volume</span>
                <span className="text-white font-mono">
                  {product.volume_30d >= 1e9
                    ? `$${(product.volume_30d / 1e9).toFixed(2)}B`
                    : product.volume_30d >= 1e6
                    ? `$${(product.volume_30d / 1e6).toFixed(2)}M`
                    : `$${(product.volume_30d / 1e3).toFixed(2)}K`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Avg Daily (30d)</span>
                <span className="text-white font-mono">
                  ${((product.volume_30d / 30) / 1e6).toFixed(2)}M
                </span>
              </div>
              <div className="flex justify-between border-t border-gray-700 pt-3">
                <span className="text-gray-400">Volume Trend</span>
                <span className={`font-mono ${volumeTrend.color}`}>
                  {volumeTrend.icon} {volumeTrend.label}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">vs 30d Avg</span>
                <span className={`font-mono ${(product.volume_24h / (product.volume_30d / 30)) > 1 ? 'text-green-400' : 'text-red-400'}`}>
                  {((product.volume_24h / (product.volume_30d / 30)) * 100).toFixed(0)}%
                </span>
              </div>
            </div>
          </div>

          {/* Market Sentiment */}
          <div className="glass rounded-lg p-6">
            <h3 className="text-lg font-bold text-white mb-4">💭 Market Sentiment</h3>
            <div className="space-y-4">
              <div className={`${sentiment.bg} rounded-lg p-4 text-center`}>
                <div className="text-4xl mb-2">{sentiment.icon}</div>
                <div className={`text-2xl font-bold ${sentiment.color}`}>{sentiment.label}</div>
                <div className="text-sm text-gray-400 mt-2">
                  Based on 24h price action
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Price Momentum</span>
                  <span className={isPositive ? 'text-green-400' : 'text-red-400'}>
                    {isPositive ? 'Upward' : 'Downward'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Volatility</span>
                  <span className="text-orange-400">
                    {Math.abs(product.price_change_percentage_24h) > 10 ? 'High' :
                     Math.abs(product.price_change_percentage_24h) > 5 ? 'Medium' : 'Low'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Trading Info */}
          <div className="glass rounded-lg p-6">
            <h3 className="text-lg font-bold text-white mb-4">ℹ️ Trading Info</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-400">Product ID</span>
                <span className="text-white font-mono">{product.product.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Base Currency</span>
                <span className="text-white font-mono">{product.product.base_currency}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Quote Currency</span>
                <span className="text-white font-mono">{product.product.quote_currency}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Status</span>
                <span className={`font-mono ${product.product.status === 'online' ? 'text-green-400' : 'text-red-400'}`}>
                  {product.product.status.toUpperCase()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Trading</span>
                <span className={`font-mono ${product.product.trading_disabled ? 'text-red-400' : 'text-green-400'}`}>
                  {product.product.trading_disabled ? 'DISABLED' : 'ENABLED'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-8 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
          <p className="text-xs text-yellow-300">
            <strong>Disclaimer:</strong> This information is for educational purposes only and should not be considered financial advice.
            Cryptocurrency trading carries significant risk. Always conduct your own research and consult with financial professionals before making investment decisions.
          </p>
        </div>
      </div>
    </div>
  )
}
