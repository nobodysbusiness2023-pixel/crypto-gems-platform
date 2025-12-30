import { Suspense } from 'react'
import Link from 'next/link'
import LiveTicker from '@/components/LiveTicker'
import GemsList from '@/components/GemsList'
import TrendingCoins from '@/components/TrendingCoins'
import Header from '@/components/Header'
import MarketStats from '@/components/MarketStats'
import FearGreedIndex from '@/components/FearGreedIndex'
import MarketHeatmap from '@/components/MarketHeatmap'
import ProfitCalculator from '@/components/ProfitCalculator'
import WhaleAlert from '@/components/WhaleAlert'
import BullBearIndicator from '@/components/BullBearIndicator'
import HotCoinIndicator from '@/components/HotCoinIndicator'
import AltCoinMeter from '@/components/AltCoinMeter'
import TawkToWidget from './tawk'
import GoLiveButton from '@/components/GoLiveButton'
import Footer from '@/components/Footer'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      {/* Header with Auth */}
      <Header />

      {/* Live Ticker */}
      <Suspense fallback={<div className="h-12 bg-gray-900 animate-pulse" />}>
        <LiveTicker />
      </Suspense>

      {/* Main Content */}
      <div className="max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section - Market Stats */}
        <div className="mb-8">
          <Suspense fallback={<div className="h-24 glass rounded-lg animate-pulse" />}>
            <MarketStats />
          </Suspense>
        </div>

        {/* GO LIVE Button - BIG DEAL! */}
        <div className="mb-8 flex justify-center">
          <GoLiveButton />
        </div>

        {/* Quick Actions Bar */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Link
            href="/charts"
            className="glass rounded-lg p-6 hover:bg-white/10 transition group cursor-pointer border border-gray-800 hover:border-blue-500"
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-bold text-white">Advanced Charts</h3>
              <span className="text-2xl group-hover:scale-110 transition">📊</span>
            </div>
            <p className="text-sm text-gray-400">Professional trading tools</p>
          </Link>

          <Link
            href="/cycles"
            className="glass rounded-lg p-6 hover:bg-white/10 transition group cursor-pointer border border-gray-800 hover:border-green-500"
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-bold text-white">Market Cycles</h3>
              <span className="text-2xl group-hover:scale-110 transition">🔄</span>
            </div>
            <p className="text-sm text-gray-400">Track market cycles</p>
          </Link>

          <Link
            href="/calculator"
            className="glass rounded-lg p-6 hover:bg-white/10 transition group cursor-pointer border border-gray-800 hover:border-purple-500"
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-bold text-white">Pattern Predictor</h3>
              <span className="text-2xl group-hover:scale-110 transition">💰</span>
            </div>
            <p className="text-sm text-gray-400">AI-powered pattern analysis</p>
          </Link>

          <Link
            href="/scanner"
            className="glass rounded-lg p-6 hover:bg-white/10 transition group cursor-pointer border border-gray-800 hover:border-yellow-500"
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-bold text-white">ATH/ATL Scanner</h3>
              <span className="text-2xl group-hover:scale-110 transition">🔍</span>
            </div>
            <p className="text-sm text-gray-400">All-time high/low scanner</p>
          </Link>
        </div>

        {/* War Academy CTA */}
        <Link href="/become-pro">
          <div className="glass rounded-2xl p-8 border-2 border-yellow-500/30 bg-gradient-to-br from-yellow-900/20 to-orange-900/20 hover:border-yellow-500/50 transition cursor-pointer mb-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="text-6xl">🎖️</div>
                <div>
                  <h2 className="text-2xl font-bold bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 bg-clip-text text-transparent mb-2">
                    TCC War Academy
                  </h2>
                  <p className="text-gray-400">
                    Master indicators, complete missions, collect War Badges! ⭐
                  </p>
                </div>
              </div>
              <div className="text-3xl">→</div>
            </div>
          </div>
        </Link>

        {/* Main Dashboard Grid - 3 Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column - Market Indicators & Tools (3 cols) */}
          <div className="lg:col-span-3 space-y-6">
            <div className="glass rounded-lg border border-gray-800 overflow-hidden">
              <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 border-b border-gray-800 px-4 py-3">
                <h2 className="text-sm font-bold text-white uppercase tracking-wide">Market Pulse</h2>
              </div>
              <div className="p-0">
                <Suspense fallback={<div className="h-96 animate-pulse bg-gray-900/50" />}>
                  <FearGreedIndex />
                </Suspense>
              </div>
            </div>

            <div className="glass rounded-lg border border-gray-800 overflow-hidden">
              <div className="bg-gradient-to-r from-green-600/20 to-emerald-600/20 border-b border-gray-800 px-4 py-3">
                <h2 className="text-sm font-bold text-white uppercase tracking-wide">Alt Season</h2>
              </div>
              <div className="p-0">
                <Suspense fallback={<div className="h-96 animate-pulse bg-gray-900/50" />}>
                  <AltCoinMeter />
                </Suspense>
              </div>
            </div>

            <Suspense fallback={<div className="h-64 glass rounded-lg animate-pulse" />}>
              <BullBearIndicator />
            </Suspense>
          </div>

          {/* Center Column - Market Data (6 cols - WIDER) */}
          <div className="lg:col-span-6 space-y-6">
            <Suspense fallback={<div className="h-96 glass rounded-lg animate-pulse" />}>
              <MarketHeatmap />
            </Suspense>

            <Suspense fallback={<div className="h-96 glass rounded-lg animate-pulse" />}>
              <TrendingCoins />
            </Suspense>

            <Suspense fallback={<div className="h-96 glass rounded-lg animate-pulse" />}>
              <GemsList />
            </Suspense>
          </div>

          {/* Right Column - Hot Coin (3 cols) */}
          <div className="lg:col-span-3 space-y-6">
            <Suspense fallback={<div className="h-64 glass rounded-lg animate-pulse" />}>
              <HotCoinIndicator />
            </Suspense>

            <Suspense fallback={<div className="h-64 glass rounded-lg animate-pulse" />}>
              <ProfitCalculator />
            </Suspense>

            {/* Pattern Predictor CTA */}
            <div className="glass rounded-lg p-6 border-2 border-blue-500/30 bg-gradient-to-br from-blue-900/20 to-purple-900/20">
              <div className="text-center">
                <div className="inline-block p-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full mb-3">
                  <span className="text-2xl">💎</span>
                </div>
                <h2 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent mb-2">
                  Ready to Find the Next 100x Gem?
                </h2>
                <p className="text-gray-400 mb-4 text-sm">
                  Use our AI-powered tools to analyze patterns, track whales, and discover hidden gems before everyone else.
                </p>
                <div className="flex flex-col gap-2">
                  <Link
                    href="/calculator"
                    className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold rounded-lg hover:from-blue-600 hover:to-purple-700 transition shadow-lg shadow-blue-500/50 text-sm"
                  >
                    Try Pattern Predictor
                  </Link>
                  <Link
                    href="/charts"
                    className="px-4 py-2 bg-gray-800 text-white font-medium rounded-lg hover:bg-gray-700 transition border border-gray-700 text-sm"
                  >
                    View Charts
                  </Link>
                </div>
              </div>
            </div>

            <Suspense fallback={<div className="h-96 glass rounded-lg animate-pulse" />}>
              <WhaleAlert />
            </Suspense>
          </div>
        </div>
      </div>

      {/* Tawk.to Chat Widget */}
      <TawkToWidget />
      <div id="tawk-chat-container"></div>

      {/* Footer */}
      <Footer />
    </main>
  )
}
