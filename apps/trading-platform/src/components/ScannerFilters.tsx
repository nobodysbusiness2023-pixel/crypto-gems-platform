'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface ScannerFilters {
  minVolume: number
  maxVolume: number
  minMarketCap: number
  maxMarketCap: number
  priceChangeMin: number
  priceChangeMax: number
  timeframe: '1h' | '24h' | '7d'
  signalTypes: {
    breakout: boolean
    reversal: boolean
    momentum: boolean
    volumeSpike: boolean
  }
  minQualityScore: number
}

interface ScannerStore {
  filters: ScannerFilters
  setFilter: <K extends keyof ScannerFilters>(key: K, value: ScannerFilters[K]) => void
  resetFilters: () => void
}

const defaultFilters: ScannerFilters = {
  minVolume: 0,
  maxVolume: 10000000000,
  minMarketCap: 0,
  maxMarketCap: 10000000000000,
  priceChangeMin: -100,
  priceChangeMax: 100,
  timeframe: '24h',
  signalTypes: {
    breakout: true,
    reversal: true,
    momentum: true,
    volumeSpike: true,
  },
  minQualityScore: 50,
}

export const useScannerStore = create<ScannerStore>()(
  persist(
    (set) => ({
      filters: defaultFilters,
      setFilter: (key, value) =>
        set((state) => ({
          filters: { ...state.filters, [key]: value },
        })),
      resetFilters: () => set({ filters: defaultFilters }),
    }),
    {
      name: 'scanner-filters',
    }
  )
)

export default function ScannerFilters() {
  const { filters, setFilter, resetFilters } = useScannerStore()

  const formatNumber = (num: number) => {
    if (num >= 1e9) return `${(num / 1e9).toFixed(1)}B`
    if (num >= 1e6) return `${(num / 1e6).toFixed(1)}M`
    if (num >= 1e3) return `${(num / 1e3).toFixed(1)}K`
    return num.toString()
  }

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

        {/* Volume Range */}
        <div>
          <label className="text-xs font-medium text-gray-400 block mb-2">
            24h Volume: ${formatNumber(filters.minVolume)} - ${formatNumber(filters.maxVolume)}
          </label>
          <input
            type="range"
            min="0"
            max="1000000000"
            step="10000000"
            value={filters.minVolume}
            onChange={(e) => setFilter('minVolume', Number(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
        </div>

        {/* Market Cap Range */}
        <div>
          <label className="text-xs font-medium text-gray-400 block mb-2">
            Market Cap: ${formatNumber(filters.minMarketCap)} - ${formatNumber(filters.maxMarketCap)}
          </label>
          <input
            type="range"
            min="0"
            max="100000000000"
            step="1000000000"
            value={filters.minMarketCap}
            onChange={(e) => setFilter('minMarketCap', Number(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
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

        {/* Quality Score */}
        <div>
          <label className="text-xs font-medium text-gray-400 block mb-2">
            Min Quality Score: {filters.minQualityScore}/100
          </label>
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={filters.minQualityScore}
            onChange={(e) => setFilter('minQualityScore', Number(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
        </div>

        {/* Preset Scans */}
        <div className="pt-4 border-t border-gray-700/50">
          <label className="text-xs font-medium text-gray-400 block mb-2">Quick Presets</label>
          <div className="space-y-2">
            <button
              onClick={() => {
                setFilter('priceChangeMin', 10)
                setFilter('priceChangeMax', 100)
                setFilter('minVolume', 10000000)
                setFilter('timeframe', '24h')
              }}
              className="w-full px-3 py-2 bg-green-500/10 text-green-400 rounded text-xs font-medium hover:bg-green-500/20 transition"
            >
              🚀 Strong Breakouts
            </button>
            <button
              onClick={() => {
                setFilter('priceChangeMin', -100)
                setFilter('priceChangeMax', -10)
                setFilter('minVolume', 10000000)
                setFilter('timeframe', '24h')
              }}
              className="w-full px-3 py-2 bg-blue-500/10 text-blue-400 rounded text-xs font-medium hover:bg-blue-500/20 transition"
            >
              📉 Oversold Reversals
            </button>
            <button
              onClick={() => {
                setFilter('priceChangeMin', 3)
                setFilter('priceChangeMax', 10)
                setFilter('minVolume', 50000000)
                setFilter('timeframe', '1h')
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
