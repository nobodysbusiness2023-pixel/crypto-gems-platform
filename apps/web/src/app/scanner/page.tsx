'use client'

import { Suspense } from 'react'
import ScannerFilters from '@/components/ScannerFilters'
import ScanResults from '@/components/ScanResults'
import SignalFeed from '@/components/SignalFeed'
import Header from '@/components/Header'

export default function ScannerPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <Header />
      <div className="container mx-auto px-4 py-6">
        {/* Page Header */}
        <div className="mb-6">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent mb-2">
            Pro Screener & Signal Feed
          </h1>
          <p className="text-gray-400">
            Rule-based opportunity detection with transparent reasoning
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Filters - 3 columns */}
          <div className="lg:col-span-3">
            <Suspense fallback={<div className="glass rounded-lg p-6 h-[600px] animate-pulse"></div>}>
              <ScannerFilters />
            </Suspense>
          </div>

          {/* Center: Results - 6 columns */}
          <div className="lg:col-span-6">
            <Suspense fallback={<div className="glass rounded-lg p-6 h-[600px] animate-pulse"></div>}>
              <ScanResults />
            </Suspense>
          </div>

          {/* Right: Signal Feed - 3 columns */}
          <div className="lg:col-span-3">
            <Suspense fallback={<div className="glass rounded-lg p-6 h-[600px] animate-pulse"></div>}>
              <SignalFeed />
            </Suspense>
          </div>
        </div>

        {/* Info Banner */}
        <div className="glass rounded-lg p-4 mt-6">
          <div className="flex items-start space-x-3">
            <div className="text-2xl">🎯</div>
            <div>
              <h3 className="text-white font-semibold mb-1">About the Scanner</h3>
              <p className="text-sm text-gray-400">
                The Pro Screener uses transparent, rule-based analysis to identify trading opportunities.
                All signals include detailed reasoning and are ranked by quality scores. Adjust filters to customize
                scan criteria, and click any result to view detailed analysis.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
