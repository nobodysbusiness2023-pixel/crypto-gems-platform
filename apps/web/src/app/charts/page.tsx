'use client'

import { Suspense } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import PairSelector from '@/components/PairSelector'
import DrawingTools from '@/components/DrawingTools'
import IndicatorsPanel from '@/components/IndicatorsPanel'
import GoLiveButton from '@/components/GoLiveButton'
import Footer from '@/components/Footer'

// Dynamically import AdvancedChart to avoid SSR issues with lightweight-charts
const AdvancedChart = dynamic(() => import('@/components/AdvancedChart'), {
  ssr: false,
  loading: () => (
    <div className="glass rounded-lg p-6 h-[600px] flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto mb-4"></div>
        <p className="text-gray-400">Loading chart...</p>
      </div>
    </div>
  ),
})

export default function ChartsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 py-8">
      <div className="container mx-auto px-4">
        {/* Navigation Bar */}
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center space-x-2 text-gray-400 hover:text-white transition group"
          >
            <svg
              className="w-5 h-5 transform group-hover:-translate-x-1 transition"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span className="font-medium">Back to Home</span>
          </Link>
        </div>

        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-400 to-blue-500 bg-clip-text text-transparent mb-2">
            Advanced Trading Charts
          </h1>
          <p className="text-gray-400">
            Professional-grade charting with technical indicators and drawing tools
          </p>
        </div>

        {/* GO LIVE Button - BIG DEAL! */}
        <div className="mb-8 flex justify-center">
          <GoLiveButton />
        </div>

        {/* Main 3-Column Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Sidebar - Controls and Settings (3 cols) */}
          <div className="lg:col-span-3 space-y-6">
            {/* Pair Selector */}
            <Suspense fallback={<div className="glass rounded-lg p-6 h-32 animate-pulse"></div>}>
              <PairSelector />
            </Suspense>

            {/* Drawing Tools */}
            <Suspense fallback={<div className="glass rounded-lg p-6 h-48 animate-pulse"></div>}>
              <DrawingTools />
            </Suspense>
          </div>

          {/* Center - Main Chart Area (6 cols) */}
          <div className="lg:col-span-6">
            {/* Advanced Chart */}
            <div id="main-chart">
              <Suspense fallback={<div className="glass rounded-lg p-6 h-[600px] animate-pulse"></div>}>
                <AdvancedChart />
              </Suspense>
            </div>
          </div>

          {/* Right Sidebar - Indicators and Analysis (3 cols) */}
          <div className="lg:col-span-3 space-y-6">
            {/* Signal Status Banner */}
            <div className="glass rounded-lg p-4 border-l-4 border-green-500">
              <div className="flex items-center space-x-2 mb-2">
                <span className="text-green-400 text-xl">📊</span>
                <h4 className="text-sm font-bold text-white">Trading Signals Active</h4>
              </div>
              <p className="text-xs text-gray-400 mb-2">
                Buy/Sell signals are calculated using:
              </p>
              <ul className="text-xs text-gray-400 space-y-1 ml-4">
                <li>• 5 EMA × 14 EMA crossovers</li>
                <li>• RSI (14) filter (buy when &gt; 45)</li>
              </ul>
              <p className="text-xs text-gray-500 mt-2">
                <strong>Required:</strong> Enable 5 EMA, 14 EMA, and RSI below ↓
              </p>
            </div>

            {/* Indicators Panel */}
            <Suspense fallback={<div className="glass rounded-lg p-6 h-96 animate-pulse"></div>}>
              <IndicatorsPanel />
            </Suspense>
          </div>
        </div>

        {/* Footer */}
        <Footer />
      </div>
    </div>
  )
}
