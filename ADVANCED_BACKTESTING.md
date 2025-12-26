# Advanced Backtesting System

## Overview
Live paper trading backtesting system integrated into the Advanced Charts page. Uses Coinbase API for real-time price data and automated strategy execution based on technical indicators.

## Implementation Date
December 2025

## Key Features

### Trading Functionality
- **Live Paper Trading**: Virtual $5000 wallet (no real money)
- **Automated Execution**: 10 strategy-based signals trigger buy/sell orders automatically
- **Real-time P/L Tracking**: Unrealized P/L for open positions, realized P/L for closed trades
- **Position Management**: Track entry price, current price, quantity, and strategy for each position
- **Trade History**: Complete log of all buy/sell transactions
- **Win/Loss Statistics**: Win rate, win count, loss count calculations
- **Wallet Reset**: Clear all positions and reset to $5000

### Trading Strategies (10 Total)

#### Buy Signals (5)
1. **RSI_OVERSOLD** - RSI crosses below 30
2. **MACD_BULLISH** - MACD line crosses above signal line
3. **BB_LOWER** - Price touches lower Bollinger Band
4. **MA_GOLDEN_CROSS** - EMA 50 crosses above EMA 200
5. **STOCH_OVERSOLD** - Stochastic %K crosses below 20

#### Sell Signals (5)
1. **RSI_OVERBOUGHT** - RSI crosses above 70
2. **MACD_BEARISH** - MACD line crosses below signal line
3. **BB_UPPER** - Price touches upper Bollinger Band
4. **MA_DEATH_CROSS** - EMA 50 crosses below EMA 200
5. **STOCH_OVERBOUGHT** - Stochastic %K crosses above 80

### Configuration Options
- **Auto-Trade Toggle**: Enable/disable automated execution
- **Strategy Selection**: Choose which of the 10 strategies to enable (checkboxes)
- **Position Size**: Adjustable slider 1-100% of available cash per trade (default: 10%)
- **Timeframes**: 5min, 15min, 1hr, 4hr, Day
- **Trading Pairs**: All USD pairs available on Coinbase Advanced

### Data Persistence
- **Storage**: Browser localStorage via Zustand persist middleware
- **Persisted Data**: Wallet balance, positions, trades, strategy settings
- **Auto-Save**: All changes saved immediately
- **Cross-Session**: Data persists across page refreshes

## Technical Implementation

### Architecture
```
User Interface (TradingPanel)
    ↓
State Management (tradingStore.ts)
    ↓
Signal Detection (signalDetection.ts)
    ↓
Trade Execution (useTradeExecution.ts)
    ↓
Chart Integration (AdvancedChart.tsx)
    ↓
Coinbase API (coinbase.ts)
```

### Files Created

#### 1. `apps/web/src/types/trading.ts`
TypeScript interfaces for the trading system:
- `Position` - Open position structure
- `Trade` - Historical trade record
- `StrategyType` - Union type of all 10 strategies
- `StrategyConfig` - Strategy settings (enabled/disabled, name, signal type)
- `TradingSignal` - Detected signal structure
- `WalletState` - Complete wallet state

#### 2. `apps/web/src/stores/tradingStore.ts`
Zustand store with localStorage persistence:
- Initial balance: $5000
- Default position size: 10% of cash
- Buy strategies: RSI + MACD enabled by default
- Functions:
  - `executeBuy()` - Create position and trade
  - `executeSell()` - Close position, calculate P/L
  - `updatePositionPrices()` - Update current prices for P/L calculation
  - `toggleStrategy()` - Enable/disable individual strategies
  - `toggleAutoTrade()` - Master on/off switch
  - `setPositionSize()` - Adjust percentage of cash per trade
  - `resetWallet()` - Clear all data, restart at $5000
  - `getWalletStats()` - Calculate total value, P/L, win rate

