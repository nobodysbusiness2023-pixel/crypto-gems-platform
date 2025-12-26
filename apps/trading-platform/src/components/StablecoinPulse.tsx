'use client'

import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

interface StablecoinData {
  id: string
  symbol: string
  name: string
  market_cap: number
  total_volume: number
  price_change_percentage_24h: number
}

interface BTCData {
  price_change_percentage_24h: number
}

export default function StablecoinPulse() {
  // Fetch stablecoin volume data from Binance (lightweight, real-time)
  const { data: binanceData } = useQuery({
    queryKey: ['stablecoins-binance-volume'],
    queryFn: async () => {
      const response = await fetch('/api/binance/ticker/24hr')
      if (!response.ok) throw new Error('Failed to fetch Binance data')
      const allTickers = await response.json()

      // Get stablecoin pair data
      const stablecoinPairs = [
        'BTCUSDT', 'ETHUSDT', 'USDCUSDT', 'DAIUSDT', 'FDUSDUSDT', 'TUSDUSDT'
      ]

      const relevantData = allTickers.filter((ticker: any) =>
        stablecoinPairs.includes(ticker.symbol)
      )

      return relevantData.map((ticker: any) => ({
        symbol: ticker.symbol,
        volume: parseFloat(ticker.quoteVolume),
        priceChangePercent: parseFloat(ticker.priceChangePercent),
        lastPrice: parseFloat(ticker.lastPrice),
      }))
    },
    refetchInterval: 30000, // 30 seconds for real-time volume tracking
    staleTime: 20000,
  })

  // Fetch market cap data from CoinGecko (less frequent, not time-sensitive)
  const { data: marketCapData } = useQuery({
    queryKey: ['stablecoins-market-cap'],
    queryFn: async () => {
      const stablecoinIds = ['tether', 'usd-coin', 'dai', 'first-digital-usd', 'true-usd', 'paxos-standard']

      try {
        const response = await fetch(
          `/api/coingecko/coins/markets?vs_currency=usd&ids=${stablecoinIds.join(',')}&order=market_cap_desc&sparkline=false`
        )

        if (response.status === 429) {
          console.warn('CoinGecko rate limited - using cached data')
          return null
        }

        if (!response.ok) {
          console.error('Failed to fetch market cap data')
          return null
        }

        return await response.json()
      } catch (err) {
        console.error('Error fetching market cap:', err)
        return null
      }
    },
    refetchInterval: 600000, // 10 minutes - market cap changes slowly
    staleTime: 300000, // 5 minute stale time
    retry: 2,
  })

  const metrics = useMemo(() => {
    if (!binanceData || binanceData.length === 0) return null

    // Calculate total stablecoin volume from Binance data
    const stablecoinVolumes = binanceData.filter((ticker: any) =>
      ['USDCUSDT', 'DAIUSDT', 'FDUSDUSDT', 'TUSDUSDT'].includes(ticker.symbol)
    )
    const totalVolume = binanceData.reduce((sum: number, ticker: any) => sum + ticker.volume, 0)

    // Get BTC price change from Binance
    const btcTicker = binanceData.find((t: any) => t.symbol === 'BTCUSDT')
    const btcChange = btcTicker ? btcTicker.priceChangePercent : 0

    // Calculate market cap from CoinGecko (if available)
    let totalMarketCap = 0
    let stablecoinDominance = 5.5 // Default estimate

    if (marketCapData && Array.isArray(marketCapData)) {
      totalMarketCap = marketCapData.reduce((sum: number, coin: any) => sum + (coin.market_cap || 0), 0)
      const estimatedTotalCryptoMcap = 2.5e12 // ~$2.5T estimate
      stablecoinDominance = (totalMarketCap / estimatedTotalCryptoMcap) * 100
    }

    // Calculate volume spike (comparing current to avg baseline)
    const avgVolumePerPair = totalVolume / binanceData.length
    const btcVolume = binanceData.find((t: any) => t.symbol === 'BTCUSDT')?.volume || 0
    const volumeSpike = btcVolume > avgVolumePerPair * 2 ? 'High' : 'Normal'

    // Risk score calculation
    let riskScore = 50 // Base neutral score

    if (volumeSpike === 'High' && btcChange < -2) {
      riskScore += 30 // High volume spike with BTC dump
    } else if (volumeSpike === 'High' && btcChange < 0) {
      riskScore += 20 // High volume with mild BTC decline
    }

    if (stablecoinDominance > 7) {
      riskScore += 10 // Elevated dominance
    }

    if (btcChange < -5) {
      riskScore += 15 // Severe BTC dump
    }

    riskScore = Math.min(riskScore, 100) // Cap at 100

    let riskLevel: 'Low' | 'Medium' | 'High' | 'Extreme' = 'Low'
    if (riskScore >= 80) riskLevel = 'Extreme'
    else if (riskScore >= 65) riskLevel = 'High'
    else if (riskScore >= 45) riskLevel = 'Medium'

    // Format top stablecoins for display
    const topStablecoins = stablecoinVolumes.map((ticker: any) => ({
      id: ticker.symbol.toLowerCase(),
      symbol: ticker.symbol.replace('USDT', ''),
      name: ticker.symbol.replace('USDT', ''),
      total_volume: ticker.volume,
      market_cap: 0,
      price_change_percentage_24h: ticker.priceChangePercent,
    })).slice(0, 4)

    return {
      totalVolume,
      totalMarketCap,
      stablecoinDominance,
      volumeSpike,
      riskScore,
      riskLevel,
      btcChange,
      topStablecoins,
    }
  }, [binanceData, marketCapData])

  const formatNumber = (num: number) => {
    if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`
    if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`
    return `$${num.toFixed(0)}`
  }

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'Extreme': return { text: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500' }
      case 'High': return { text: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500' }
      case 'Medium': return { text: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500' }
      case 'Low': return { text: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500' }
      default: return { text: 'text-gray-400', bg: 'bg-gray-500/10', border: 'border-gray-500' }
    }
  }

  if (!metrics) {
    return (
      <div className="glass rounded-lg p-6 mb-6 animate-pulse">
        <div className="h-24 bg-gray-800/30 rounded"></div>
      </div>
    )
  }

  const riskColors = getRiskColor(metrics.riskLevel)

  return (
    <div className="glass rounded-lg p-6 mb-6 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total Volume */}
        <div className="bg-gray-800/30 rounded-lg p-4">
          <div className="text-xs text-gray-400 mb-1">Total 24h Volume</div>
          <div className="text-2xl font-bold text-white mb-1">
            {formatNumber(metrics.totalVolume)}
          </div>
          <div className={`text-xs font-medium ${metrics.volumeSpike === 'High' ? 'text-orange-400' : 'text-gray-500'}`}>
            {metrics.volumeSpike === 'High' ? '⚠️ High Activity' : '✓ Normal'}
          </div>
        </div>

        {/* Stablecoin Dominance */}
        <div className="bg-gray-800/30 rounded-lg p-4">
          <div className="text-xs text-gray-400 mb-1">Stable Dominance</div>
          <div className="text-2xl font-bold text-blue-400 mb-1">
            {metrics.stablecoinDominance.toFixed(2)}%
          </div>
          <div className="text-xs text-gray-500">Of crypto market</div>
        </div>

        {/* BTC Performance */}
        <div className="bg-gray-800/30 rounded-lg p-4">
          <div className="text-xs text-gray-400 mb-1">BTC 24h Change</div>
          <div className={`text-2xl font-bold mb-1 ${metrics.btcChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {metrics.btcChange >= 0 ? '+' : ''}{metrics.btcChange.toFixed(2)}%
          </div>
          <div className="text-xs text-gray-500">Correlation check</div>
        </div>

        {/* Risk Score */}
        <div className={`${riskColors.bg} rounded-lg p-4 border ${riskColors.border}`}>
          <div className="text-xs text-gray-400 mb-1">Risk Score</div>
          <div className={`text-2xl font-bold mb-1 ${riskColors.text}`}>
            {metrics.riskScore}/100
          </div>
          <div className={`text-xs font-medium ${riskColors.text}`}>
            {metrics.riskLevel} Risk
          </div>
        </div>

        {/* Market State */}
        <div className="bg-gray-800/30 rounded-lg p-4">
          <div className="text-xs text-gray-400 mb-1">Market State</div>
          <div className="text-lg font-bold text-white mb-1">
            {metrics.volumeSpike === 'High' && metrics.btcChange < -2 ? '🚨 Alert' :
             metrics.volumeSpike === 'High' ? '⚠️ Caution' :
             metrics.btcChange < -3 ? '📉 Declining' : '✓ Stable'}
          </div>
          <div className="text-xs text-gray-500">
            {metrics.volumeSpike === 'High' && metrics.btcChange < -2 ? 'High vol + dump' :
             metrics.volumeSpike === 'High' ? 'Volume spike' :
             metrics.btcChange < -3 ? 'Price weakness' : 'Normal conditions'}
          </div>
        </div>
      </div>

      {/* Top Stablecoins Bar */}
      <div className="mt-4 pt-4 border-t border-gray-700/50">
        <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
          <span>Top Stablecoins by Volume</span>
          <span>24h Volume</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {metrics.topStablecoins.map((coin: any) => (
            <div key={coin.id} className="flex items-center justify-between bg-gray-800/20 rounded px-3 py-2">
              <div className="flex items-center space-x-2">
                <span className="font-bold text-white uppercase">{coin.symbol}</span>
                <span className="text-xs text-gray-500">{coin.name}</span>
              </div>
              <span className="text-sm text-gray-300 font-mono">
                {formatNumber(coin.total_volume)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Warning Banner */}
      {metrics.riskLevel === 'High' || metrics.riskLevel === 'Extreme' ? (
        <div className={`mt-4 p-3 rounded-lg ${riskColors.bg} border ${riskColors.border}`}>
          <div className="flex items-center space-x-2">
            <span className="text-xl">⚠️</span>
            <div>
              <div className={`font-semibold ${riskColors.text}`}>
                {metrics.riskLevel === 'Extreme' ? 'Extreme Risk Detected' : 'Elevated Risk Warning'}
              </div>
              <div className="text-sm text-gray-400">
                {metrics.volumeSpike === 'High' && metrics.btcChange < -2
                  ? 'High stablecoin volume combined with sharp BTC decline suggests panic selling. Consider reducing exposure.'
                  : 'Stablecoin activity patterns indicate increased market uncertainty. Monitor closely.'}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
