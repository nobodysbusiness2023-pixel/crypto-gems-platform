'use client'

import { useState } from 'react'
import Link from 'next/link'
import axios from 'axios'

// Format price based on value - handles both large and very small crypto prices
function formatPrice(price: number): string {
  if (price >= 1) {
    return `$${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }
  if (price >= 0.01) {
    return `$${price.toFixed(4)}`
  }
  if (price >= 0.00001) {
    return `$${price.toFixed(6)}`
  }
  return `$${price.toFixed(8)}`
}

interface AnalysisResult {
  signal: 'BUY' | 'SELL' | 'NEUTRAL'
  confluence: number
  patterns: string[]
  strength: 'WEAK' | 'MODERATE' | 'STRONG' | 'VERY STRONG'
  reasoning: string[]
}

interface TechnicalIndicators {
  rsi: number
  macd: { macd: number; signal: number; histogram: number }
  sma20: number
  sma50: number
  ema12: number
  ema26: number
  bollingerBands: { upper: number; middle: number; lower: number }
  currentPrice: number
}

interface TechnicalAnalysis {
  signal: 'STRONG_BUY' | 'BUY' | 'NEUTRAL' | 'SELL' | 'STRONG_SELL'
  confidence: number
  prediction: 'UPTREND' | 'DOWNTREND' | 'SIDEWAYS'
  indicators: TechnicalIndicators
  patterns: string[]
  reasoning: string[]
  priceTargets: { bullish: number; bearish: number }
}

export default function CalculatorPage() {
  const [coinSymbol, setCoinSymbol] = useState('')
  const [volume24h, setVolume24h] = useState('')
  const [liquidity, setLiquidity] = useState('')
  const [priceChange1h, setPriceChange1h] = useState('')
  const [priceChange24h, setPriceChange24h] = useState('')
  const [priceChange7d, setPriceChange7d] = useState('')
  const [socialMentions, setSocialMentions] = useState('')

  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [fetchingData, setFetchingData] = useState(false)
  const [fetchError, setFetchError] = useState('')

  // Technical Analysis state
  const [technicalAnalysis, setTechnicalAnalysis] = useState<TechnicalAnalysis | null>(null)
  const [loadingTechnical, setLoadingTechnical] = useState(false)
  const [technicalError, setTechnicalError] = useState('')
  const [analysisMode, setAnalysisMode] = useState<'manual' | 'technical'>('technical')

  const fetchCoinData = async () => {
    if (!coinSymbol.trim()) {
      setFetchError('Please enter a coin symbol')
      return
    }

    setFetchingData(true)
    setFetchError('')

    try {
      const symbol = coinSymbol.trim().toUpperCase()

      // Fetch from aggregated market price endpoint
      const binanceResponse = await axios.get(`/api/market/price?source=binance&symbol=${symbol}USDT`)
      const responseData = binanceResponse.data
      const binanceData = responseData.binance || []

      const ticker = binanceData.find((t: any) => t.symbol === `${symbol}USDT`)

      if (!ticker) {
        throw new Error('Coin not found on Binance')
      }

      // Auto-populate form fields
      setVolume24h(ticker.quoteVolume || ticker.volume || '0')
      setPriceChange24h(ticker.priceChangePercent || '0')

      // For 1h change, use a rough estimate based on recent price movement
      // Binance doesn't provide 1h change directly, so we'll use a fraction of 24h
      const estimated1h = (parseFloat(ticker.priceChangePercent || '0') / 24).toFixed(2)
      setPriceChange1h(estimated1h)

      // Try to fetch 7d data from CoinGecko
      try {
        const coinGeckoId = symbol.toLowerCase() === 'btc' ? 'bitcoin' :
                           symbol.toLowerCase() === 'eth' ? 'ethereum' :
                           symbol.toLowerCase() === 'bnb' ? 'binancecoin' :
                           symbol.toLowerCase() === 'sol' ? 'solana' :
                           symbol.toLowerCase() === 'ada' ? 'cardano' :
                           symbol.toLowerCase() === 'xrp' ? 'ripple' :
                           symbol.toLowerCase() === 'doge' ? 'dogecoin' :
                           symbol.toLowerCase() === 'avax' ? 'avalanche-2' :
                           symbol.toLowerCase() === 'link' ? 'chainlink' :
                           symbol.toLowerCase() === 'dot' ? 'polkadot' :
                           symbol.toLowerCase()

        // Fetch from aggregated sentiment endpoint (includes CoinGecko data)
        const sentimentResponse = await axios.get('/api/market/sentiment')
        const sentimentData = sentimentResponse.data
        const cgData = sentimentData.global?.data || {}

        setPriceChange7d(cgData.market_data?.price_change_percentage_7d?.toFixed(2) || '0')

        // Estimate liquidity from market cap (roughly 10% of market cap)
        const estimatedLiquidity = (cgData.market_data?.market_cap?.usd || 0) * 0.1
        setLiquidity(estimatedLiquidity.toString())

        // Use CoinGecko community data for social mentions estimate
        const twitterFollowers = cgData.community_data?.twitter_followers || 0
        const estimatedMentions = Math.floor(twitterFollowers / 100)
        setSocialMentions(estimatedMentions.toString())

      } catch (cgError) {
        console.log('CoinGecko data not available, using estimates')
        // Use fallback estimates
        setPriceChange7d((parseFloat(ticker.priceChangePercent || '0') * 7).toFixed(2))
        setLiquidity((parseFloat(ticker.quoteVolume || '0') * 0.5).toString())
        setSocialMentions('100') // Default estimate
      }

      setFetchError('')
    } catch (error: any) {
      console.error('Error fetching coin data:', error)
      setFetchError(error.message || 'Failed to fetch coin data. Please enter data manually.')
    } finally {
      setFetchingData(false)
    }
  }

  const calculatePattern = () => {
    setLoading(true)

    // Simulate analysis
    setTimeout(() => {
      const vol = parseFloat(volume24h) || 0
      const liq = parseFloat(liquidity) || 0
      const pc1h = parseFloat(priceChange1h) || 0
      const pc24h = parseFloat(priceChange24h) || 0
      const pc7d = parseFloat(priceChange7d) || 0
      const social = parseInt(socialMentions) || 0

      let score = 0
      const patterns: string[] = []
      const reasoning: string[] = []

      // Volume Analysis
      if (vol > 1000000) {
        score += 20
        patterns.push('High Volume Breakout')
        reasoning.push(`Strong 24h volume ($${(vol / 1000000).toFixed(2)}M) indicates high market interest`)
      } else if (vol > 500000) {
        score += 10
        patterns.push('Moderate Volume')
        reasoning.push('Decent volume, but not exceptional')
      }

      // Liquidity Analysis
      if (liq > 500000) {
        score += 15
        reasoning.push(`Deep liquidity ($${(liq / 1000).toFixed(0)}K) reduces slippage risk`)
      } else if (liq < 50000) {
        score -= 20
        reasoning.push('⚠️ Low liquidity - HIGH RUG RISK')
      }

      // Price Momentum
      if (pc1h > 5 && pc24h > 10 && pc7d > 20) {
        score += 30
        patterns.push('Strong Uptrend Across All Timeframes')
        reasoning.push('Consistent upward momentum across 1h, 24h, and 7d timeframes')
      } else if (pc1h > 0 && pc24h > 0 && pc7d > 0) {
        score += 15
        patterns.push('Positive Trend')
        reasoning.push('All timeframes showing positive price action')
      } else if (pc1h < 0 && pc24h < 0) {
        score -= 15
        patterns.push('Downtrend')
        reasoning.push('Recent price action is negative')
      }

      // Volatility Squeeze Detection
      if (Math.abs(pc1h) > 10 && Math.abs(pc24h) < 5) {
        patterns.push('Volatility Expansion')
        score += 10
        reasoning.push('Recent volatility spike could signal breakout')
      }

      // Social Sentiment
      if (social > 1000) {
        score += 15
        patterns.push('High Social Buzz')
        reasoning.push('Strong social media presence and mentions')
      }

      // Pattern Detection
      if (pc24h > 20 && vol > vol * 1.5) {
        patterns.push('Pump Pattern Detected')
        reasoning.push('Price surge with volume confirms buying pressure')
      }

      // Determine Signal
      let signal: 'BUY' | 'SELL' | 'NEUTRAL' = 'NEUTRAL'
      if (score > 50) signal = 'BUY'
      else if (score < 20) signal = 'SELL'

      // Determine Strength
      let strength: 'WEAK' | 'MODERATE' | 'STRONG' | 'VERY STRONG' = 'WEAK'
      if (score > 70) strength = 'VERY STRONG'
      else if (score > 50) strength = 'STRONG'
      else if (score > 30) strength = 'MODERATE'

      setResult({
        signal,
        confluence: Math.min(100, Math.max(0, score)),
        patterns,
        strength,
        reasoning,
      })
      setLoading(false)
    }, 1500)
  }

  const analyzeTechnical = async () => {
    if (!coinSymbol.trim()) {
      setTechnicalError('Please enter a coin symbol')
      return
    }

    setLoadingTechnical(true)
    setTechnicalError('')
    setTechnicalAnalysis(null)

    try {
      const symbol = coinSymbol.trim().toUpperCase()
      console.log(`[Technical Analysis] Analyzing ${symbol}...`)

      const response = await axios.get(`/api/pattern/analyze?symbol=${symbol}`)

      if (response.data) {
        setTechnicalAnalysis(response.data)
        console.log(`✅ [Technical Analysis] ${symbol}: ${response.data.signal} (${response.data.confidence}% confidence)`)
      }
    } catch (error: any) {
      console.error('[Technical Analysis] Error:', error)
      setTechnicalError(error.response?.data?.details || error.message || 'Failed to fetch technical analysis')
    } finally {
      setLoadingTechnical(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      {/* Header */}
      <header className="glass border-b border-gray-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link href="/" className="text-blue-400 hover:text-blue-300 text-sm">
            ← Back to Dashboard
          </Link>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent mb-2">
            💎 AI-Powered Pattern Predictor
          </h1>
          <p className="text-gray-400">Advanced technical analysis using CryptoCompare historical data</p>
          <p className="text-xs text-gray-500 mt-1">Real-time RSI, MACD, Moving Averages, Bollinger Bands & More</p>
        </div>

        {/* Mode Toggle */}
        <div className="flex justify-center gap-4 mb-6">
          <button
            onClick={() => setAnalysisMode('technical')}
            className={`px-6 py-3 rounded-lg font-medium transition ${
              analysisMode === 'technical'
                ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg shadow-blue-500/50'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            🤖 Technical Analysis (AI)
          </button>
          <button
            onClick={() => setAnalysisMode('manual')}
            className={`px-6 py-3 rounded-lg font-medium transition ${
              analysisMode === 'manual'
                ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg shadow-blue-500/50'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            📝 Manual Input
          </button>
        </div>

        {/* Technical Analysis Input (AI Mode) */}
        {analysisMode === 'technical' && (
          <div className="glass rounded-lg p-6 mb-6">
            <h2 className="text-xl font-bold text-white mb-4">🤖 AI Technical Analysis</h2>
            <p className="text-sm text-gray-400 mb-4">
              Enter a coin symbol to analyze with advanced technical indicators (RSI, MACD, Moving Averages, Bollinger Bands)
            </p>

            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={coinSymbol}
                onChange={(e) => setCoinSymbol(e.target.value.toUpperCase())}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    analyzeTechnical()
                  }
                }}
                placeholder="BTC, ETH, SOL, ADA, etc."
                className="flex-1 px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white text-lg focus:outline-none focus:border-blue-500"
              />
              <button
                onClick={analyzeTechnical}
                disabled={loadingTechnical || !coinSymbol.trim()}
                className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold rounded-lg hover:from-blue-600 hover:to-purple-700 transition disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shadow-lg shadow-blue-500/50"
              >
                {loadingTechnical ? 'Analyzing...' : 'Analyze Now'}
              </button>
            </div>

            {technicalError && (
              <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                <p className="text-red-400 text-sm">❌ {technicalError}</p>
              </div>
            )}

            {loadingTechnical && (
              <div className="flex items-center justify-center py-12">
                <div className="inline-block w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="ml-4 text-blue-400">Analyzing 200 days of historical data...</p>
              </div>
            )}
          </div>
        )}

        {/* Manual Input Form */}
        {analysisMode === 'manual' && (
          <div className="glass rounded-lg p-6 mb-6">
            <h2 className="text-xl font-bold text-white mb-4">Data Input</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm text-gray-400 mb-2">Coin Symbol</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={coinSymbol}
                    onChange={(e) => setCoinSymbol(e.target.value.toUpperCase())}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        fetchCoinData()
                      }
                    }}
                    placeholder="BTC, ETH, SOL, etc."
                    className="flex-1 px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
                  />
                  <button
                    onClick={fetchCoinData}
                    disabled={fetchingData || !coinSymbol.trim()}
                    className="px-6 py-2 bg-blue-500 text-white font-medium rounded-lg hover:bg-blue-600 transition disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    {fetchingData ? 'Fetching...' : 'Fetch Data'}
                  </button>
                </div>
                {fetchError && (
                  <p className="mt-2 text-xs text-red-400">{fetchError}</p>
                )}
                {fetchingData && (
                  <p className="mt-2 text-xs text-blue-400">Loading current market data...</p>
                )}
              </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">24h Volume (USD)</label>
              <input
                type="number"
                value={volume24h}
                onChange={(e) => setVolume24h(e.target.value)}
                placeholder="1000000"
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
              />
              <p className="mt-1 text-xs text-gray-500">Total trading volume in last 24h. Higher volume = more market interest and potential breakout strength.</p>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Liquidity (USD)</label>
              <input
                type="number"
                value={liquidity}
                onChange={(e) => setLiquidity(e.target.value)}
                placeholder="500000"
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
              />
              <p className="mt-1 text-xs text-gray-500">Available liquidity for trading. Low liquidity (&lt;$50K) = HIGH RUG RISK. Deep liquidity (&gt;$500K) = safer trades.</p>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Price Change 1h (%)</label>
              <input
                type="number"
                value={priceChange1h}
                onChange={(e) => setPriceChange1h(e.target.value)}
                placeholder="5.5"
                step="0.1"
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
              />
              <p className="mt-1 text-xs text-gray-500">Recent price movement. Rapid 1h changes (&gt;5%) can signal breakout beginning or pump activity.</p>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Price Change 24h (%)</label>
              <input
                type="number"
                value={priceChange24h}
                onChange={(e) => setPriceChange24h(e.target.value)}
                placeholder="12.3"
                step="0.1"
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
              />
              <p className="mt-1 text-xs text-gray-500">Daily price performance. Strong gains (&gt;10%) indicate momentum. Consistent with 1h/7d = stronger trend.</p>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Price Change 7d (%)</label>
              <input
                type="number"
                value={priceChange7d}
                onChange={(e) => setPriceChange7d(e.target.value)}
                placeholder="25.0"
                step="0.1"
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
              />
              <p className="mt-1 text-xs text-gray-500">Weekly trend direction. Positive 7d with recent acceleration = confirmed uptrend. Watch for reversals.</p>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Social Mentions (24h)</label>
              <input
                type="number"
                value={socialMentions}
                onChange={(e) => setSocialMentions(e.target.value)}
                placeholder="500"
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
              />
              <p className="mt-1 text-xs text-gray-500">Social media buzz and mentions. High activity (&gt;1000) = FOMO incoming. Can indicate breakout or pump.</p>
            </div>
          </div>

            <button
              onClick={calculatePattern}
              disabled={loading}
              className="w-full mt-6 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold rounded-lg hover:from-blue-600 hover:to-purple-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Analyzing...' : 'Calculate Pattern & Confluence'}
            </button>
          </div>
        )}

        {/* Technical Analysis Results */}
        {technicalAnalysis && analysisMode === 'technical' && (
          <div className="glass rounded-lg p-6 mb-6 animate-fade-in">
            <h2 className="text-2xl font-bold text-white mb-6">📊 Technical Analysis Results for {coinSymbol}</h2>

            {/* Main Signal */}
            <div className={`mb-6 p-6 rounded-lg border-2 text-center ${
              technicalAnalysis.signal === 'STRONG_BUY' ? 'bg-green-500/20 border-green-500' :
              technicalAnalysis.signal === 'BUY' ? 'bg-green-500/10 border-green-500/50' :
              technicalAnalysis.signal === 'STRONG_SELL' ? 'bg-red-500/20 border-red-500' :
              technicalAnalysis.signal === 'SELL' ? 'bg-red-500/10 border-red-500/50' :
              'bg-gray-500/20 border-gray-500'
            }`}>
              <div className="text-sm text-gray-400 mb-2">TRADING SIGNAL</div>
              <div className={`text-5xl font-bold mb-3 ${
                technicalAnalysis.signal === 'STRONG_BUY' ? 'text-green-400' :
                technicalAnalysis.signal === 'BUY' ? 'text-green-300' :
                technicalAnalysis.signal === 'STRONG_SELL' ? 'text-red-400' :
                technicalAnalysis.signal === 'SELL' ? 'text-red-300' :
                'text-gray-400'
              }`}>
                {technicalAnalysis.signal === 'STRONG_BUY' ? '🚀 STRONG BUY' :
                 technicalAnalysis.signal === 'BUY' ? '📈 BUY' :
                 technicalAnalysis.signal === 'STRONG_SELL' ? '💀 STRONG SELL' :
                 technicalAnalysis.signal === 'SELL' ? '📉 SELL' :
                 '⚖️ NEUTRAL'}
              </div>
              <div className="text-lg text-gray-300 mb-2">
                Prediction: <span className={`font-bold ${
                  technicalAnalysis.prediction === 'UPTREND' ? 'text-green-400' :
                  technicalAnalysis.prediction === 'DOWNTREND' ? 'text-red-400' :
                  'text-gray-400'
                }`}>
                  {technicalAnalysis.prediction}
                </span>
              </div>
              <div className="text-sm text-gray-400">
                Confidence: {technicalAnalysis.confidence}%
              </div>
            </div>

            {/* Key Metrics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/30">
                <div className="text-xs text-gray-400 mb-1">Confidence</div>
                <div className="text-2xl font-bold text-blue-400">{technicalAnalysis.confidence}%</div>
              </div>
              <div className={`p-4 rounded-lg ${
                technicalAnalysis.indicators.rsi < 30 ? 'bg-green-500/10 border border-green-500/30' :
                technicalAnalysis.indicators.rsi > 70 ? 'bg-red-500/10 border border-red-500/30' :
                'bg-gray-500/10 border border-gray-500/30'
              }`}>
                <div className="text-xs text-gray-400 mb-1">RSI</div>
                <div className={`text-2xl font-bold ${
                  technicalAnalysis.indicators.rsi < 30 ? 'text-green-400' :
                  technicalAnalysis.indicators.rsi > 70 ? 'text-red-400' :
                  'text-gray-300'
                }`}>
                  {technicalAnalysis.indicators.rsi.toFixed(1)}
                </div>
              </div>
              <div className={`p-4 rounded-lg ${
                technicalAnalysis.indicators.macd.histogram > 0 ? 'bg-green-500/10 border border-green-500/30' :
                'bg-red-500/10 border border-red-500/30'
              }`}>
                <div className="text-xs text-gray-400 mb-1">MACD</div>
                <div className={`text-2xl font-bold ${
                  technicalAnalysis.indicators.macd.histogram > 0 ? 'text-green-400' : 'text-red-400'
                }`}>
                  {technicalAnalysis.indicators.macd.histogram > 0 ? '↗' : '↘'}
                </div>
              </div>
              <div className="p-4 rounded-lg bg-purple-500/10 border border-purple-500/30">
                <div className="text-xs text-gray-400 mb-1">Current Price</div>
                <div className="text-lg font-bold text-purple-400">
                  ${technicalAnalysis.indicators.currentPrice.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })}
                </div>
              </div>
            </div>

            {/* Technical Indicators Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {/* RSI & MACD */}
              <div className="glass rounded-lg p-5 border border-gray-700">
                <h3 className="text-lg font-bold text-white mb-4">📉 Momentum Indicators</h3>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm text-gray-400">RSI (14)</span>
                      <span className={`text-sm font-bold ${
                        technicalAnalysis.indicators.rsi < 30 ? 'text-green-400' :
                        technicalAnalysis.indicators.rsi > 70 ? 'text-red-400' :
                        'text-gray-300'
                      }`}>
                        {technicalAnalysis.indicators.rsi.toFixed(2)}
                      </span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          technicalAnalysis.indicators.rsi < 30 ? 'bg-green-500' :
                          technicalAnalysis.indicators.rsi > 70 ? 'bg-red-500' :
                          'bg-blue-500'
                        }`}
                        style={{ width: `${technicalAnalysis.indicators.rsi}%` }}
                      />
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {technicalAnalysis.indicators.rsi < 30 ? 'Oversold - Potential Buy' :
                       technicalAnalysis.indicators.rsi > 70 ? 'Overbought - Potential Sell' :
                       'Neutral Zone'}
                    </div>
                  </div>

                  <div>
                    <div className="text-sm text-gray-400 mb-2">MACD</div>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div>
                        <div className="text-gray-500">Line</div>
                        <div className="text-white font-medium">{technicalAnalysis.indicators.macd.macd.toFixed(2)}</div>
                      </div>
                      <div>
                        <div className="text-gray-500">Signal</div>
                        <div className="text-white font-medium">{technicalAnalysis.indicators.macd.signal.toFixed(2)}</div>
                      </div>
                      <div>
                        <div className="text-gray-500">Histogram</div>
                        <div className={`font-medium ${
                          technicalAnalysis.indicators.macd.histogram > 0 ? 'text-green-400' : 'text-red-400'
                        }`}>
                          {technicalAnalysis.indicators.macd.histogram.toFixed(2)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Moving Averages */}
              <div className="glass rounded-lg p-5 border border-gray-700">
                <h3 className="text-lg font-bold text-white mb-4">📊 Moving Averages</h3>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-400">SMA 20</span>
                    <span className="text-sm font-medium text-white">
                      {formatPrice(technicalAnalysis.indicators.sma20)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-400">SMA 50</span>
                    <span className="text-sm font-medium text-white">
                      {formatPrice(technicalAnalysis.indicators.sma50)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-400">EMA 12</span>
                    <span className="text-sm font-medium text-white">
                      {formatPrice(technicalAnalysis.indicators.ema12)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-400">EMA 26</span>
                    <span className="text-sm font-medium text-white">
                      {formatPrice(technicalAnalysis.indicators.ema26)}
                    </span>
                  </div>
                  <div className="mt-3 pt-3 border-t border-gray-700">
                    <div className="text-xs text-gray-500 mb-1">Current vs SMA20</div>
                    <div className={`text-sm font-bold ${
                      technicalAnalysis.indicators.currentPrice > technicalAnalysis.indicators.sma20 ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {technicalAnalysis.indicators.currentPrice > technicalAnalysis.indicators.sma20 ? '↗ Above' : '↘ Below'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Bollinger Bands */}
              <div className="glass rounded-lg p-5 border border-gray-700">
                <h3 className="text-lg font-bold text-white mb-4">📈 Bollinger Bands</h3>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-400">Upper Band</span>
                    <span className="text-sm font-medium text-red-400">
                      {formatPrice(technicalAnalysis.indicators.bollingerBands.upper)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-400">Middle (SMA)</span>
                    <span className="text-sm font-medium text-gray-300">
                      {formatPrice(technicalAnalysis.indicators.bollingerBands.middle)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-400">Lower Band</span>
                    <span className="text-sm font-medium text-green-400">
                      {formatPrice(technicalAnalysis.indicators.bollingerBands.lower)}
                    </span>
                  </div>
                  <div className="mt-3 pt-3 border-t border-gray-700">
                    <div className="text-xs text-gray-500 mb-1">Current Position</div>
                    <div className={`text-sm font-bold ${
                      technicalAnalysis.indicators.currentPrice > technicalAnalysis.indicators.bollingerBands.upper ? 'text-red-400' :
                      technicalAnalysis.indicators.currentPrice < technicalAnalysis.indicators.bollingerBands.lower ? 'text-green-400' :
                      'text-gray-300'
                    }`}>
                      {technicalAnalysis.indicators.currentPrice > technicalAnalysis.indicators.bollingerBands.upper ? 'Above Upper (Overbought)' :
                       technicalAnalysis.indicators.currentPrice < technicalAnalysis.indicators.bollingerBands.lower ? 'Below Lower (Oversold)' :
                       'Within Bands (Normal)'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Price Targets */}
              <div className="glass rounded-lg p-5 border border-gray-700">
                <h3 className="text-lg font-bold text-white mb-4">🎯 Price Targets</h3>
                <div className="space-y-4">
                  <div className="p-3 bg-green-500/10 rounded-lg border border-green-500/30">
                    <div className="text-xs text-gray-400 mb-1">Bullish Target</div>
                    <div className="text-2xl font-bold text-green-400">
                      ${formatPrice(technicalAnalysis.priceTargets.bullish)}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      +{((technicalAnalysis.priceTargets.bullish - technicalAnalysis.indicators.currentPrice) / technicalAnalysis.indicators.currentPrice * 100).toFixed(1)}%
                    </div>
                  </div>
                  <div className="p-3 bg-red-500/10 rounded-lg border border-red-500/30">
                    <div className="text-xs text-gray-400 mb-1">Bearish Target</div>
                    <div className="text-2xl font-bold text-red-400">
                      ${formatPrice(technicalAnalysis.priceTargets.bearish)}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {((technicalAnalysis.priceTargets.bearish - technicalAnalysis.indicators.currentPrice) / technicalAnalysis.indicators.currentPrice * 100).toFixed(1)}%
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Patterns Detected */}
            {technicalAnalysis.patterns.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-white mb-3">🔍 Patterns Detected</h3>
                <div className="flex flex-wrap gap-2">
                  {technicalAnalysis.patterns.map((pattern, idx) => (
                    <span
                      key={idx}
                      className="px-4 py-2 bg-blue-500/10 text-blue-300 rounded-lg border border-blue-500/30 text-sm font-medium"
                    >
                      {pattern}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Analysis Reasoning */}
            <div className="mb-6">
              <h3 className="text-lg font-bold text-white mb-3">💡 Analysis Breakdown</h3>
              <div className="space-y-2">
                {technicalAnalysis.reasoning.map((reason, idx) => (
                  <div key={idx} className="flex items-start space-x-2 p-3 bg-gray-800/50 rounded-lg">
                    <span className="text-blue-400 mt-0.5">•</span>
                    <span className="text-gray-300 text-sm">{reason}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Trading Recommendation */}
            <div className={`p-5 rounded-lg border-2 ${
              technicalAnalysis.signal === 'STRONG_BUY' || technicalAnalysis.signal === 'BUY' ? 'bg-green-500/10 border-green-500/30' :
              technicalAnalysis.signal === 'STRONG_SELL' || technicalAnalysis.signal === 'SELL' ? 'bg-red-500/10 border-red-500/30' :
              'bg-gray-500/10 border-gray-500/30'
            }`}>
              <h3 className="text-lg font-bold text-white mb-3">📋 Trading Recommendation</h3>
              <div className="space-y-2 text-sm">
                {(technicalAnalysis.signal === 'STRONG_BUY' || technicalAnalysis.signal === 'BUY') && (
                  <>
                    <p className="text-green-400 font-medium">✅ BULLISH SIGNALS DETECTED</p>
                    <ul className="list-disc list-inside text-gray-300 space-y-1 ml-2">
                      <li>Consider entering long position at current levels</li>
                      <li>Target: ${formatPrice(technicalAnalysis.priceTargets.bullish)} (+{((technicalAnalysis.priceTargets.bullish - technicalAnalysis.indicators.currentPrice) / technicalAnalysis.indicators.currentPrice * 100).toFixed(1)}%)</li>
                      <li>Stop-loss: ${formatPrice(technicalAnalysis.priceTargets.bearish)} ({((technicalAnalysis.priceTargets.bearish - technicalAnalysis.indicators.currentPrice) / technicalAnalysis.indicators.currentPrice * 100).toFixed(1)}%)</li>
                      <li>Risk/Reward Ratio: {(Math.abs((technicalAnalysis.priceTargets.bullish - technicalAnalysis.indicators.currentPrice) / (technicalAnalysis.indicators.currentPrice - technicalAnalysis.priceTargets.bearish))).toFixed(2)}:1</li>
                    </ul>
                  </>
                )}
                {(technicalAnalysis.signal === 'STRONG_SELL' || technicalAnalysis.signal === 'SELL') && (
                  <>
                    <p className="text-red-400 font-medium">❌ BEARISH SIGNALS DETECTED</p>
                    <ul className="list-disc list-inside text-gray-300 space-y-1 ml-2">
                      <li>Avoid long positions - bearish momentum detected</li>
                      <li>If holding, consider taking profits or setting tight stop-loss</li>
                      <li>Potential downside target: ${formatPrice(technicalAnalysis.priceTargets.bearish)}</li>
                      <li>Wait for trend reversal before considering entry</li>
                    </ul>
                  </>
                )}
                {technicalAnalysis.signal === 'NEUTRAL' && (
                  <>
                    <p className="text-gray-400 font-medium">⚖️ NEUTRAL - WAIT FOR CONFIRMATION</p>
                    <ul className="list-disc list-inside text-gray-300 space-y-1 ml-2">
                      <li>Mixed signals - no clear trend direction</li>
                      <li>Wait for clearer confirmation before entering</li>
                      <li>Set alerts at key levels: ${formatPrice(technicalAnalysis.priceTargets.bullish)} (up) / ${formatPrice(technicalAnalysis.priceTargets.bearish)} (down)</li>
                      <li>Monitor for volume and momentum changes</li>
                    </ul>
                  </>
                )}
              </div>
            </div>

            {/* Disclaimer */}
            <div className="mt-6 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
              <p className="text-xs text-yellow-300">
                ⚠️ <strong>Disclaimer:</strong> This analysis is based on technical indicators and historical data.
                It should not be considered financial advice. Always do your own research (DYOR) and never invest more than you can afford to lose.
                Past performance does not guarantee future results.
              </p>
            </div>
          </div>
        )}

        {/* Manual Analysis Results */}
        {result && analysisMode === 'manual' && (
          <div className="glass rounded-lg p-6 animate-fade-in">
            <h2 className="text-xl font-bold text-white mb-6">Analysis Results for {coinSymbol}</h2>

            {/* Breakout Indicator - Main Focus */}
            <div className={`mb-6 p-6 rounded-lg border-2 text-center ${
              result.confluence >= 60 && result.signal === 'BUY' ? 'bg-green-500/20 border-green-500' :
              result.confluence >= 40 && result.signal === 'BUY' ? 'bg-yellow-500/20 border-yellow-500' :
              result.signal === 'SELL' ? 'bg-red-500/20 border-red-500' :
              'bg-gray-500/20 border-gray-500'
            }`}>
              <div className="text-sm text-gray-400 mb-2">BREAKOUT ANALYSIS</div>
              <div className={`text-4xl font-bold mb-2 ${
                result.confluence >= 60 && result.signal === 'BUY' ? 'text-green-400' :
                result.confluence >= 40 && result.signal === 'BUY' ? 'text-yellow-400' :
                result.signal === 'SELL' ? 'text-red-400' :
                'text-gray-400'
              }`}>
                {result.confluence >= 60 && result.signal === 'BUY' ? '🚀 BREAKOUT LIKELY' :
                 result.confluence >= 40 && result.signal === 'BUY' ? '⚠️ POTENTIAL BREAKOUT' :
                 result.signal === 'SELL' ? '❌ NO BREAKOUT - AVOID' :
                 '🤔 UNCERTAIN - WAIT'}
              </div>
              <div className="text-sm text-gray-300">
                {result.confluence >= 60 && result.signal === 'BUY' ? 'Strong confluence signals detected. Consider entering position.' :
                 result.confluence >= 40 && result.signal === 'BUY' ? 'Some positive signals but confirmation needed. Watch closely.' :
                 result.signal === 'SELL' ? 'Negative indicators. Stay away or consider shorting if experienced.' :
                 'Mixed signals. Wait for clearer confirmation before trading.'}
              </div>
            </div>

            {/* Signal & Confluence */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className={`p-4 rounded-lg ${
                result.signal === 'BUY' ? 'bg-green-500/20 border border-green-500/50' :
                result.signal === 'SELL' ? 'bg-red-500/20 border border-red-500/50' :
                'bg-gray-500/20 border border-gray-500/50'
              }`}>
                <div className="text-sm text-gray-400 mb-1">Signal</div>
                <div className={`text-3xl font-bold ${
                  result.signal === 'BUY' ? 'text-green-400' :
                  result.signal === 'SELL' ? 'text-red-400' :
                  'text-gray-400'
                }`}>
                  {result.signal}
                </div>
              </div>

              <div className="p-4 rounded-lg bg-blue-500/20 border border-blue-500/50">
                <div className="text-sm text-gray-400 mb-1">Confluence Score</div>
                <div className="text-3xl font-bold text-blue-400">{result.confluence}/100</div>
              </div>

              <div className="p-4 rounded-lg bg-purple-500/20 border border-purple-500/50">
                <div className="text-sm text-gray-400 mb-1">Signal Strength</div>
                <div className="text-2xl font-bold text-purple-400">{result.strength}</div>
              </div>
            </div>

            {/* Patterns Detected */}
            {result.patterns.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-white mb-3">Patterns Detected</h3>
                <div className="flex flex-wrap gap-2">
                  {result.patterns.map((pattern, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-2 bg-blue-500/10 text-blue-300 rounded-lg border border-blue-500/30"
                    >
                      {pattern}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Reasoning */}
            <div>
              <h3 className="text-lg font-bold text-white mb-3">Analysis Breakdown</h3>
              <div className="space-y-2">
                {result.reasoning.map((reason, idx) => (
                  <div key={idx} className="flex items-start space-x-2">
                    <span className="text-blue-400 mt-1">•</span>
                    <span className="text-gray-300">{reason}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Trading Action Plan */}
            <div className="mt-6 p-5 bg-blue-500/10 border border-blue-500/30 rounded-lg">
              <h3 className="text-lg font-bold text-white mb-3">📋 Trading Action Plan</h3>
              <div className="space-y-2 text-sm">
                {result.confluence >= 60 && result.signal === 'BUY' && (
                  <>
                    <p className="text-green-400 font-medium">✅ ENTRY STRATEGY:</p>
                    <ul className="list-disc list-inside text-gray-300 space-y-1 ml-2">
                      <li>Consider entering position at current levels</li>
                      <li>Set stop-loss at -10% to -15% below entry</li>
                      <li>Take partial profits at +20%, +50%, +100% levels</li>
                      <li>Watch for volume confirmation on breakout candles</li>
                    </ul>
                  </>
                )}
                {result.confluence >= 40 && result.confluence < 60 && result.signal === 'BUY' && (
                  <>
                    <p className="text-yellow-400 font-medium">⚠️ WAIT FOR CONFIRMATION:</p>
                    <ul className="list-disc list-inside text-gray-300 space-y-1 ml-2">
                      <li>Wait for volume spike (+30% above average)</li>
                      <li>Look for price breaking resistance levels</li>
                      <li>Monitor social sentiment for sudden increases</li>
                      <li>Consider small test position (10-20% of planned size)</li>
                    </ul>
                  </>
                )}
                {result.signal === 'SELL' && (
                  <>
                    <p className="text-red-400 font-medium">❌ AVOID TRADE:</p>
                    <ul className="list-disc list-inside text-gray-300 space-y-1 ml-2">
                      <li>Downtrend detected - stay away from longs</li>
                      <li>If holding, consider taking profits or setting tight stops</li>
                      <li>Wait for trend reversal before considering entry</li>
                      <li>Low liquidity may indicate rug pull risk</li>
                    </ul>
                  </>
                )}
                {result.signal === 'NEUTRAL' && (
                  <>
                    <p className="text-gray-400 font-medium">🤔 NEUTRAL - PATIENCE REQUIRED:</p>
                    <ul className="list-disc list-inside text-gray-300 space-y-1 ml-2">
                      <li>Set price alerts at key resistance/support levels</li>
                      <li>Wait for clearer signals before entering</li>
                      <li>Monitor for volume or social sentiment changes</li>
                      <li>Keep on watchlist but don't force a trade</li>
                    </ul>
                  </>
                )}
              </div>
            </div>

            {/* Disclaimer */}
            <div className="mt-6 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
              <p className="text-xs text-yellow-300">
                ⚠️ <strong>Disclaimer:</strong> This tool provides analysis based on input data and should not be considered financial advice.
                Always do your own research (DYOR) and never invest more than you can afford to lose.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
