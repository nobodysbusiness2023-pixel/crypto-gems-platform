import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { IndicatorConfig, IndicatorType } from '@/lib/indicators'
import { getDefaultIndicators } from '@/lib/indicators'

export interface DrawingTool {
  id: string
  type: 'trendline' | 'horizontal' | 'vertical' | 'rectangle' | 'fibonacci'
  points: { time: number; price: number }[]
  color: string
  lineWidth?: number
}

export interface ChartState {
  // Selected trading pair
  selectedPair: string

  // Timeframe selection
  timeframe: '5m' | '15m' | '1h' | '4h' | '1d'

  // Technical indicators
  indicators: IndicatorConfig[]

  // Drawing tools
  drawings: DrawingTool[]
  drawMode: boolean
  selectedTool: 'trendline' | 'horizontal' | 'vertical' | 'rectangle' | 'fibonacci' | null

  // Favorites
  favoritePairs: string[]

  // Recent selections
  recentPairs: string[]

  // Actions
  setSelectedPair: (pair: string) => void
  setTimeframe: (tf: '5m' | '15m' | '1h' | '4h' | '1d') => void
  toggleIndicator: (type: IndicatorType, period?: number) => void
  updateIndicatorConfig: (type: IndicatorType, period: number | undefined, updates: Partial<IndicatorConfig>) => void
  addDrawing: (drawing: DrawingTool) => void
  removeDrawing: (id: string) => void
  clearDrawings: () => void
  setDrawMode: (enabled: boolean) => void
  setSelectedTool: (tool: 'trendline' | 'horizontal' | 'vertical' | 'rectangle' | 'fibonacci' | null) => void
  toggleFavorite: (pair: string) => void
  addToRecent: (pair: string) => void
  resetIndicators: () => void
}

export const useChartStore = create<ChartState>()(
  persist(
    (set, get) => ({
      // Initial state
      selectedPair: 'BTC-USD',
      timeframe: '15m',
      indicators: getDefaultIndicators(),
      drawings: [],
      drawMode: false,
      selectedTool: null,
      favoritePairs: ['BTC-USD', 'ETH-USD', 'SOL-USD'],
      recentPairs: ['BTC-USD'],

      // Actions
      setSelectedPair: (pair: string) => {
        set({ selectedPair: pair })
        get().addToRecent(pair)
      },

      setTimeframe: (tf: '5m' | '15m' | '1h' | '4h' | '1d') => {
        set({ timeframe: tf })
      },

      toggleIndicator: (type: IndicatorType, period?: number) => {
        set((state) => {
          const indicators = state.indicators.map((ind) => {
            // Match by type and period (if specified)
            const matchesPeriod = period === undefined || ind.period === period
            if (ind.type === type && matchesPeriod) {
              return { ...ind, enabled: !ind.enabled }
            }
            return ind
          })
          return { indicators }
        })
      },

      updateIndicatorConfig: (
        type: IndicatorType,
        period: number | undefined,
        updates: Partial<IndicatorConfig>
      ) => {
        set((state) => {
          const indicators = state.indicators.map((ind) => {
            const matchesPeriod = period === undefined || ind.period === period
            if (ind.type === type && matchesPeriod) {
              return { ...ind, ...updates }
            }
            return ind
          })
          return { indicators }
        })
      },

      addDrawing: (drawing: DrawingTool) => {
        set((state) => ({
          drawings: [...state.drawings, drawing],
        }))
      },

      removeDrawing: (id: string) => {
        set((state) => ({
          drawings: state.drawings.filter((d) => d.id !== id),
        }))
      },

      clearDrawings: () => {
        set({ drawings: [] })
      },

      setDrawMode: (enabled: boolean) => {
        set({ drawMode: enabled })
        if (!enabled) {
          set({ selectedTool: null })
        }
      },

      setSelectedTool: (tool: 'trendline' | 'horizontal' | 'vertical' | 'rectangle' | 'fibonacci' | null) => {
        set({ selectedTool: tool, drawMode: tool !== null })
      },

      toggleFavorite: (pair: string) => {
        set((state) => {
          const isFavorite = state.favoritePairs.includes(pair)
          const favoritePairs = isFavorite
            ? state.favoritePairs.filter((p) => p !== pair)
            : [...state.favoritePairs, pair]
          return { favoritePairs }
        })
      },

      addToRecent: (pair: string) => {
        set((state) => {
          // Remove if already exists, then add to beginning
          const filtered = state.recentPairs.filter((p) => p !== pair)
          const recentPairs = [pair, ...filtered].slice(0, 10) // Keep last 10
          return { recentPairs }
        })
      },

      resetIndicators: () => {
        set({ indicators: getDefaultIndicators() })
      },
    }),
    {
      name: 'chart-storage',
      partialize: (state) => ({
        favoritePairs: state.favoritePairs,
        recentPairs: state.recentPairs,
        drawings: state.drawings,
        indicators: state.indicators,
      }),
    }
  )
)
