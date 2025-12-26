'use client'

import { Suspense } from 'react'
import StablecoinPulse from '@/components/StablecoinPulse'
import StablecoinVolumeChart from '@/components/StablecoinVolumeChart'
import StablecoinRiskIndicator from '@/components/StablecoinRiskIndicator'
import Header from '@/components/Header'

export default function StablecoinsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <Header />
      <div className="container mx-auto px-4 py-6">
        {/* Page Header */}
        <div className="mb-6">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent mb-2">
            Stablecoin Liquidity Pulse
          </h1>
          <p className="text-gray-400">
            Monitor stablecoin volume flows - early warning indicator for market dumps
          </p>
        </div>

        {/* KPI Dashboard */}
        <Suspense fallback={<div className="glass rounded-lg p-6 h-32 animate-pulse mb-6"></div>}>
          <StablecoinPulse />
        </Suspense>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Main Chart - 2 columns */}
          <div className="lg:col-span-2">
            <Suspense fallback={<div className="glass rounded-lg p-6 h-[500px] animate-pulse"></div>}>
              <StablecoinVolumeChart />
            </Suspense>
          </div>

          {/* Risk Indicator - 1 column */}
          <div>
            <Suspense fallback={<div className="glass rounded-lg p-6 h-[500px] animate-pulse"></div>}>
              <StablecoinRiskIndicator />
            </Suspense>
          </div>
        </div>

        {/* Info Banner */}
        <div className="glass rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <div className="text-2xl">💡</div>
            <div>
              <h3 className="text-white font-semibold mb-1">Why Monitor Stablecoin Volume?</h3>
              <p className="text-sm text-gray-400">
                Sudden spikes in stablecoin trading volume often precede market dumps as traders rush to exit positions.
                High USDT/USDC volumes combined with negative price action can signal panic selling.
                This dashboard aggregates stablecoin data across major exchanges to provide early risk warnings.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
