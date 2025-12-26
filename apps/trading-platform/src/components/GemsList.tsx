'use client'

import { useState } from 'react'
import { useDexPairs } from '@/hooks/useMarketData'
import { calculateGemScore } from '@/lib/api'
import { useAuth } from './auth/AuthProvider'
import { useAuthModal } from '@/contexts/AuthModalContext'

export default function GemsList() {
  const { user } = useAuth()
  const { showAuthModal } = useAuthModal()
  const [selectedChain, setSelectedChain] = useState('ethereum')
  const chains = ['ethereum', 'solana', 'base', 'bsc']

  // Only fetch data if user is authenticated
  const { data: pairs, isLoading } = useDexPairs(selectedChain, { enabled: !!user })

  const gems = pairs
    ? pairs.map(calculateGemScore).sort((a, b) => b.score - a.score).slice(0, 20)
    : []

  // Show locked state if not signed in
  if (!user) {
    return (
      <div className="glass rounded-lg p-6 animate-fade-in relative overflow-hidden">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-green-400 to-blue-500 bg-clip-text text-transparent">
            💎 Gem Detector
          </h2>
          <div className="px-3 py-1 bg-purple-500/20 text-purple-400 text-xs font-bold rounded-full border border-purple-500/30">
            🔒 PREMIUM
          </div>
        </div>

        {/* Blurred preview */}
        <div className="relative">
          <div className="absolute inset-0 backdrop-blur-sm bg-gray-900/50 z-10 flex items-center justify-center">
            <div className="text-center glass p-8 rounded-lg border border-purple-500/50 max-w-sm">
              <div className="text-4xl mb-4">🔒</div>
              <h3 className="text-xl font-bold text-white mb-2">Premium Feature</h3>
              <p className="text-gray-300 text-sm mb-4">
                Create an account at oiebet.cc to access the Gem Detector and discover hidden crypto gems with AI-powered analysis.
              </p>
              <a
                href="https://oiebet.cc"
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white font-bold rounded-lg hover:from-purple-600 hover:to-pink-700 transition"
              >
                Create Account at oiebet.cc
              </a>
            </div>
          </div>

          {/* Preview content (blurred) */}
          <div className="space-y-3 blur-sm pointer-events-none">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="bg-gray-800/30 rounded-lg p-4 border border-gray-700/50">
                <div className="flex justify-between mb-2">
                  <div className="h-6 w-32 bg-gray-700 rounded"></div>
                  <div className="h-8 w-16 bg-gradient-to-r from-yellow-400 to-orange-500 rounded"></div>
                </div>
                <div className="grid grid-cols-4 gap-3">
                  {[...Array(4)].map((_, j) => (
                    <div key={j} className="h-10 bg-gray-700 rounded"></div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="glass rounded-lg p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-green-400 to-blue-500 bg-clip-text text-transparent">
          💎 Gem Detector
        </h2>
        <div className="flex space-x-2">
          {chains.map((chain) => (
            <button
              key={chain}
              onClick={() => setSelectedChain(chain)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
                selectedChain === chain
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              {chain.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="animate-pulse bg-gray-800/50 rounded-lg p-4 h-32"></div>
          ))}
        </div>
      ) : gems.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-4xl mb-2">🔍</div>
          <p className="text-gray-400">No gems found on {selectedChain}</p>
          <p className="text-xs text-gray-500 mt-2">Try a different chain or check back later</p>
        </div>
      ) : (
        <div className="space-y-3">
          {gems.map((gem, index) => {
            const pair = gem.coin as any
            const isPositive = gem.breakdown.priceChangeScore > 0

            return (
              <div
                key={`${pair.pairAddress}-${index}`}
                className="bg-gray-800/30 hover:bg-gray-800/50 rounded-lg p-4 transition cursor-pointer border border-gray-700/50 hover:border-blue-500/50"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h3 className="font-bold text-white text-lg">
                        {pair.baseToken.symbol}/{pair.quoteToken.symbol}
                      </h3>
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-medium ${
                          gem.breakdown.riskLevel === 'LOW'
                            ? 'bg-green-500/20 text-green-400'
                            : gem.breakdown.riskLevel === 'MEDIUM'
                            ? 'bg-yellow-500/20 text-yellow-400'
                            : 'bg-red-500/20 text-red-400'
                        }`}
                      >
                        {gem.breakdown.riskLevel} RISK
                      </span>
                    </div>
                    <div className="flex items-center space-x-2 text-xs text-gray-400">
                      <span>{pair.dexId}</span>
                      <span>•</span>
                      <span className="uppercase">{selectedChain}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
                      {gem.score}/100
                    </div>
                    <div className="text-xs text-gray-400">Gem Score</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                  <div>
                    <div className="text-xs text-gray-400">Price</div>
                    <div className="font-mono text-sm text-white">
                      ${parseFloat(pair.priceUsd || '0').toFixed(8)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-400">24h Change</div>
                    <div className={`font-mono text-sm ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
                      {(pair.priceChange?.h24 || 0) > 0 ? '+' : ''}{(pair.priceChange?.h24 || 0).toFixed(2)}%
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-400">Liquidity</div>
                    <div className="font-mono text-sm text-white">
                      ${((pair.liquidity?.usd || 0) / 1000).toFixed(0)}K
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-400">Volume 24h</div>
                    <div className="font-mono text-sm text-white">
                      ${((pair.volume?.h24 || 0) / 1000).toFixed(0)}K
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {gem.reasons.map((reason, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-1 bg-blue-500/10 text-blue-300 text-xs rounded border border-blue-500/20"
                    >
                      {reason}
                    </span>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
