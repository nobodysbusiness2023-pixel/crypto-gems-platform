'use client'

import { useState, useMemo, useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useCoinDetails, useTrendingCoins } from '@/hooks/useMarketData'
import axios from 'axios'

interface HotScore {
  score: number
  signals: {
    priceAction: number
    volume: number
    momentum: number
    trending: number
  }
  recommendation: 'HOT' | 'WARM' | 'COOL' | 'COLD'
  reasoning: string[]
}

export default function HotCoinIndicator() {
  const queryClient = useQueryClient()
  const [inputSymbol, setInputSymbol] = useState('BTC')
  const [selectedCoinId, setSelectedCoinId] = useState('bitcoin')
  const [selectedCoinSymbol, setSelectedCoinSymbol] = useState('BTC')
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState('')

  // Fetch coin details from CoinGecko
  const { data: coinDetails } = useCoinDetails(selectedCoinId)

  // Fetch trending coins
  const { data: trendingData } = useTrendingCoins()

  // Auto-analyze BTC on component mount
  useEffect(() => {
    if (!coinDetails && selectedCoinId === 'bitcoin') {
      // Trigger initial load by setting analyzing state briefly
      setAnalyzing(true)
      setTimeout(() => setAnalyzing(false), 1000)
    }
  }, [])

  // Fetch Binance 24hr ticker data from aggregated endpoint
  const { data: binanceData } = useQuery({
    queryKey: ['market-price-binance', selectedCoinSymbol],
    queryFn: async () => {
      try {
        const response = await axios.get(`/api/market/price?source=binance&symbol=${selectedCoinSymbol}USDT`)
        const result = response.data
        // Extract the specific symbol data from Binance array
        const symbolData = result.binance?.find((item: any) => item.symbol === `${selectedCoinSymbol}USDT`)
        return symbolData || null
      } catch (error) {
        return null
      }
    },
    enabled: !!selectedCoinSymbol,
    staleTime: 10000, // Matches price endpoint TTL
  })

  // Fetch DexScreener data for smaller coins
  // NOTE: DexScreener currently uses direct external API call
  // TODO: Move to backend endpoint /api/market/dex when implemented
  const { data: dexData } = useQuery({
    queryKey: ['dex-pairs', selectedCoinSymbol],
    queryFn: async () => {
      try {
        const response = await axios.get(`https://api.dexscreener.com/latest/dex/search?q=${selectedCoinSymbol}`)
        return response.data.pairs?.[0] || null
      } catch (error) {
        return null
      }
    },
    enabled: !!selectedCoinSymbol,
    staleTime: 30000,
  })

  // Map symbol to CoinGecko ID (simple mapping for common coins)
  const symbolToCoinGeckoId = (symbol: string): string => {
    const symbolMap: Record<string, string> = {
      'BTC': 'bitcoin',
      'ETH': 'ethereum',
      'BNB': 'binancecoin',
      'SOL': 'solana',
      'XRP': 'ripple',
      'ADA': 'cardano',
      'DOGE': 'dogecoin',
      'DOT': 'polkadot',
      'MATIC': 'matic-network',
      'LINK': 'chainlink',
      'UNI': 'uniswap',
      'AVAX': 'avalanche-2',
      'ATOM': 'cosmos',
      'LTC': 'litecoin',
      'BCH': 'bitcoin-cash',
      'NEAR': 'near',
      'ALGO': 'algorand',
      'FIL': 'filecoin',
      'APT': 'aptos',
      'ARB': 'arbitrum',
      'OP': 'optimism',
      'BONK': 'bonk',
      'PEPE': 'pepe',
      'WIF': 'dogwifcoin',
    }
    return symbolMap[symbol.toUpperCase()] || symbol.toLowerCase()
  }

  // Handle analyze button - use typed symbol directly
  const handleAnalyze = async () => {
    setError('')
    setAnalyzing(true)

    try {
      const symbol = inputSymbol.trim().toUpperCase()
      if (!symbol) {
        setError('Please enter a coin symbol')
        setAnalyzing(false)
        return
      }

      // Update selected coin states
      const coinId = symbolToCoinGeckoId(symbol)
      setSelectedCoinSymbol(symbol)
      setSelectedCoinId(coinId)

      // Wait for state to update, then invalidate queries to refetch with new state
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ['coinDetails', coinId] })
        queryClient.invalidateQueries({ queryKey: ['trendingCoins'] })
        queryClient.invalidateQueries({ queryKey: ['binance-ticker', symbol] })
        queryClient.invalidateQueries({ queryKey: ['dex-pairs', symbol] })

        setTimeout(() => setAnalyzing(false), 1500)
      }, 300)
    } catch (err) {
      setError('Failed to analyze coin')
      setAnalyzing(false)
    }
  }

  // Calculate Hot Score using ALL data sources
  const hotScore: HotScore = useMemo(() => {
    if (!coinDetails) {
      return {
        score: 0,
        signals: { priceAction: 0, volume: 0, momentum: 0, trending: 0 },
        recommendation: 'COLD',
        reasoning: ['Select a coin and click Analyze'],
      }
    }

    const signals = {
      priceAction: 0,
      volume: 0,
      momentum: 0,
      trending: 0,
    }

    const reasoning: string[] = []

    // 1. Price Action Score (0-25 points) - Multi-source
    const cgPriceChange24h = coinDetails.market_data?.price_change_percentage_24h || 0
    const cgPriceChange7d = coinDetails.market_data?.price_change_percentage_7d || 0
    const binanceChange = binanceData?.priceChangePercent ? parseFloat(binanceData.priceChangePercent) : null
    const dexChange = dexData?.priceChange?.h24 || null

    // Use average of available sources or single source
    const priceChange24h = binanceChange !== null && dexChange !== null
      ? (cgPriceChange24h + binanceChange + dexChange) / 3
      : binanceChange !== null
      ? (cgPriceChange24h + binanceChange) / 2
      : dexChange !== null
      ? (cgPriceChange24h + dexChange) / 2
      : cgPriceChange24h

    if (priceChange24h > 15) {
      signals.priceAction = 25
      reasoning.push(`🚀 Extreme 24h surge: +${priceChange24h.toFixed(1)}%`)
    } else if (priceChange24h > 10) {
      signals.priceAction = 22
      reasoning.push(`📈 Strong 24h pump: +${priceChange24h.toFixed(1)}%`)
    } else if (priceChange24h > 5) {
      signals.priceAction = 18
      reasoning.push(`✅ Good 24h gain: +${priceChange24h.toFixed(1)}%`)
    } else if (priceChange24h > 2) {
      signals.priceAction = 14
      reasoning.push(`➕ Positive 24h: +${priceChange24h.toFixed(1)}%`)
    } else if (priceChange24h < -10) {
      signals.priceAction = 0
      reasoning.push(`⚠️ Heavy 24h drop: ${priceChange24h.toFixed(1)}%`)
    } else if (priceChange24h < -5) {
      signals.priceAction = 5
      reasoning.push(`📉 Declining: ${priceChange24h.toFixed(1)}%`)
    } else {
      signals.priceAction = 10
      reasoning.push(`Flat 24h price action`)
    }

    // 2. Volume Score (0-25 points) - Multi-exchange
    const cgVolume = coinDetails.market_data?.total_volume?.usd || 0
    const binanceVolume = binanceData?.volume ? parseFloat(binanceData.volume) * parseFloat(binanceData.lastPrice || '0') : 0
    const dexVolume = dexData?.volume?.h24 || 0

    const totalVolume = cgVolume + binanceVolume + dexVolume
    const marketCap = coinDetails.market_data?.market_cap?.usd || 1
    const volumeRatio = totalVolume / marketCap

    if (volumeRatio > 0.8) {
      signals.volume = 25
      reasoning.push(`🔥 Massive volume: ${(volumeRatio * 100).toFixed(0)}% of market cap`)
    } else if (volumeRatio > 0.5) {
      signals.volume = 22
      reasoning.push(`💪 Extremely high volume ratio`)
    } else if (volumeRatio > 0.3) {
      signals.volume = 18
      reasoning.push(`📊 High trading volume`)
    } else if (volumeRatio > 0.15) {
      signals.volume = 14
      reasoning.push(`✓ Above average volume`)
    } else if (volumeRatio > 0.05) {
      signals.volume = 10
      reasoning.push(`Moderate volume`)
    } else {
      signals.volume = 5
      reasoning.push(`⚠️ Low trading volume`)
    }

    // 3. Momentum Score (0-25 points) - Cross-timeframe
    const priceChange1h = dexData?.priceChange?.h1 || coinDetails.market_data?.price_change_percentage_1h_in_currency?.usd || 0

    if (cgPriceChange7d > 30 && priceChange24h > 10) {
      signals.momentum = 25
      reasoning.push(`🌟 Explosive momentum: 7d +${cgPriceChange7d.toFixed(1)}%`)
    } else if (cgPriceChange7d > 20) {
      signals.momentum = 22
      reasoning.push(`🔥 Strong 7d momentum: +${cgPriceChange7d.toFixed(1)}%`)
    } else if (cgPriceChange7d > 10) {
      signals.momentum = 18
      reasoning.push(`📈 Good 7d trend: +${cgPriceChange7d.toFixed(1)}%`)
    } else if (cgPriceChange7d > 5) {
      signals.momentum = 14
      reasoning.push(`➕ Positive 7d trend`)
    } else if (cgPriceChange7d > 0 && priceChange24h > 0 && priceChange1h > 0) {
      signals.momentum = 12
      reasoning.push(`✓ Sustained uptrend across all timeframes`)
    } else if (cgPriceChange7d > 0) {
      signals.momentum = 8
      reasoning.push(`Slight positive momentum`)
    } else {
      signals.momentum = 3
      reasoning.push(`Weak or negative momentum`)
    }

    // 4. Trending & Social Score (0-25 points)
    const isTrending = trendingData?.some(
      (t: any) => t.item?.id === selectedCoinId
    )
    const rank = coinDetails.market_cap_rank || 999
    const liquidityScore = dexData?.liquidity?.usd || 0

    if (isTrending && rank <= 20) {
      signals.trending = 25
      reasoning.push(`🔥 Trending + Top 20 coin (#${rank})`)
    } else if (isTrending) {
      signals.trending = 22
      reasoning.push(`📊 Currently trending on CoinGecko`)
    } else if (rank <= 10) {
      signals.trending = 20
      reasoning.push(`👑 Top 10 coin (#${rank})`)
    } else if (rank <= 30) {
      signals.trending = 16
      reasoning.push(`⭐ Top 30 by market cap (#${rank})`)
    } else if (rank <= 100) {
      signals.trending = 12
      reasoning.push(`Top 100 coin (#${rank})`)
    } else if (liquidityScore > 1000000) {
      signals.trending = 15
      reasoning.push(`💧 High DEX liquidity: $${(liquidityScore / 1000000).toFixed(2)}M`)
    } else if (liquidityScore > 100000) {
      signals.trending = 10
      reasoning.push(`Decent liquidity on DEX`)
    } else {
      signals.trending = 5
      reasoning.push(`Lower market presence`)
    }

    // Bonus points for cross-source confirmation
    if (binanceData && dexData && Math.abs(priceChange24h - cgPriceChange24h) < 5) {
      reasoning.push(`✓ Multi-exchange price confirmation`)
    }

    // Calculate total score
    const totalScore = Object.values(signals).reduce((sum, val) => sum + val, 0)

    // Determine recommendation
    let recommendation: HotScore['recommendation']
    if (totalScore >= 80) {
      recommendation = 'HOT'
    } else if (totalScore >= 55) {
      recommendation = 'WARM'
    } else if (totalScore >= 35) {
      recommendation = 'COOL'
    } else {
      recommendation = 'COLD'
    }

    return {
      score: totalScore,
      signals,
      recommendation,
      reasoning,
    }
  }, [coinDetails, trendingData, binanceData, dexData, selectedCoinId])

  // Get color based on score
  const getScoreColor = (score: number) => {
    if (score >= 75) return 'from-red-500 to-orange-500'
    if (score >= 50) return 'from-orange-500 to-yellow-500'
    if (score >= 30) return 'from-yellow-500 to-blue-500'
    return 'from-blue-500 to-gray-500'
  }

  const getRecommendationColor = (rec: string) => {
    switch (rec) {
      case 'HOT':
        return 'text-red-400 bg-red-500/20 border-red-500'
      case 'WARM':
        return 'text-orange-400 bg-orange-500/20 border-orange-500'
      case 'COOL':
        return 'text-blue-400 bg-blue-500/20 border-blue-500'
      default:
        return 'text-gray-400 bg-gray-500/20 border-gray-500'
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
    <div className="glass rounded-lg p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white">Hot or Not</h3>
        <div className="text-2xl">{getEmoji(hotScore.recommendation)}</div>
      </div>

      {/* Coin Search & Analyze */}
      <div className="mb-4 space-y-3">
        <div>
          <input
            type="text"
            value={inputSymbol}
            onChange={(e) => setInputSymbol(e.target.value.toUpperCase())}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleAnalyze()
              }
            }}
            placeholder="Enter symbol (BTC, ETH, BONK...)"
            className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
          />
          {error && (
            <div className="text-red-400 text-xs mt-1">{error}</div>
          )}
        </div>

        <button
          onClick={handleAnalyze}
          disabled={analyzing}
          className="w-full px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold rounded-lg hover:from-blue-600 hover:to-purple-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {analyzing ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Analyzing...
            </span>
          ) : (
            'Analyze Coin'
          )}
        </button>

        {/* Selected Coin Display */}
        {coinDetails && !analyzing && (
          <div className="flex items-center space-x-2 p-2 bg-gray-800/50 rounded">
            {coinDetails.image?.small && (
              <img
                src={coinDetails.image.small}
                alt={selectedCoinSymbol}
                className="w-5 h-5 rounded-full"
              />
            )}
            <span className="text-white text-sm font-medium">{selectedCoinSymbol}</span>
            <span className="text-gray-400 text-xs">#{coinDetails.market_cap_rank || 'N/A'}</span>
          </div>
        )}
      </div>

      {/* Score Display */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-400">Heat Score</span>
          <span
            className={`text-2xl font-bold bg-gradient-to-r ${getScoreColor(
              hotScore.score
            )} bg-clip-text text-transparent`}
          >
            {hotScore.score}/100
          </span>
        </div>

        {/* Progress Bar */}
        <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
          <div
            className={`h-full bg-gradient-to-r ${getScoreColor(hotScore.score)} transition-all duration-1000`}
            style={{ width: `${hotScore.score}%` }}
          />
        </div>

        {/* Recommendation Badge */}
        <div className="mt-3 flex justify-center">
          <div
            className={`px-4 py-2 rounded-lg border-2 font-bold text-lg ${getRecommendationColor(
              hotScore.recommendation
            )}`}
          >
            {hotScore.recommendation}
          </div>
        </div>
      </div>

      {/* Signal Breakdown */}
      <div className="space-y-3 mb-4">
        <h4 className="text-xs font-medium text-gray-400 uppercase">Signal Breakdown</h4>

        {Object.entries(hotScore.signals).map(([key, value]) => (
          <div key={key}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-gray-300 capitalize">
                {key.replace(/([A-Z])/g, ' $1').trim()}
              </span>
              <span className="text-xs font-medium text-white">{value}/25</span>
            </div>
            <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-green-500 transition-all duration-500"
                style={{ width: `${(value / 25) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Reasoning */}
      <div className="pt-4 border-t border-gray-700/50">
        <h4 className="text-xs font-medium text-gray-400 uppercase mb-2">Analysis</h4>
        <div className="space-y-1.5">
          {hotScore.reasoning.map((reason, index) => (
            <div key={index} className="flex items-start space-x-2">
              <div className="text-blue-400 text-xs mt-0.5">•</div>
              <p className="text-xs text-gray-300">{reason}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 p-2 bg-gray-800/30 rounded text-xs text-gray-400 text-center">
        Multi-source analysis: CoinGecko + Binance + DexScreener
      </div>
    </div>
  )
}
