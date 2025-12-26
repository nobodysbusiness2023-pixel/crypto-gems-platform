import axios from 'axios'

// CoinGecko API client (direct - backend proxy routes exist for caching)
export const coinGeckoAPI = axios.create({
  baseURL: '/api/coingecko',
  timeout: 15000, // Increased timeout
})

// CryptoCompare API client
export const cryptoCompareAPI = axios.create({
  baseURL: 'https://min-api.cryptocompare.com/data',
  timeout: 10000,
})

// DexScreener API client
export const dexScreenerAPI = axios.create({
  baseURL: 'https://api.dexscreener.com/latest',
  timeout: 10000,
})

// Types
export interface Coin {
  id: string
  symbol: string
  name: string
  image: string
  current_price: number
  price_change_percentage_24h: number
  market_cap: number
  market_cap_rank: number
  total_volume: number
  circulating_supply: number
  high_24h: number
  low_24h: number
}

export interface TrendingCoin {
  item: {
    id: string
    coin_id: number
    name: string
    symbol: string
    market_cap_rank: number
    thumb: string
    small: string
    large: string
    slug: string
    price_btc: number
    score: number
  }
}

export interface NewsArticle {
  id: string
  title: string
  url: string
  published_on: number
  source: string
  body: string
  tags: string[]
  categories: string[]
  imageurl?: string
}

export interface DexPair {
  chainId: string
  dexId: string
  url: string
  pairAddress: string
  baseToken: {
    address: string
    name: string
    symbol: string
  }
  quoteToken: {
    address: string
    name: string
    symbol: string
  }
  priceNative: string
  priceUsd: string
  volume: {
    h24: number
    h6: number
    h1: number
  }
  priceChange: {
    h24: number
    h6: number
    h1: number
  }
  liquidity: {
    usd: number
    base: number
    quote: number
  }
  fdv: number
  pairCreatedAt: number
}

// API Functions
export async function getTopCoins(limit = 100): Promise<Coin[]> {
  const { data } = await coinGeckoAPI.get('/coins/markets', {
    params: {
      vs_currency: 'usd',
      order: 'market_cap_desc',
      per_page: limit,
      page: 1,
      sparkline: false,
      price_change_percentage: '24h',
    },
  })
  return data
}

export async function getTrendingCoins(): Promise<TrendingCoin[]> {
  const { data } = await coinGeckoAPI.get('/search/trending')
  return data.coins || []
}

export async function getCoinDetails(id: string) {
  const { data } = await coinGeckoAPI.get(`/coins/${id}`, {
    params: {
      localization: false,
      tickers: true,
      market_data: true,
      community_data: true,
      developer_data: true,
    },
  })
  return data
}

export async function getCryptoNews(limit = 20): Promise<NewsArticle[]> {
  try {
    const { data } = await cryptoCompareAPI.get('/v2/news/', {
      params: {
        lang: 'EN',
        sortOrder: 'latest',
      },
    })
    // Validate that data.Data exists and is an array
    if (data && data.Data && Array.isArray(data.Data)) {
      return data.Data.slice(0, limit)
    }
    console.warn('News API returned unexpected format:', data)
    return []
  } catch (error) {
    console.error('Error fetching news:', error)
    return []
  }
}

export async function searchDexPairs(query: string): Promise<DexPair[]> {
  try {
    const { data } = await dexScreenerAPI.get(`/dex/search`, {
      params: { q: query },
    })
    return data.pairs || []
  } catch (error) {
    console.error('Error searching DEX pairs:', error)
    return []
  }
}

export async function getDexPairsByChain(chain: string): Promise<DexPair[]> {
  try {
    const { data } = await dexScreenerAPI.get(`/dex/pairs/${chain}`)
    return data.pairs || []
  } catch (error) {
    console.error('Error fetching DEX pairs:', error)
    return []
  }
}

// Gem Scoring Algorithm
export interface GemScore {
  coin: Coin | DexPair
  score: number
  breakdown: {
    volumeScore: number
    liquidityScore: number
    priceChangeScore: number
    ageScore: number
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH'
  }
  reasons: string[]
}

export function calculateGemScore(pair: DexPair): GemScore {
  const scores = {
    volumeScore: 0,
    liquidityScore: 0,
    priceChangeScore: 0,
    ageScore: 0,
  }
  const reasons: string[] = []

  // Safe access with default values
  const volume24h = pair.volume?.h24 || 0
  const liquidityUsd = pair.liquidity?.usd || 0
  const priceChange24h = pair.priceChange?.h24 || 0

  // Volume Score (0-30)
  if (volume24h > 100000) {
    scores.volumeScore = 30
    reasons.push('High 24h volume ($' + (volume24h / 1000).toFixed(0) + 'K)')
  } else if (volume24h > 50000) {
    scores.volumeScore = 20
    reasons.push('Strong 24h volume')
  } else if (volume24h > 10000) {
    scores.volumeScore = 10
    reasons.push('Moderate volume')
  }

  // Liquidity Score (0-30)
  if (liquidityUsd > 500000) {
    scores.liquidityScore = 30
    reasons.push('Deep liquidity ($' + (liquidityUsd / 1000).toFixed(0) + 'K)')
  } else if (liquidityUsd > 100000) {
    scores.liquidityScore = 20
    reasons.push('Good liquidity')
  } else if (liquidityUsd > 50000) {
    scores.liquidityScore = 10
  }

  // Price Change Score (0-25)
  if (priceChange24h > 50) {
    scores.priceChangeScore = 25
    reasons.push('Massive 24h pump (+' + priceChange24h.toFixed(1) + '%)')
  } else if (priceChange24h > 20) {
    scores.priceChangeScore = 20
    reasons.push('Strong momentum (+' + priceChange24h.toFixed(1) + '%)')
  } else if (priceChange24h > 10) {
    scores.priceChangeScore = 15
    reasons.push('Positive momentum')
  }

  // Age Score (0-15) - newer pairs get points (potential early gems)
  const ageInHours = (Date.now() - (pair.pairCreatedAt || Date.now())) / (1000 * 60 * 60)
  if (ageInHours < 24) {
    scores.ageScore = 15
    reasons.push('New listing (< 24h)')
  } else if (ageInHours < 72) {
    scores.ageScore = 10
    reasons.push('Recent listing (< 3 days)')
  } else if (ageInHours < 168) {
    scores.ageScore = 5
  }

  const totalScore = Object.values(scores).reduce((a, b) => a + b, 0)

  // Risk Assessment
  let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' = 'MEDIUM'
  if (liquidityUsd < 50000) {
    riskLevel = 'HIGH'
    reasons.push('⚠️ Low liquidity - rug risk')
  } else if (liquidityUsd > 200000 && volume24h > 50000) {
    riskLevel = 'LOW'
  }

  return {
    coin: pair,
    score: totalScore,
    breakdown: { ...scores, riskLevel },
    reasons,
  }
}
