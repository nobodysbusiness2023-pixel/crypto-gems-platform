'use client'

import { Suspense } from 'react'
import RegimeTimeline from '@/components/RegimeTimeline'
import CycleStats from '@/components/CycleStats'
import DrawdownChart from '@/components/DrawdownChart'
import BitcoinCycleChart from '@/components/BitcoinCycleChart'
import GlobalM2Chart from '@/components/GlobalM2Chart'
import Header from '@/components/Header'

export default function CyclesPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <Header />
      <div className="container mx-auto px-4 py-6">
        {/* Page Header */}
        <div className="mb-6">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent mb-2">
            Bitcoin Market Regimes
          </h1>
          <p className="text-gray-400">
            Historical bull & bear market cycles with regime-based analysis
          </p>
        </div>

        {/* Cycle Stats Dashboard */}
        <Suspense fallback={<div className="glass rounded-lg p-6 h-32 animate-pulse mb-6"></div>}>
          <CycleStats />
        </Suspense>

        {/* Main Timeline Chart */}
        <Suspense fallback={<div className="glass rounded-lg p-6 h-[600px] animate-pulse mb-6"></div>}>
          <RegimeTimeline />
        </Suspense>

        {/* Drawdown Analysis */}
        <Suspense fallback={<div className="glass rounded-lg p-6 h-[300px] animate-pulse"></div>}>
          <DrawdownChart />
        </Suspense>

        {/* Bitcoin Cycle & Global M2 Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          {/* Bitcoin 4-Year Cycle */}
          <Suspense fallback={<div className="glass rounded-lg p-6 h-[400px] animate-pulse"></div>}>
            <BitcoinCycleChart />
          </Suspense>

          {/* Global M2 Chart */}
          <Suspense fallback={<div className="glass rounded-lg p-6 h-[400px] animate-pulse"></div>}>
            <GlobalM2Chart />
          </Suspense>
        </div>

        {/* Bitcoin Cycle Repeat Pattern */}
        <a
          href="https://charts.bitbo.io/cycle-repeat/"
          target="_blank"
          rel="noopener noreferrer"
          className="glass rounded-lg p-6 mt-6 block hover:bg-white/5 transition-all group border border-gray-800 hover:border-orange-500"
        >
          <div className="mb-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white mb-2">Bitcoin Cycle Repeat Pattern</h2>
              <svg
                className="w-6 h-6 text-gray-400 group-hover:text-orange-400 transition transform group-hover:translate-x-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </div>
            <p className="text-sm text-gray-400">
              Historical Bitcoin cycle overlays showing repeating patterns across halving cycles
            </p>
          </div>
          <div className="w-full h-[400px] rounded-lg overflow-hidden bg-gradient-to-br from-orange-900/20 to-yellow-900/20 border border-orange-500/30 flex items-center justify-center">
            <div className="text-center">
              <div className="text-6xl mb-4">📈</div>
              <div className="text-xl font-bold text-white mb-2">View Interactive Cycle Chart</div>
              <div className="text-sm text-gray-400 mb-4">
                Click to open advanced Bitcoin cycle analysis
              </div>
              <div className="inline-flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-yellow-500 text-white font-medium rounded-lg group-hover:from-orange-600 group-hover:to-yellow-600 transition">
                <span>Open Chart</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </div>
            </div>
          </div>
          <div className="mt-3 text-xs text-gray-500 text-right">
            External chart by <span className="text-orange-400 group-hover:text-orange-300 transition">bitbo.io</span>
          </div>
        </a>

        {/* Info Banner */}
        <div className="glass rounded-lg p-4 mt-6">
          <div className="flex items-start space-x-3">
            <div className="text-2xl">📚</div>
            <div>
              <h3 className="text-white font-semibold mb-1">About Market Regimes</h3>
              <p className="text-sm text-gray-400">
                Market regimes are identified using drawdown-based analysis, moving averages, and historical patterns.
                Bull markets are characterized by sustained uptrends with shallow corrections, while bear markets show deep drawdowns.
                Understanding these cycles helps identify optimal entry/exit points and risk management strategies.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
