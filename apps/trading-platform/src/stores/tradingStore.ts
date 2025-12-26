import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Position, Trade, StrategyConfig, TradingSignal, WalletState, StrategyType } from '@/types/trading'

export interface TradingState {
  // Wallet
  cash: number
  initialBalance: number

  // Positions & Trades
  positions: Position[]
  trades: Trade[]

  // Strategy Settings
  strategies: StrategyConfig[]
  autoTradeEnabled: boolean
  positionSizePercent: number // % of cash per trade (default: 10%)

  // Actions
  executeBuy: (signal: TradingSignal, pair: string, currentPrice: number) => void
  executeSell: (positionId: string, signal: TradingSignal, currentPrice: number) => void
  updatePositionPrices: (pair: string, currentPrice: number) => void
  toggleStrategy: (strategyId: StrategyType) => void
  toggleAutoTrade: () => void
  setPositionSize: (percent: number) => void
  resetWallet: () => void

  // Computed getters
  getWalletStats: () => WalletState
  getPositionsByPair: (pair: string) => Position[]
  getRecentTrades: (limit?: number) => Trade[]
}

const INITIAL_BALANCE = 5000

// Default strategy configurations
const getDefaultStrategies = (): StrategyConfig[] => [
  {
    id: 'RSI_OVERSOLD',
    name: 'RSI Oversold',
    enabled: true,
    description: 'Buy when RSI < 30',
    signalType: 'BUY',
    indicatorType: 'RSI',
  },
  {
    id: 'RSI_OVERBOUGHT',
    name: 'RSI Overbought',
    enabled: true,
    description: 'Sell when RSI > 70',
    signalType: 'SELL',
    indicatorType: 'RSI',
  },
  {
    id: 'MACD_BULLISH',
    name: 'MACD Bullish Cross',
    enabled: true,
    description: 'Buy on MACD line crosses above signal',
    signalType: 'BUY',
    indicatorType: 'MACD',
  },
  {
    id: 'MACD_BEARISH',
    name: 'MACD Bearish Cross',
    enabled: true,
    description: 'Sell on MACD line crosses below signal',
    signalType: 'SELL',
    indicatorType: 'MACD',
  },
  {
    id: 'BB_LOWER',
    name: 'BB Lower Band',
    enabled: false,
    description: 'Buy at lower Bollinger Band',
    signalType: 'BUY',
    indicatorType: 'BB',
  },
  {
    id: 'BB_UPPER',
    name: 'BB Upper Band',
    enabled: false,
    description: 'Sell at upper Bollinger Band',
    signalType: 'SELL',
    indicatorType: 'BB',
  },
  {
    id: 'MA_GOLDEN_CROSS',
    name: 'Golden Cross',
    enabled: false,
    description: 'Buy when EMA 50 crosses above EMA 200',
    signalType: 'BUY',
    indicatorType: 'MA',
  },
  {
    id: 'MA_DEATH_CROSS',
    name: 'Death Cross',
    enabled: false,
    description: 'Sell when EMA 50 crosses below EMA 200',
    signalType: 'SELL',
    indicatorType: 'MA',
  },
  {
    id: 'STOCH_OVERSOLD',
    name: 'Stochastic Oversold',
    enabled: false,
    description: 'Buy when %K < 20',
    signalType: 'BUY',
    indicatorType: 'STOCH',
  },
  {
    id: 'STOCH_OVERBOUGHT',
    name: 'Stochastic Overbought',
    enabled: false,
    description: 'Sell when %K > 80',
    signalType: 'SELL',
    indicatorType: 'STOCH',
  },
]

