# Advanced Trading Platform

Standalone cryptocurrency trading platform with live paper trading, automated backtesting, and professional technical indicators.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Run development server on port 3012
npm run dev

# Build for production
npm run build

# Run production server
npm start
```

## 🌐 Access

- **Development**: http://localhost:3012
- **Production**: http://localhost:3012 (after build)

## 📊 Features

### Live Paper Trading & Backtesting
- $5000 virtual wallet with reset capability
- Automated strategy execution based on technical indicators
- Real-time position and trade tracking
- Win/loss statistics and P/L calculations
- localStorage persistence (no login required)

### Trading Strategies (10 Total)

**Buy Signals (5):**
1. RSI Oversold - Buy when RSI < 30
2. MACD Bullish Cross - Buy when MACD crosses above signal
3. BB Lower Band - Buy at lower Bollinger Band
4. Golden Cross - Buy when EMA 50 crosses above EMA 200
5. Stochastic Oversold - Buy when %K < 20

**Sell Signals (5):**
1. RSI Overbought - Sell when RSI > 70
2. MACD Bearish Cross - Sell when MACD crosses below signal
3. BB Upper Band - Sell at upper Bollinger Band
4. Death Cross - Sell when EMA 50 crosses below EMA 200
5. Stochastic Overbought - Sell when %K > 80

### Technical Indicators (16 Total)

**Trend Indicators:**
- EMA (20, 50, 200 periods)
- SMA (50, 200 periods)
- ADX (Average Directional Index)

**Momentum Indicators:**
- RSI (Relative Strength Index)
- MACD (Moving Average Convergence Divergence)
- Stochastic Oscillator
- CCI (Commodity Channel Index)
- Williams %R

**Volatility Indicators:**
- Bollinger Bands
- ATR (Average True Range)

**Volume Indicators:**
- OBV (On Balance Volume)

### Drawing Tools
- Trendlines
- Horizontal support/resistance lines
- Vertical time markers
- Rectangles
- Fibonacci retracement levels

### Chart Features
- Real-time price updates from Coinbase Exchange API
- Multiple timeframes: 5min, 15min, 1hr, 4hr, Day
- All USD trading pairs from Coinbase Advanced
- Auto-fit chart data (~300 candles per timeframe)
- Trade markers showing buy/sell executions
- Customizable indicator colors and settings

### User Interface
- 3-column responsive layout
- Left sidebar: Pair selector, Drawing tools
- Center: Backtesting panel, Main chart
- Right sidebar: Technical indicators panel
- Glassmorphism design with smooth animations
- Dark mode optimized

## 🔧 Configuration

### Port Configuration
Default port: **3012**

To change the port, edit `package.json`:
```json
{
  "scripts": {
    "dev": "next dev -p YOUR_PORT",
    "start": "next start -p YOUR_PORT"
  }
}
```

### Trading Settings
All trading settings are configured via the UI:
- **Auto-Trade Toggle**: Enable/disable automated execution
- **Strategy Selection**: Enable/disable individual strategies
- **Position Size**: Adjust percentage of cash per trade (1-100%)
- **Timeframe**: Select chart timeframe
- **Trading Pair**: Choose from all USD pairs

### Data Persistence
All data is stored in browser localStorage:
- Wallet balance and positions
- Trade history
- Strategy settings
- Chart drawings
- Indicator configurations

To reset all data, click "Reset Wallet" in the backtesting panel.

## 📁 Project Structure

```
trading-platform/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Main trading page
│   │   ├── providers.tsx      # React Query provider
│   │   └── globals.css        # Global styles
│   ├── components/            # React components
│   │   ├── AdvancedChart.tsx  # Main chart component
│   │   ├── TradingPanel.tsx   # Backtesting control panel
│   │   ├── PairSelector.tsx   # Pair and timeframe selector
│   │   ├── IndicatorsPanel.tsx # Technical indicators panel
│   │   └── DrawingTools.tsx   # Chart drawing tools
│   ├── stores/                # Zustand state management
│   │   ├── chartStore.ts      # Chart state
│   │   └── tradingStore.ts    # Trading state
│   ├── lib/                   # Utilities and helpers
│   │   ├── coinbase.ts        # Coinbase API functions
│   │   └── indicators.ts      # Technical indicator calculations
│   ├── hooks/                 # React hooks
│   │   └── useTradeExecution.ts # Automated trade execution
│   └── types/                 # TypeScript types
│       └── trading.ts         # Trading type definitions
├── package.json               # Dependencies and scripts
├── tsconfig.json             # TypeScript configuration
├── tailwind.config.ts        # Tailwind CSS configuration
└── next.config.ts            # Next.js configuration
```

## 🔄 API Integration

### Coinbase Exchange API
- **Base URL**: `https://api.exchange.coinbase.com`
- **Rate Limits**: Free tier, no authentication required
- **Endpoints Used**:
  - `/products` - Fetch all trading pairs
  - `/products/{id}/candles` - Historical price data
  - `/products/{id}/ticker` - Latest price
- **Update Frequency**: 5-second intervals for live prices

### Data Flow
1. Fetch available USD pairs on mount
2. Fetch historical candles based on timeframe
3. Poll latest candle every 5 seconds
4. Calculate technical indicators
5. Detect trading signals
6. Execute trades automatically (if auto-trade enabled)
7. Update positions and P/L
8. Persist to localStorage

## 🎯 Usage Guide

### Getting Started
1. Start the server: `npm run dev`
2. Open http://localhost:3012
3. Select a trading pair (default: BTC-USD)
4. Choose a timeframe (default: 15min)
5. Enable desired strategies in the backtesting panel
6. Adjust position size (default: 10%)
7. Click "Auto-Trade ON" to start automated trading

### Managing Trades
- **View Positions**: Click "Open Positions" tab
- **View History**: Click "Recent Trades" tab
- **Monitor P/L**: Watch real-time unrealized/realized P/L
- **Reset Wallet**: Click "Reset Wallet" → Confirm

### Using Indicators
- Indicators auto-sync with enabled trading strategies
- Indicators marked "AUTO" are controlled by strategies
- Additional indicators can be toggled manually
- Customize colors and periods via expand menu
- Reset all indicators with "Reset" button

### Drawing on Chart
1. Select a drawing tool (Trendline, Horizontal, etc.)
2. Click once for horizontal/vertical lines
3. Click twice for trendlines, rectangles, fibonacci
4. Remove individual drawings with ✕ button
5. Clear all drawings with "Clear All" button

## 🔒 Security Note

This is a **paper trading** platform using virtual money. No real funds are involved. All trades are simulated for educational and testing purposes only.

## 📝 License

Private - Not for distribution

## 🆘 Support

For issues or questions, check:
1. Browser console for error messages
2. Verify localStorage is enabled
3. Clear cache if data corruption occurs
4. Reset wallet if state becomes inconsistent
5. Check Coinbase API status if prices not updating

## 📊 Performance

- Optimized chart rendering with lightweight-charts
- React Query caching for API responses
- Zustand for minimal re-renders
- Canvas-based indicators for smooth performance
- Handles 300+ candles without lag

---

**Version**: 1.0.0
**Port**: 3012
**Created**: December 2025
