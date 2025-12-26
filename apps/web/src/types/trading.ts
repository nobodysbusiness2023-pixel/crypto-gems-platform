// Trading Position
export interface Position {
  id: string
  pair: string
  type: 'LONG' | 'SHORT'
  entryPrice: number
  currentPrice: number
  quantity: number
  entryTimestamp: number
  strategy: StrategyType
  unrealizedPnL: number
  unrealizedPnLPercent: number
}

// Trade History Entry
export interface Trade {
  id: string
  pair: string
  type: 'BUY' | 'SELL'
  price: number
  quantity: number
  timestamp: number
  strategy: StrategyType
  positionId?: string // Link to position
  realizedPnL?: number // Only for SELL trades
  realizedPnLPercent?: number
}

// Trading Strategy Types
export type StrategyType =
  | 'RSI_OVERSOLD'
  | 'RSI_OVERBOUGHT'
  | 'MACD_BULLISH'
  | 'MACD_BEARISH'
  | 'BB_LOWER'
  | 'BB_UPPER'
  | 'MA_GOLDEN_CROSS'
  | 'MA_DEATH_CROSS'
  | 'STOCH_OVERSOLD'
  | 'STOCH_OVERBOUGHT'

// Strategy Configuration
export interface StrategyConfig {
  id: StrategyType
  name: string
  enabled: boolean
  description: string
  signalType: 'BUY' | 'SELL'
  indicatorType: 'RSI' | 'MACD' | 'BB' | 'MA' | 'STOCH'
}

// Trading Signal
export interface TradingSignal {
  strategy: StrategyType
  type: 'BUY' | 'SELL'
  price: number
  timestamp: number
  reason: string
}

// Wallet & Stats
export interface WalletState {
  cash: number // Available USD
  initialBalance: number // Starting balance
  positions: Position[]
  trades: Trade[]
  totalValue: number // Cash + position values
  totalPnL: number
  totalPnLPercent: number
  winCount: number
  lossCount: number
  winRate: number
}
