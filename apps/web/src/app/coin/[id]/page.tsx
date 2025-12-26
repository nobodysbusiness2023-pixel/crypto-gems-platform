'use client'

import { use, Suspense } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useCoinDetails } from '@/hooks/useMarketData'
import CoinChart from '@/components/CoinChart'

export default function CoinPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { data: coin, isLoading } = useCoinDetails(id)

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 p-8">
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

  if (!coin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 p-8 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Coin not found</h1>
          <Link href="/" className="text-blue-400 hover:underline">
            Back to Home
          </Link>
        </div>
      </div>
    )
  }

  const priceChange24h = coin.market_data?.price_change_percentage_24h || 0
  const isPositive = priceChange24h > 0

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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Coin Header */}
        <div className="flex items-center space-x-4 mb-8">
          {coin.image?.large && (
            <Image
              src={coin.image.large}
              alt={coin.name}
              width={64}
              height={64}
              className="rounded-full"
              unoptimized
            />
          )}
          <div>
            <h1 className="text-4xl font-bold text-white flex items-center space-x-3">
              <span>{coin.name}</span>
              <span className="text-gray-400 text-2xl uppercase">{coin.symbol}</span>
            </h1>
            <div className="flex items-center space-x-4 mt-2">
              <span className="text-gray-400">Rank #{coin.market_cap_rank || 'N/A'}</span>
              {coin.categories && coin.categories.length > 0 && (
                <>
                  <span className="text-gray-600">•</span>
                  <div className="flex space-x-2">
                    {coin.categories.slice(0, 3).map((cat: string, idx: number) => (
                      <span key={idx} className="px-2 py-1 bg-purple-500/10 text-purple-300 text-xs rounded">
                        {cat}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Price Stats */}
        <div className="glass rounded-lg p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div>
              <div className="text-sm text-gray-400 mb-1">Current Price</div>
              <div className="text-3xl font-bold text-white">
                ${coin.market_data?.current_price?.usd?.toLocaleString()}
              </div>
              <div className={`text-sm font-medium ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
                {isPositive ? '▲' : '▼'} {Math.abs(priceChange24h).toFixed(2)}% (24h)
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-400 mb-1">Market Cap</div>
              <div className="text-xl font-bold text-white">
                ${(coin.market_data?.market_cap?.usd / 1e9).toFixed(2)}B
              </div>
              <div className="text-xs text-gray-500">
                Change: {coin.market_data?.market_cap_change_percentage_24h?.toFixed(2)}%
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-400 mb-1">24h Volume</div>
              <div className="text-xl font-bold text-white">
                ${(coin.market_data?.total_volume?.usd / 1e9).toFixed(2)}B
              </div>
              <div className="text-xs text-gray-500">
                Vol/MCap: {((coin.market_data?.total_volume?.usd / coin.market_data?.market_cap?.usd) * 100).toFixed(1)}%
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-400 mb-1">Circulating Supply</div>
              <div className="text-xl font-bold text-white">
                {(coin.market_data?.circulating_supply / 1e6).toFixed(2)}M
              </div>
              <div className="text-xs text-gray-500">
                {coin.market_data?.max_supply
                  ? `Max: ${(coin.market_data.max_supply / 1e6).toFixed(2)}M`
                  : 'No max supply'}
              </div>
            </div>
          </div>
        </div>

        {/* Chart */}
        <Suspense fallback={<div className="h-96 glass rounded-lg animate-pulse mb-6"></div>}>
          <CoinChart coinId={id} symbol={coin.symbol} />
        </Suspense>

        {/* Additional Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <div className="glass rounded-lg p-6">
            <h3 className="text-lg font-bold text-white mb-4">Price Statistics</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-400">24h High</span>
                <span className="text-white font-mono">${coin.market_data?.high_24h?.usd?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">24h Low</span>
                <span className="text-white font-mono">${coin.market_data?.low_24h?.usd?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">All-Time High</span>
                <span className="text-white font-mono">${coin.market_data?.ath?.usd?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">ATH Change</span>
                <span className="text-red-400 font-mono">{coin.market_data?.ath_change_percentage?.usd?.toFixed(2)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">All-Time Low</span>
                <span className="text-white font-mono">${coin.market_data?.atl?.usd?.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div className="glass rounded-lg p-6">
            <h3 className="text-lg font-bold text-white mb-4">Market Info</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-400">Fully Diluted Valuation</span>
                <span className="text-white font-mono">
                  ${coin.market_data?.fully_diluted_valuation?.usd
                    ? (coin.market_data.fully_diluted_valuation.usd / 1e9).toFixed(2) + 'B'
                    : 'N/A'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Total Supply</span>
                <span className="text-white font-mono">
                  {coin.market_data?.total_supply
                    ? (coin.market_data.total_supply / 1e6).toFixed(2) + 'M'
                    : 'N/A'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Max Supply</span>
                <span className="text-white font-mono">
                  {coin.market_data?.max_supply
                    ? (coin.market_data.max_supply / 1e6).toFixed(2) + 'M'
                    : 'Unlimited'}
                </span>
              </div>
              {coin.links?.homepage && coin.links.homepage[0] && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Website</span>
                  <a
                    href={coin.links.homepage[0]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:underline"
                  >
                    Visit →
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Description */}
        {coin.description?.en && (
          <div className="glass rounded-lg p-6 mt-6">
            <h3 className="text-lg font-bold text-white mb-4">About {coin.name}</h3>
            <div
              className="text-gray-300 prose prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: coin.description.en.substring(0, 500) + '...' }}
            />
          </div>
        )}
      </div>
    </div>
  )
}
