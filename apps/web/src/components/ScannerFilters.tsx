'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface ScannerFilters {
  volumeLevel: 'low' | 'moderate' | 'high'
  marketCapLevel: 'micro' | 'mid' | 'large'
  qualityLevel: 'all' | 'good' | 'topTier'
  priceChangeMin: number
  priceChangeMax: number
  timeframe: '1h' | '24h' | '7d'
  signalTypes: {
    breakout: boolean
    reversal: boolean
    momentum: boolean
    volumeSpike: boolean
  }
}

interface ScannerStore {
  filters: ScannerFilters
  scanTrigger: number
  setFilter: <K extends keyof ScannerFilters>(key: K, value: ScannerFilters[K]) => void
  resetFilters: () => void
  executeScan: () => void
}

const defaultFilters: ScannerFilters = {
  volumeLevel: 'moderate', // Balanced - not too risky, not too restrictive
  marketCapLevel: 'mid', // Mid cap - filters out memes but not too restrictive
  qualityLevel: 'good', // Good quality signals (50+ score)
  priceChangeMin: -100,
  priceChangeMax: 100,
  timeframe: '24h',
  signalTypes: {
    breakout: true,
    reversal: true,
    momentum: true,
    volumeSpike: true,
  },
}

export const useScannerStore = create<ScannerStore>()(
  persist(
    (set) => ({
      filters: defaultFilters,
      scanTrigger: Date.now(),
      setFilter: (key, value) =>
        set((state) => ({
          filters: { ...state.filters, [key]: value },
        })),
      resetFilters: () => set({ filters: defaultFilters }),
      executeScan: () => set({ scanTrigger: Date.now() }),
    }),
    {
      name: 'scanner-filters',
    }
  )
)