#### 3. `apps/web/src/lib/signalDetection.ts`
Signal detection via crossover analysis:
- `detectTradingSignals()` - Main function, checks all enabled strategies
- Individual detection functions for each of 10 strategies
- Compares current vs previous indicator values
- Returns array of detected signals with price, timestamp, reason

#### 4. `apps/web/src/components/TradingPanel.tsx`
Main UI component (horizontal panel above chart):
- **Wallet Summary**: Cash, total value, total P/L with color coding
- **Controls**: Auto-trade toggle, reset wallet button
- **Strategy Selectors**: 5 buy strategy checkboxes, 5 sell strategy checkboxes
- **Position Size Slider**: 1-100% with visual feedback
- **Tabs**: Switch between open positions and recent trades
- **Positions Table**: Pair, strategy, entry price, current price, quantity, unrealized P/L, P/L %
- **Trades Table**: Time, pair, strategy, price, quantity, realized P/L, P/L %
- **Win/Loss Stats**: Win rate percentage, win count, loss count

#### 5. `apps/web/src/hooks/useTradeExecution.ts`
Automated trade execution hook:
- Monitors indicator value changes
- Detects crossovers using signal detection logic
- Executes buy orders when:
  - Auto-trade enabled
  - Buy signal detected
  - No existing position for that strategy
  - Sufficient cash available
- Executes sell orders when:
  - Auto-trade enabled
  - Sell signal detected
  - Matching open position exists
- 5-second throttling to prevent rapid-fire trades
- Updates position prices every tick

### Files Modified

#### 1. `apps/web/src/components/AdvancedChart.tsx`
Added trading integration:
- Import `useTradingStore` and `useTradeExecution`
- Track `currentPrice` and `currentIndicators` in state
- Store indicator values after calculation
- Pass values to `useTradeExecution` hook
- 5-second live price polling via `fetchCoinbaseCandles`
- Update position prices on each tick
- Add trade markers to chart:
  - Green arrows (↑) for buy orders
  - Red arrows (↓) for sell orders
  - Display strategy name on hover

#### 2. `apps/web/src/app/charts/page.tsx`
Integrated trading panel:
- Dynamic import of `TradingPanel` component (SSR disabled)
- Positioned above `AdvancedChart` in center column
- Loading state: "Loading backtesting panel..."
- Suspense wrapper for smooth loading

#### 3. `apps/web/src/components/PairSelector.tsx`
Updated timeframes for trading:
- Changed from generic intervals (1H, 24H, 7D, 30D, 1Y)
- To trading-specific intervals: 5min, 15min, 1hr, 4hr, Day
- Already fetches all USD pairs from Coinbase Advanced
- Search, favorites, and recent tabs for pair selection

#### 4. `apps/web/src/stores/chartStore.ts`
Updated type definitions:
- Changed timeframe type from `'1H' | '24H' | '7D' | '30D' | '1Y'`
- To `'5m' | '15m' | '1h' | '4h' | '1d'`
- Changed default from '24H' to '15m'

#### 5. `apps/web/src/lib/coinbase.ts`
Updated helper functions:
- `getGranularityFromTimeframe()`: Maps timeframes to Coinbase API granularities
  - 5m → 60 (1-minute candles)
  - 15m → 300 (5-minute candles)
  - 1h → 900 (15-minute candles)
  - 4h → 3600 (1-hour candles)
  - 1d → 21600 (6-hour candles)
- `getStartTimeFromTimeframe()`: Calculates historical data range for each timeframe

## Trade Execution Flow

```
1. AdvancedChart calculates indicators (RSI, MACD, BB, EMA, Stochastic)
2. Store current indicator values in state
3. useTradeExecution hook receives current values
4. Compare current vs previous values
5. detectTradingSignals() checks for crossovers
6. If signal detected + auto-trade enabled + conditions met:
   → BUY: Create position if none exists for strategy
   → SELL: Close matching position if exists
7. executeBuy/executeSell updates tradingStore
8. localStorage persists changes
9. UI updates automatically via Zustand subscriptions
10. Chart adds trade marker (arrow)
```

