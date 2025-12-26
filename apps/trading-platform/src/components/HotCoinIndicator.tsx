'use client'

import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useChartStore } from '@/stores/chartStore'
import { mapCoinGeckoToCoinbase } from '@/lib/coinbase'
import { fetchCoinbaseTicker } from '@/lib/coinbase'
import { useCoinDetails, useTrendingCoins } from '@/hooks/useMarketData'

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
  const { selectedPair } = useChartStore()

  // Extract coin ID from pair (e.g., 'BTC-USD' -> 'bitcoin')
  const coinId = useMemo(() => {
    const base = selectedPair.split('-')[0].toLowerCase()
    const mapping: Record<string, string> = {
      'btc': 'bitcoin',
      'eth': 'ethereum',
      'sol': 'solana',
      'doge': 'dogecoin',
      'ada': 'cardano',
      'xrp': 'ripple',
      'dot': 'polkadot',
      'matic': 'polygon',
      'link': 'chainlink',
      'avax': 'avalanche-2',
      'atom': 'cosmos',
      'ltc': 'litecoin',
      'bch': 'bitcoin-cash',
      'algo': 'algorand',
    }
    return mapping[base] || 'bitcoin'
  }, [selectedPair])

  // Fetch coin details from CoinGecko
  const { data: coinDetails } = useCoinDetails(coinId)

  // Fetch trending coins
  const { data: trendingData } = useTrendingCoins()

  // Fetch real-time ticker from Coinbase
  const { data: ticker } = useQuery({
    queryKey: ['coinbase-ticker', selectedPair],
    queryFn: () => fetchCoinbaseTicker(selectedPair),
    refetchInterval: 60000, // 1 minute
  })

  // Calculate Hot Score
  const hotScore: HotScore = useMemo(() => {
    if (!coinDetails) {
      return {
        score: 0,
        signals: { priceAction: 0, volume: 0, momentum: 0, trending: 0 },
        recommendation: 'COLD',
        reasoning: ['Loading data...'],
      }
    }

    const signals = {
      priceAction: 0,
      volume: 0,
      momentum: 0,
      trending: 0,
    }

    const reasoning: string[] = []

    // 1. Price Action Score (0-25 points)
    const priceChange24h = coinDetails.market_data?.price_change_percentage_24h || 0
    const priceChange7d = coinDetails.market_data?.price_change_percentage_7d || 0

    if (priceChange24h > 10) {
      signals.priceAction = 25
      reasoning.push(`Strong 24h pump: +${priceChange24h.toFixed(1)}%`)
    } else if (priceChange24h > 5) {
      signals.priceAction = 20
      reasoning.push(`Good 24h gain: +${priceChange24h.toFixed(1)}%`)
    } else if (priceChange24h > 2) {
      signals.priceAction = 15
      reasoning.push(`Positive 24h: +${priceChange24h.toFixed(1)}%`)
    } else if (priceChange24h < -10) {
      signals.priceAction = 0
      reasoning.push(`Heavy 24h drop: ${priceChange24h.toFixed(1)}%`)
    } else {
      signals.priceAction = 10
    }

    // 2. Volume Score (0-25 points)
    const volume24h = coinDetails.market_data?.total_volume?.usd || 0
    const marketCap = coinDetails.market_data?.market_cap?.usd || 1
    const volumeRatio = volume24h / marketCap

    if (volumeRatio > 0.5) {
      signals.volume = 25
      reasoning.push('Extremely high volume vs market cap')
    } else if (volumeRatio > 0.2) {
      signals.volume = 20
      reasoning.push('High trading volume')
    } else if (volumeRatio > 0.1) {
      signals.volume = 15
      reasoning.push('Above average volume')
    } else {
      signals.volume = 10
    }

    // 3. Momentum Score (0-25 points)
    if (priceChange7d > 20) {
      signals.momentum = 25
      reasoning.push(`Strong 7d momentum: +${priceChange7d.toFixed(1)}%`)
    } else if (priceChange7d > 10) {
      signals.momentum = 20
      reasoning.push(`Good 7d trend: +${priceChange7d.toFixed(1)}%`)
    } else if (priceChange7d > 0) {
      signals.momentum = 15
      reasoning.push(`Positive 7d trend`)
    } else {
      signals.momentum = 5
    }

    // 4. Trending Score (0-25 points)
    const isTrending = trendingData?.some(
      (t: any) => t.item?.id === coinId
    )

    if (isTrending) {
      signals.trending = 25
      reasoning.push('Currently trending on CoinGecko')
    } else if (coinDetails.market_cap_rank && coinDetails.market_cap_rank <= 10) {
      signals.trending = 20
      reasoning.push(`Top ${coinDetails.market_cap_rank} by market cap`)
    } else if (coinDetails.market_cap_rank && coinDetails.market_cap_rank <= 50) {
      signals.trending = 15
      reasoning.push('Top 50 coin')
    } else {
      signals.trending = 10
    }

    // Calculate total score
    const totalScore = Object.values(signals).reduce((sum, val) => sum + val, 0)

    // Determine recommendation
    let recommendation: HotScore['recommendation']
    if (totalScore >= 75) {
      recommendation = 'HOT'
    } else if (totalScore >= 50) {
      recommendation = 'WARM'
    } else if (totalScore >= 30) {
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
  }, [coinDetails, trendingData, coinId])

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
        Updates every 60 seconds
      </div>
    </div>
  )
}