export default function ScannerFilters() {
  const { filters, setFilter, resetFilters, executeScan } = useScannerStore()

  return (
    <div className="glass rounded-lg p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white">Scan Filters</h3>
        <button
          onClick={resetFilters}
          className="text-xs text-blue-400 hover:text-blue-300 transition"
        >
          Reset
        </button>
      </div>

      {/* EXECUTE SCAN BUTTON */}
      <button
        onClick={executeScan}
        className="w-full mb-6 px-6 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-lg rounded-lg shadow-lg transform hover:scale-105 transition-all duration-200 flex items-center justify-center space-x-2"
      >
        <span className="text-2xl">🔍</span>
        <span>EXECUTE SCAN</span>
      </button>

      <div className="space-y-4">
        {/* Timeframe */}
        <div>
          <label className="text-xs font-medium text-gray-400 block mb-2">Timeframe</label>
          <div className="grid grid-cols-3 gap-2">
            {(['1h', '24h', '7d'] as const).map((tf) => (
              <button
                key={tf}
                onClick={() => setFilter('timeframe', tf)}
                className={`px-3 py-2 rounded text-xs font-medium transition ${
                  filters.timeframe === tf
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-800/50 text-gray-400 hover:bg-gray-800'
                }`}
              >
                {tf.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Volume Level */}
        <div>
          <label className="text-xs font-medium text-gray-400 block mb-2">Volume Filter</label>
          <div className="space-y-2">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                checked={filters.volumeLevel === 'low'}
                onChange={() => setFilter('volumeLevel', 'low')}
                className="w-4 h-4 text-blue-500 bg-gray-800 border-gray-600"
              />
              <span className="text-sm text-red-400">🎲 Low Volume/Risky (All coins)</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                checked={filters.volumeLevel === 'moderate'}
                onChange={() => setFilter('volumeLevel', 'moderate')}
                className="w-4 h-4 text-blue-500 bg-gray-800 border-gray-600"
              />
              <span className="text-sm text-yellow-400">⚠️ Moderate Volume ($5M+)</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                checked={filters.volumeLevel === 'high'}
                onChange={() => setFilter('volumeLevel', 'high')}
                className="w-4 h-4 text-blue-500 bg-gray-800 border-gray-600"
              />
              <span className="text-sm text-green-400">✓ High Volume/Safe ($50M+)</span>
            </label>
          </div>
        </div>

        {/* Market Cap Level */}
        <div>
          <label className="text-xs font-medium text-gray-400 block mb-2">Market Cap Filter</label>
          <div className="space-y-2">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                checked={filters.marketCapLevel === 'micro'}
                onChange={() => setFilter('marketCapLevel', 'micro')}
                className="w-4 h-4 text-blue-500 bg-gray-800 border-gray-600"
              />
              <span className="text-sm text-red-400">🚀 Meme/Micro Cap (All coins)</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                checked={filters.marketCapLevel === 'mid'}
                onChange={() => setFilter('marketCapLevel', 'mid')}
                className="w-4 h-4 text-blue-500 bg-gray-800 border-gray-600"
              />
              <span className="text-sm text-yellow-400">💎 Mid Cap+ ($100M+)</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                checked={filters.marketCapLevel === 'large'}
                onChange={() => setFilter('marketCapLevel', 'large')}
                className="w-4 h-4 text-blue-500 bg-gray-800 border-gray-600"
              />
              <span className="text-sm text-green-400">🏛️ Large Cap/Solid ($1B+)</span>
            </label>
          </div>
        </div>

        {/* Price Change Range */}
        <div>
          <label className="text-xs font-medium text-gray-400 block mb-2">
            Price Change: {filters.priceChangeMin}% to {filters.priceChangeMax}%
          </label>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              value={filters.priceChangeMin}
              onChange={(e) => setFilter('priceChangeMin', Number(e.target.value))}
              className="px-3 py-2 bg-gray-800/50 text-white rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Min %"
            />
            <input
              type="number"
              value={filters.priceChangeMax}
              onChange={(e) => setFilter('priceChangeMax', Number(e.target.value))}
              className="px-3 py-2 bg-gray-800/50 text-white rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Max %"
            />
          </div>
        </div>

        {/* Signal Types */}
        <div>
          <label className="text-xs font-medium text-gray-400 block mb-2">Signal Types</label>
          <div className="space-y-2">
            {(Object.keys(filters.signalTypes) as Array<keyof typeof filters.signalTypes>).map((type) => (
              <label key={type} className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.signalTypes[type]}
                  onChange={(e) =>
                    setFilter('signalTypes', {
                      ...filters.signalTypes,
                      [type]: e.target.checked,
                    })
                  }
                  className="w-4 h-4 text-blue-500 bg-gray-800 border-gray-600 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-300 capitalize">
                  {type.replace(/([A-Z])/g, ' $1').trim()}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Quality Level */}
        <div>
          <label className="text-xs font-medium text-gray-400 block mb-2">Quality Filter</label>
          <div className="space-y-2">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                checked={filters.qualityLevel === 'all'}
                onChange={() => setFilter('qualityLevel', 'all')}
                className="w-4 h-4 text-blue-500 bg-gray-800 border-gray-600"
              />
              <span className="text-sm text-red-400">🎰 All Signals (Score 0+)</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                checked={filters.qualityLevel === 'good'}
                onChange={() => setFilter('qualityLevel', 'good')}
                className="w-4 h-4 text-blue-500 bg-gray-800 border-gray-600"
              />
              <span className="text-sm text-yellow-400">⭐ Good Quality (Score 50+)</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                checked={filters.qualityLevel === 'topTier'}
                onChange={() => setFilter('qualityLevel', 'topTier')}
                className="w-4 h-4 text-blue-500 bg-gray-800 border-gray-600"
              />
              <span className="text-sm text-green-400">💯 Top Tier Only (Score 75+)</span>
            </label>
          </div>
        </div>

        {/* Preset Scans */}
        <div className="pt-4 border-t border-gray-700/50">
          <label className="text-xs font-medium text-gray-400 block mb-2">Quick Presets</label>
          <div className="space-y-2">
            <button
              onClick={() => {
                setFilter('priceChangeMin', 10)
                setFilter('priceChangeMax', 100)
                setFilter('volumeLevel', 'moderate')
                setFilter('marketCapLevel', 'mid')
                setFilter('qualityLevel', 'good')
                setFilter('timeframe', '24h')
                executeScan()
              }}
              className="w-full px-3 py-2 bg-green-500/10 text-green-400 rounded text-xs font-medium hover:bg-green-500/20 transition"
            >
              🚀 Strong Breakouts
            </button>
            <button
              onClick={() => {
                setFilter('priceChangeMin', -100)
                setFilter('priceChangeMax', -10)
                setFilter('volumeLevel', 'moderate')
                setFilter('marketCapLevel', 'mid')
                setFilter('qualityLevel', 'good')
                setFilter('timeframe', '24h')
                executeScan()
              }}
              className="w-full px-3 py-2 bg-blue-500/10 text-blue-400 rounded text-xs font-medium hover:bg-blue-500/20 transition"
            >
              📉 Oversold Reversals
            </button>
            <button
              onClick={() => {
                setFilter('priceChangeMin', 3)
                setFilter('priceChangeMax', 10)
                setFilter('volumeLevel', 'high')
                setFilter('marketCapLevel', 'mid')
                setFilter('qualityLevel', 'good')
                setFilter('timeframe', '1h')
                executeScan()
              }}
              className="w-full px-3 py-2 bg-purple-500/10 text-purple-400 rounded text-xs font-medium hover:bg-purple-500/20 transition"
            >
              ⚡ Momentum Plays
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