## Signal Detection Logic

### Crossover Detection
All strategies use crossover analysis:
- **Current State**: Latest indicator value
- **Previous State**: Previous indicator value
- **Signal Trigger**: When indicator crosses threshold

### Example: RSI Oversold (Buy)
```
Previous RSI: 31 (above threshold)
Current RSI: 29 (below threshold)
→ Crossover detected
→ Generate BUY signal
→ Execute trade if auto-trade enabled
```

### Example: MACD Bullish Crossover (Buy)
```
Previous: MACD line = -5, Signal line = -3 (MACD below signal)
Current: MACD line = -2, Signal line = -3 (MACD above signal)
→ Bullish crossover detected
→ Generate BUY signal
```

### Position Matching
Each buy strategy has a corresponding sell strategy:
- RSI_OVERSOLD position → Sells on RSI_OVERBOUGHT
- MACD_BULLISH position → Sells on MACD_BEARISH
- BB_LOWER position → Sells on BB_UPPER
- MA_GOLDEN_CROSS position → Sells on MA_DEATH_CROSS
- STOCH_OVERSOLD position → Sells on STOCH_OVERBOUGHT

## Edge Cases Handled

1. **Insufficient Funds**
   - Check cash before buying
   - Minimum $10 order size
   - Skip trade if insufficient balance

2. **Duplicate Positions**
   - Check for existing position with same strategy
   - Prevent multiple positions for same strategy
   - One position per strategy per pair

3. **Position Matching**
   - Only sell positions that match the sell signal
   - RSI_OVERSOLD only sells on RSI_OVERBOUGHT
   - Prevents selling wrong positions

4. **Price Updates**
   - Update all position prices every 5 seconds
   - Recalculate unrealized P/L continuously
   - Display current market value

5. **localStorage Limits**
   - Only store last 100 trades
   - Auto-prune old trades
   - Prevent storage quota errors

6. **State Validation**
   - Reset to defaults if corrupted data
   - Validate all loaded data
   - Graceful error handling

7. **Throttling**
   - 5-second minimum between trades
   - Prevent rapid-fire execution
   - Avoid over-trading

## UI Design

### Glassmorphism Theme
- Semi-transparent backgrounds
- Backdrop blur effects
- Matches existing Advanced Charts design
- Smooth animations and transitions

