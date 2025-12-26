'use client'

import { Suspense } from 'react'
import dynamic from 'next/dynamic'
import PairSelector from '@/components/PairSelector'
import DrawingTools from '@/components/DrawingTools'
import IndicatorsPanel from '@/components/IndicatorsPanel'

// Dynamically import AdvancedChart to avoid SSR issues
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

// Dynamically import TradingPanel
const TradingPanel = dynamic(() => import('@/components/TradingPanel'), {
  ssr: false,
  loading: () => (
    <div className="glass rounded-lg p-6 h-32 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
        <p className="text-gray-400 text-sm">Loading backtesting panel...</p>
      </div>
    </div>
  ),
})

export default function TradingPlatformPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 py-8">
      <div className="container mx-auto px-4">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-400 to-blue-500 bg-clip-text text-transparent mb-2">
            Advanced Trading Platform
          </h1>
          <p className="text-gray-400">
            Live paper trading & backtesting with automated strategies and professional indicators
          </p>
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
          <div className="lg:col-span-6 space-y-6">
            {/* Advanced Backtesting Panel */}
            <Suspense fallback={<div className="glass rounded-lg p-6 h-32 animate-pulse"></div>}>
              <TradingPanel />
            </Suspense>

            {/* Advanced Chart */}
            <div id="main-chart">
              <Suspense fallback={<div className="glass rounded-lg p-6 h-[600px] animate-pulse"></div>}>
                <AdvancedChart />
              </Suspense>
            </div>
          </div>

          {/* Right Sidebar - Indicators and Analysis (3 cols) */}
          <div className="lg:col-span-3 space-y-6">
            {/* Indicators Panel */}
            <Suspense fallback={<div className="glass rounded-lg p-6 h-96 animate-pulse"></div>}>
              <IndicatorsPanel />
            </Suspense>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 pt-6 border-t border-gray-700/50 text-center text-gray-500 text-sm">
          <p>Advanced Trading Platform - Live Paper Trading & Backtesting</p>
          <p className="mt-1">Running on Port 3012</p>
        </div>
      </div>
    </div>
  )
}
