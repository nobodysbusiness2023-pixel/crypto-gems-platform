'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'

interface CoinHeatScore {
  symbol: string
  name: string
  price: number
  priceChange24h: number
  volume24h: number
  score: number
  signals: {
    priceAction: number
    volume: number
    momentum: number
  }
  recommendation: 'HOT' | 'WARM' | 'COOL' | 'COLD'
}

export default function HotCoinIndicator() {
  const [searchSymbol, setSearchSymbol] = useState('')
  const [coinToAnalyze, setCoinToAnalyze] = useState('')

  // Fetch specific coin from Coinbase
  const { data: coinData, isLoading, error } = useQuery({
    queryKey: ['hot-coin', coinToAnalyze],
    queryFn: async () => {
      if (!coinToAnalyze) return null

      const response = await axios.get('/api/market/price?source=coinbase')
      const coinbaseData = response.data.coinbase || []

      // Find matching product (try both -USD and -USDC)
      const productId1 = `${coinToAnalyze.toUpperCase()}-USD`
      const productId2 = `${coinToAnalyze.toUpperCase()}-USDC`

      let product = coinbaseData.find((p: any) => p.product_id === productId1)
      if (!product) {
        product = coinbaseData.find((p: any) => p.product_id === productId2)
      }

      if (!product) {
        throw new Error(`Coin ${coinToAnalyze} not found on Coinbase`)
      }

      return product
    },
    enabled: !!coinToAnalyze,
    staleTime: 10000,
    refetchInterval: 10000,
    refetchOnWindowFocus: false,
  })

  const analyzedCoin: CoinHeatScore | null = coinData ? (() => {
    const symbol = coinData.product?.base_currency_id || coinData.base_currency || 'UNKNOWN'
    const name = coinData.product?.display_name || coinData.display_name || symbol
    const price = parseFloat(coinData.stats?.last || '0')
    const priceChange24h = parseFloat(coinData.stats?.price_change_percentage_24h || '0')
    const volume24h = parseFloat(coinData.stats?.volume || '0')

    // Calculate heat score
    const signals = {
      priceAction: 0,
      volume: 0,
      momentum: 0,
    }

    // 1. Price Action (0-33 points)
    if (priceChange24h > 20) {
      signals.priceAction = 33
    } else if (priceChange24h > 10) {
      signals.priceAction = 28
    } else if (priceChange24h > 5) {
      signals.priceAction = 22
    } else if (priceChange24h > 2) {
      signals.priceAction = 16
    } else if (priceChange24h > 0) {
      signals.priceAction = 10
    } else if (priceChange24h < -10) {
      signals.priceAction = 0
    } else {
      signals.priceAction = 5
    }

    // 2. Volume (0-33 points)
    if (volume24h > 100000000) {
      signals.volume = 33
    } else if (volume24h > 50000000) {
      signals.volume = 28
    } else if (volume24h > 10000000) {
      signals.volume = 22
    } else if (volume24h > 1000000) {
      signals.volume = 16
    } else if (volume24h > 100000) {
      signals.volume = 10
    } else {
      signals.volume = 5
    }

    // 3. Momentum (0-34 points)
    const high24h = parseFloat(coinData.stats?.high || price.toString())
    const low24h = parseFloat(coinData.stats?.low || price.toString())
    const range = high24h - low24h
    const position = range > 0 ? ((price - low24h) / range) * 100 : 50

    if (priceChange24h > 5 && position > 80) {
      signals.momentum = 34
    } else if (priceChange24h > 2 && position > 60) {
      signals.momentum = 28
    } else if (priceChange24h > 0 && position > 50) {
      signals.momentum = 20
    } else if (position > 40) {
      signals.momentum = 12
    } else {
      signals.momentum = 5
    }

    const score = signals.priceAction + signals.volume + signals.momentum

    let recommendation: CoinHeatScore['recommendation']
    if (score >= 75) {
      recommendation = 'HOT'
    } else if (score >= 50) {
      recommendation = 'WARM'
    } else if (score >= 30) {
      recommendation = 'COOL'
    } else {
      recommendation = 'COLD'
    }

    return {
      symbol,
      name,
      price,
      priceChange24h,
      volume24h,
      score,
      signals,
      recommendation,
    }
  })() : null

  const handleAnalyze = () => {
    if (searchSymbol.trim()) {
      setCoinToAnalyze(searchSymbol.trim())
    }
  }

  const getRecommendationColor = (rec: string) => {
    switch (rec) {
      case 'HOT':
        return 'text-red-400 bg-red-500/20'
      case 'WARM':
        return 'text-orange-400 bg-orange-500/20'
      case 'COOL':
        return 'text-blue-400 bg-blue-500/20'
      default:
        return 'text-gray-400 bg-gray-500/20'
    }
  }

  const getEmoji = (rec: string) => {
    switch (rec) {
      case 'HOT':
        return '🔥'
      case 'WARM':
        return '🌡️'
      case 'COOL':
        return '❄️'
      default:
        return '🧊'
    }
  }

  return (
    <div className="glass rounded-lg p-4 animate-fade-in">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-lg font-bold text-white">Hot or Not</h3>
          <p className="text-xs text-gray-400">Coinbase Heat Analyzer</p>
        </div>
        <div className="text-2xl">🔥</div>
      </div>

      {/* Search Box */}
      <div className="flex space-x-2 mb-4">
        <input
          type="text"
          value={searchSymbol}
          onChange={(e) => setSearchSymbol(e.target.value.toUpperCase())}
          onKeyPress={(e) => e.key === 'Enter' && handleAnalyze()}
          placeholder="Enter symbol (e.g., BTC, ETH, BONK)"
          className="flex-1 bg-gray-800 text-white px-3 py-2 rounded border border-gray-700 focus:border-blue-500 focus:outline-none text-sm"
        />
        <button
          onClick={handleAnalyze}
          disabled={!searchSymbol.trim()}
          className="px-4 py-2 bg-blue-500 text-white rounded font-medium hover:bg-blue-600 disabled:bg-gray-700 disabled:text-gray-500 transition text-sm"
        >
          Analyze
        </button>
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="py-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-2"></div>
          <p className="text-gray-400 text-sm">Analyzing {coinToAnalyze}...</p>
        </div>
      ) : error ? (
        <div className="py-8 text-center">
          <div className="text-4xl mb-2">❌</div>
          <p className="text-red-400 text-sm">Coin not found on Coinbase</p>
          <p className="text-gray-500 text-xs mt-1">Try BTC, ETH, SOL, etc.</p>
        </div>
      ) : analyzedCoin ? (
        <div className="bg-gray-800/30 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <span className="text-white font-bold text-lg">{analyzedCoin.symbol}</span>
              <span className={`px-2 py-1 rounded text-xs font-bold ${getRecommendationColor(analyzedCoin.recommendation)}`}>
                {getEmoji(analyzedCoin.recommendation)} {analyzedCoin.recommendation}
              </span>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-yellow-400">{analyzedCoin.score}</div>
              <div className="text-xs text-gray-400">Heat Score</div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-3">
            <div>
              <div className="text-gray-500 text-xs">Price</div>
              <div className="text-white font-mono text-sm">
                ${analyzedCoin.price >= 1 ? analyzedCoin.price.toFixed(2) : analyzedCoin.price.toFixed(4)}
              </div>
            </div>
            <div>
              <div className="text-gray-500 text-xs">24h Change</div>
              <div className={`font-mono font-medium text-sm ${analyzedCoin.priceChange24h >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {analyzedCoin.priceChange24h >= 0 ? '+' : ''}{analyzedCoin.priceChange24h.toFixed(1)}%
              </div>
            </div>
            <div>
              <div className="text-gray-500 text-xs">Volume</div>
              <div className="text-white font-mono text-sm">
                ${analyzedCoin.volume24h > 1000000 ? `${(analyzedCoin.volume24h / 1000000).toFixed(1)}M` : `${(analyzedCoin.volume24h / 1000).toFixed(0)}K`}
              </div>
            </div>
          </div>

          {/* Signal Breakdown */}
          <div className="space-y-2">
            <div className="text-xs text-gray-400 mb-1">Heat Signals</div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-400">Price Action</span>
                <span className="text-red-400 font-bold">{analyzedCoin.signals.priceAction}/33</span>
              </div>
              <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-red-500 transition-all"
                  style={{ width: `${(analyzedCoin.signals.priceAction / 33) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-400">Volume</span>
                <span className="text-blue-400 font-bold">{analyzedCoin.signals.volume}/33</span>
              </div>
              <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 transition-all"
                  style={{ width: `${(analyzedCoin.signals.volume / 33) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-400">Momentum</span>
                <span className="text-green-400 font-bold">{analyzedCoin.signals.momentum}/34</span>
              </div>
              <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-500 transition-all"
                  style={{ width: `${(analyzedCoin.signals.momentum / 34) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="py-8 text-center">
          <div className="text-4xl mb-2">🔍</div>
          <p className="text-gray-400 text-sm">Enter a coin symbol to analyze</p>
          <p className="text-gray-500 text-xs mt-1">Example: BTC, ETH, SOL, BONK</p>
        </div>
      )}

      <div className="mt-3 text-xs text-gray-500 text-center">
        Coinbase market data • Auto-refresh every 10s
      </div>
    </div>
  )
}
