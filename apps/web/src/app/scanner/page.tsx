'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import Header from '@/components/Header'
import ATHATLChart from '@/components/ATHATLChart'

interface CoinData {
  id: string
  symbol: string
  name: string
  current_price: number
  ath: number
  ath_date: string
  ath_change_percentage: number
  atl: number
  atl_date: string
  atl_change_percentage: number
  market_cap: number
  total_volume: number
  price_change_percentage_24h: number
  price_change_percentage_7d: number
  price_change_percentage_30d: number
  image: string
}

export default function ATHATLScannerPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCoin, setSelectedCoin] = useState<string | null>(null)

  // Fetch coin data when a coin is selected
  const { data: coinData, isLoading } = useQuery({
    queryKey: ['ath-atl-scanner', selectedCoin],
    queryFn: async () => {
      if (!selectedCoin) return null
      const response = await fetch(`/api/market/ath-atl?id=${selectedCoin}`)
      if (!response.ok) throw new Error('Failed to fetch coin data')
      return response.json() as Promise<CoinData>
    },
    enabled: !!selectedCoin,
    staleTime: 60000,
    refetchInterval: 60000,
  })

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchTerm.trim()) {
      setSelectedCoin(searchTerm.toLowerCase().trim())
    }
  }

  const calculateLikelihood = (coinData: CoinData) => {
    if (!coinData) return { percentage: 0, rating: 'Unknown', timeframe: 'N/A' }

    const distanceFromATH = Math.abs(coinData.ath_change_percentage)
    const recentPerformance = coinData.price_change_percentage_30d || 0

    // Simple likelihood calculation based on distance from ATH and recent performance
    let percentage = 0
    let timeframe = ''

    if (distanceFromATH < 10) {
      percentage = 85 + recentPerformance
      timeframe = '1-3 months'
    } else if (distanceFromATH < 25) {
      percentage = 70 + (recentPerformance / 2)
      timeframe = '3-6 months'
    } else if (distanceFromATH < 50) {
      percentage = 50 + (recentPerformance / 3)
      timeframe = '6-12 months'
    } else if (distanceFromATH < 75) {
      percentage = 30 + (recentPerformance / 4)
      timeframe = '1-2 years'
    } else {
      percentage = 15 + (recentPerformance / 5)
      timeframe = '2+ years'
    }

    percentage = Math.max(0, Math.min(100, percentage))

    const rating = percentage > 70 ? 'High' : percentage > 40 ? 'Medium' : 'Low'

    return { percentage: Math.round(percentage), rating, timeframe }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatCurrency = (value: number) => {
    if (value >= 1) return `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    if (value >= 0.01) return `$${value.toFixed(4)}`
    return `$${value.toFixed(8)}`
  }

  const likelihood = coinData ? calculateLikelihood(coinData) : null

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <Header />
      <div className="container mx-auto px-4 py-6">
        {/* Page Header */}
        <div className="mb-6">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent mb-2">
            ATH/ATL Scanner
          </h1>
          <p className="text-gray-400">
            Analyze any coin's All-Time High and Low with likelihood predictions
          </p>
        </div>

        {/* Search Bar */}
        <div className="glass rounded-lg p-6 mb-6">
          <form onSubmit={handleSearch} className="flex gap-4">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Enter coin name or symbol (e.g., bitcoin, btc, ethereum, eth)"
              className="flex-1 px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition"
            />
            <button
              type="submit"
              disabled={!searchTerm.trim()}
              className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-lg hover:from-cyan-600 hover:to-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              🔍 Search
            </button>
          </form>
          <p className="text-xs text-gray-500 mt-2">
            💡 Tip: Use CoinGecko coin IDs for best results (e.g., "bitcoin", "ethereum", "cardano")
          </p>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="glass rounded-lg p-12 text-center">
            <div className="inline-block w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-gray-400">Loading coin data...</p>
          </div>
        )}

        {/* Results */}
        {coinData && !isLoading && (
          <div className="space-y-6">
            {/* Coin Header */}
            <div className="glass rounded-lg p-6">
              <div className="flex items-center space-x-4">
                {coinData.image && (
                  <img src={coinData.image} alt={coinData.name} className="w-16 h-16 rounded-full" />
                )}
                <div className="flex-1">
                  <h2 className="text-3xl font-bold text-white">{coinData.name}</h2>
                  <p className="text-gray-400 uppercase text-sm">{coinData.symbol}</p>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-white">{formatCurrency(coinData.current_price)}</p>
                  <p className={`text-sm ${coinData.price_change_percentage_24h >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {coinData.price_change_percentage_24h >= 0 ? '+' : ''}{coinData.price_change_percentage_24h.toFixed(2)}% (24h)
                  </p>
                </div>
              </div>
            </div>

            {/* ATH/ATL Chart */}
            <ATHATLChart
              coinId={coinData.id}
              currentPrice={coinData.current_price}
              ath={coinData.ath}
              athDate={coinData.ath_date}
              atl={coinData.atl}
              atlDate={coinData.atl_date}
            />

            {/* ATH/ATL Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* All-Time High */}
              <div className="glass rounded-lg p-6 border-2 border-green-500/30">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-white">🚀 All-Time High (ATH)</h3>
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="text-gray-400 text-sm mb-1">ATH Price</p>
                    <p className="text-3xl font-bold text-green-400">{formatCurrency(coinData.ath)}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Date Reached</p>
                    <p className="text-white">{formatDate(coinData.ath_date)}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Distance from ATH</p>
                    <p className="text-xl font-semibold text-red-400">
                      {coinData.ath_change_percentage.toFixed(2)}%
                    </p>
                  </div>
                  <div className="pt-4 border-t border-gray-700">
                    <p className="text-gray-400 text-sm mb-1">Potential Gain to ATH</p>
                    <p className="text-2xl font-bold text-green-400">
                      +{Math.abs(coinData.ath_change_percentage / (100 + coinData.ath_change_percentage) * 100).toFixed(2)}%
                    </p>
                  </div>
                </div>
              </div>

              {/* All-Time Low */}
              <div className="glass rounded-lg p-6 border-2 border-red-500/30">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-white">📉 All-Time Low (ATL)</h3>
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="text-gray-400 text-sm mb-1">ATL Price</p>
                    <p className="text-3xl font-bold text-red-400">{formatCurrency(coinData.atl)}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Date Reached</p>
                    <p className="text-white">{formatDate(coinData.atl_date)}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Distance from ATL</p>
                    <p className="text-xl font-semibold text-green-400">
                      +{coinData.atl_change_percentage.toFixed(2)}%
                    </p>
                  </div>
                  <div className="pt-4 border-t border-gray-700">
                    <p className="text-gray-400 text-sm mb-1">Growth from ATL</p>
                    <p className="text-2xl font-bold text-green-400">
                      {(coinData.current_price / coinData.atl).toFixed(2)}x
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Likelihood Analysis */}
            {likelihood && (
              <div className="glass rounded-lg p-6 border-2 border-blue-500/30">
                <h3 className="text-2xl font-bold text-white mb-6">📊 Likelihood to Return to ATH</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <p className="text-gray-400 text-sm mb-2">Likelihood Score</p>
                    <div className="relative w-32 h-32 mx-auto">
                      <svg className="transform -rotate-90 w-32 h-32">
                        <circle cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-gray-700" />
                        <circle
                          cx="64"
                          cy="64"
                          r="56"
                          stroke="currentColor"
                          strokeWidth="12"
                          fill="transparent"
                          strokeDasharray={`${2 * Math.PI * 56}`}
                          strokeDashoffset={`${2 * Math.PI * 56 * (1 - likelihood.percentage / 100)}`}
                          className={likelihood.percentage > 70 ? 'text-green-500' : likelihood.percentage > 40 ? 'text-yellow-500' : 'text-red-500'}
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-3xl font-bold text-white">{likelihood.percentage}%</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-gray-400 text-sm mb-2">Rating</p>
                    <p className={`text-4xl font-bold ${likelihood.rating === 'High' ? 'text-green-400' : likelihood.rating === 'Medium' ? 'text-yellow-400' : 'text-red-400'}`}>
                      {likelihood.rating}
                    </p>
                    <p className="text-gray-500 text-sm mt-2">Confidence Level</p>
                  </div>
                  <div className="text-center">
                    <p className="text-gray-400 text-sm mb-2">Estimated Timeframe</p>
                    <p className="text-3xl font-bold text-blue-400">{likelihood.timeframe}</p>
                    <p className="text-gray-500 text-sm mt-2">If market conditions remain favorable</p>
                  </div>
                </div>
                <div className="mt-6 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                  <p className="text-xs text-yellow-200">
                    ⚠️ <strong>Disclaimer:</strong> This is an algorithmic estimation based on historical data and recent performance.
                    It is NOT financial advice. Cryptocurrency markets are highly volatile and unpredictable.
                    Always do your own research (DYOR) before making investment decisions.
                  </p>
                </div>
              </div>
            )}

            {/* Performance Stats */}
            <div className="glass rounded-lg p-6">
              <h3 className="text-xl font-bold text-white mb-4">📈 Performance Summary</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-gray-400 text-sm mb-1">24h Change</p>
                  <p className={`text-xl font-bold ${coinData.price_change_percentage_24h >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {coinData.price_change_percentage_24h >= 0 ? '+' : ''}{coinData.price_change_percentage_24h.toFixed(2)}%
                  </p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-1">7d Change</p>
                  <p className={`text-xl font-bold ${coinData.price_change_percentage_7d >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {coinData.price_change_percentage_7d >= 0 ? '+' : ''}{coinData.price_change_percentage_7d?.toFixed(2) || 'N/A'}%
                  </p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-1">30d Change</p>
                  <p className={`text-xl font-bold ${coinData.price_change_percentage_30d >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {coinData.price_change_percentage_30d >= 0 ? '+' : ''}{coinData.price_change_percentage_30d?.toFixed(2) || 'N/A'}%
                  </p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-1">Market Cap</p>
                  <p className="text-xl font-bold text-white">
                    ${(coinData.market_cap / 1e9).toFixed(2)}B
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!selectedCoin && !isLoading && (
          <div className="glass rounded-lg p-12 text-center">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-2xl font-bold text-white mb-2">Search for a Coin</h3>
            <p className="text-gray-400 mb-6">
              Enter a coin name or symbol above to view its All-Time High and Low analysis
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto">
              {['bitcoin', 'ethereum', 'cardano', 'solana'].map((coin) => (
                <button
                  key={coin}
                  onClick={() => {
                    setSearchTerm(coin)
                    setSelectedCoin(coin)
                  }}
                  className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition capitalize"
                >
                  {coin}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