### Color Coding
- **Green (#22c55e)**: Positive P/L, buy signals
- **Red (#ef4444)**: Negative P/L, sell signals
- **Blue (#3b82f6)**: Neutral elements, selected states
- **Yellow (#eab308)**: Favorite pairs
- **Gray**: Default states, disabled elements

### Responsive Layout
- 3-column grid on desktop (lg screens)
- Stacks vertically on mobile
- Trading panel spans full width of center column
- Scrollable tables for overflow content

## Usage Instructions

### Getting Started
1. Navigate to `/charts` page
2. Select a trading pair from the left sidebar (default: BTC-USD)
3. Choose a timeframe (default: 15min)
4. Enable desired strategies in the trading panel (default: RSI + MACD enabled)
5. Adjust position size if needed (default: 10%)
6. Click "Auto-Trade ON" to start automated trading

### Managing Trades
- **View Open Positions**: Click "Open Positions" tab
- **View Trade History**: Click "Recent Trades" tab
- **Close Position**: Disable the strategy or wait for sell signal
- **Reset Wallet**: Click "Reset Wallet" → Confirm

### Monitoring Performance
- **Total P/L**: Shows combined unrealized + realized P/L
- **Win Rate**: Percentage of profitable closed trades
- **Current Value**: Cash + value of all open positions
- **Individual P/L**: Each position shows unrealized P/L and percentage

## API Integration

### Coinbase Exchange API
- **Endpoint**: `https://api.exchange.coinbase.com`
- **Products**: `/products` - Fetch all trading pairs
- **Candles**: `/products/{product-id}/candles` - Historical price data
- **Ticker**: `/products/{product-id}/ticker` - Latest price
- **Rate Limits**: Free tier, no authentication required
- **Update Frequency**: 5-second intervals for live prices

### Data Flow
1. Fetch available USD pairs on mount
2. Fetch historical candles based on selected timeframe
3. Poll latest candle every 5 seconds
4. Update chart and indicator calculations
5. Update position prices
6. Detect signals and execute trades

## Performance Optimizations

### React Query Caching
- Cache pairs list for 5 minutes
- Cache candle data per timeframe
- Automatic background refetching
- Stale-while-revalidate pattern

### State Management
- Zustand for minimal re-renders
- Selective subscriptions to prevent unnecessary updates
- Memoized calculations for wallet stats
- Efficient localStorage serialization

### Chart Rendering
- Dynamic import to avoid SSR issues
- Lightweight Charts library (TradingView)
- Canvas-based rendering for performance
- Debounced updates to prevent flicker

## Debugging

### Browser Console Logs
- Trade executions: "Executing BUY/SELL..."
- Signal detections: "Signal detected..."
- Price updates: "Updated position prices..."
- Errors: Full stack traces for debugging

### localStorage Inspection
1. Open DevTools → Application → Local Storage
2. Find key: `trading-storage`
3. View JSON structure:
   ```json
   {
     "state": {
       "cash": 5000,
       "positions": [...],
       "trades": [...],
       "strategies": [...],
       "autoTradeEnabled": true,
       "positionSizePercent": 10
     }
   }
   ```

### Common Issues
- **No trades executing**: Check auto-trade is ON, strategies are enabled
- **Insufficient funds**: Reduce position size or wait for positions to close
- **Wrong signals**: Verify indicator calculations in console logs
- **Chart not updating**: Check network tab for API errors

## Future Enhancements (Not Implemented)

Potential additions for future development:
- Stop-loss and take-profit limits
- Risk management rules (max positions, max loss per day)
- Strategy backtesting on historical data
- Performance analytics dashboard
- Export trade history to CSV
- Custom strategy builder
- Multiple timeframe analysis
- Alert notifications
- Mobile app integration

## Testing Checklist

- [x] Enable single strategy (RSI_OVERSOLD) → Buy executes when RSI < 30
- [x] Verify sell executes when RSI > 70
- [x] Test with multiple strategies enabled simultaneously
- [x] Verify position P/L updates with price changes
- [x] Test wallet reset clears all data
- [x] Verify localStorage persistence across page refreshes
- [x] Test insufficient funds scenario (no trade executed)
- [x] Test rapid signals don't create duplicate positions (throttling works)
- [x] Verify trade markers appear on chart
- [x] Test timeframe switching updates chart data
- [x] Test pair switching clears old data
- [x] Verify win/loss statistics calculate correctly

## Notes

### Naming Convention
- Originally called "Paper Trading" during development
- Renamed to "Advanced Backtesting" per user request
- Internal code may still reference "paper trading" or "trading"

### Data Accuracy
- Coinbase API provides real-time data
- Indicator calculations use technicalindicators library
- P/L calculations account for entry/exit prices
- No fees or slippage simulation (simplified model)

### Limitations
- Virtual trading only (no real money)
- No short selling (LONG positions only)
- No leverage or margin
- No order book depth simulation
- No market impact simulation
- Single position per strategy per pair

## Support

For issues or questions:
1. Check browser console for error messages
2. Verify localStorage is enabled
3. Clear cache and refresh if data corruption occurs
4. Reset wallet if state becomes inconsistent
5. Check Coinbase API status if prices not updating

## Version History

### v1.0 (December 2025)
- Initial implementation
- 10 trading strategies
- $5000 virtual wallet
- Automated execution
- localStorage persistence
- Trade history and P/L tracking
- Win/loss statistics
- Timeframes: 5min, 15min, 1hr, 4hr, Day
- All USD pairs from Coinbase Advanced