export const useTradingStore = create<TradingState>()(
  persist(
    (set, get) => ({
      // Initial state
      cash: INITIAL_BALANCE,
      initialBalance: INITIAL_BALANCE,
      positions: [],
      trades: [],
      strategies: getDefaultStrategies(),
      autoTradeEnabled: false,
      positionSizePercent: 10,

      // Execute BUY order
      executeBuy: (signal, pair, currentPrice) => {
        const state = get()
        const positionSize = (state.cash * state.positionSizePercent) / 100

        if (positionSize < 10) return // Minimum $10 order

        const quantity = positionSize / currentPrice
        const cost = quantity * currentPrice

        if (cost > state.cash) return // Insufficient funds

        const position: Position = {
          id: `pos_${Date.now()}`,
          pair,
          type: 'LONG',
          entryPrice: currentPrice,
          currentPrice,
          quantity,
          entryTimestamp: signal.timestamp,
          strategy: signal.strategy,
          unrealizedPnL: 0,
          unrealizedPnLPercent: 0,
        }

        const trade: Trade = {
          id: `trade_${Date.now()}`,
          pair,
          type: 'BUY',
          price: currentPrice,
          quantity,
          timestamp: signal.timestamp,
          strategy: signal.strategy,
          positionId: position.id,
        }

        set({
          cash: state.cash - cost,
          positions: [...state.positions, position],
          trades: [trade, ...state.trades].slice(0, 100), // Keep last 100 trades
        })

        console.log('📈 BUY executed:', signal.strategy, '@', currentPrice, 'Qty:', quantity.toFixed(8))
      },

      // Execute SELL order
      executeSell: (positionId, signal, currentPrice) => {
        const state = get()
        const position = state.positions.find((p) => p.id === positionId)

        if (!position) return

        const proceeds = position.quantity * currentPrice
        const realizedPnL = proceeds - position.quantity * position.entryPrice
        const realizedPnLPercent = (realizedPnL / (position.quantity * position.entryPrice)) * 100

        const trade: Trade = {
          id: `trade_${Date.now()}`,
          pair: position.pair,
          type: 'SELL',
          price: currentPrice,
          quantity: position.quantity,
          timestamp: signal.timestamp,
          strategy: signal.strategy,
          positionId: position.id,
          realizedPnL,
          realizedPnLPercent,
        }

        set({
          cash: state.cash + proceeds,
          positions: state.positions.filter((p) => p.id !== positionId),
          trades: [trade, ...state.trades].slice(0, 100), // Keep last 100 trades
        })

        console.log('📉 SELL executed:', signal.strategy, '@', currentPrice, 'P/L:', realizedPnL.toFixed(2))
      },

      // Update position prices
      updatePositionPrices: (pair, currentPrice) => {
        set((state) => ({
          positions: state.positions.map((pos) => {
            if (pos.pair !== pair) return pos

            const unrealizedPnL = (currentPrice - pos.entryPrice) * pos.quantity
            const unrealizedPnLPercent = ((currentPrice - pos.entryPrice) / pos.entryPrice) * 100

            return {
              ...pos,
              currentPrice,
              unrealizedPnL,
              unrealizedPnLPercent,
            }
          }),
        }))
      },

      toggleStrategy: (strategyId) => {
        set((state) => ({
          strategies: state.strategies.map((s) => (s.id === strategyId ? { ...s, enabled: !s.enabled } : s)),
        }))
      },

      toggleAutoTrade: () => {
        set((state) => {
          console.log('🤖 Auto-trade:', !state.autoTradeEnabled ? 'ENABLED' : 'DISABLED')
          return { autoTradeEnabled: !state.autoTradeEnabled }
        })
      },

      setPositionSize: (percent) => {
        set({ positionSizePercent: Math.max(1, Math.min(100, percent)) })
      },

      resetWallet: () => {
        console.log('🔄 Wallet reset to', INITIAL_BALANCE)
        set({
          cash: INITIAL_BALANCE,
          positions: [],
          trades: [],
        })
      },

      // Computed getters
      getWalletStats: () => {
        const state = get()
        const positionsValue = state.positions.reduce((sum, pos) => sum + pos.quantity * pos.currentPrice, 0)
        const totalValue = state.cash + positionsValue
        const totalPnL = totalValue - state.initialBalance
        const totalPnLPercent = (totalPnL / state.initialBalance) * 100

        const closedTrades = state.trades.filter((t) => t.type === 'SELL' && t.realizedPnL !== undefined)
        const winCount = closedTrades.filter((t) => (t.realizedPnL || 0) > 0).length
        const lossCount = closedTrades.filter((t) => (t.realizedPnL || 0) <= 0).length
        const winRate = closedTrades.length > 0 ? (winCount / closedTrades.length) * 100 : 0

        return {
          cash: state.cash,
          initialBalance: state.initialBalance,
          positions: state.positions,
          trades: state.trades,
          totalValue,
          totalPnL,
          totalPnLPercent,
          winCount,
          lossCount,
          winRate,
        }
      },

      getPositionsByPair: (pair) => {
        return get().positions.filter((p) => p.pair === pair)
      },

      getRecentTrades: (limit = 10) => {
        return get().trades.slice(0, limit)
      },
    }),
    {
      name: 'trading-storage',
      partialize: (state) => ({
        cash: state.cash,
        initialBalance: state.initialBalance,
        positions: state.positions,
        trades: state.trades,
        strategies: state.strategies,
        autoTradeEnabled: state.autoTradeEnabled,
        positionSizePercent: state.positionSizePercent,
      }),
    }
  )
)
