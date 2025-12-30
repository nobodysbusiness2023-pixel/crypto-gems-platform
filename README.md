# 💎 Crypto Gems Platform

AI-Powered Crypto Trading Analytics Platform - Discover gems, track trends, and make informed trading decisions.

## 🚀 Features Implemented

### ✅ Phase 0 Complete (MVP v1)

1. **Live Price Ticker**
   - Real-time scrolling ticker showing top 20 cryptocurrencies
   - Live prices with 24h price changes
   - Auto-refreshes every 30 seconds

2. **Trending Coins Dashboard**
   - Shows top 10 trending cryptocurrencies from CoinGecko
   - Rankings, scores, and market data
   - Updates every minute

3. **💎 Gem Detector**
   - AI-powered gem scoring algorithm
   - Multi-chain support (Ethereum, Solana, Base, BSC)
   - DEX pair analysis from DexScreener
   - Scoring based on:
     - Volume (24h trading volume)
     - Liquidity (pool depth)
     - Price momentum (24h change)
     - Age (early detection of new tokens)
   - Risk assessment (LOW/MEDIUM/HIGH)
   - Transparent scoring breakdown with reasons

4. **🎖️ TCC War Academy** (NEW!)
   - **Interactive learning platform** for trading indicators
   - **16 Total Lessons**: 4 FREE + 12 ELITE PREMIUM
   - **FREE Base Indicators**:
     - RSI (Relative Strength Index)
     - MACD (Moving Average Convergence Divergence)
     - MA (Moving Average)
     - Triple MA (Three Moving Averages)
   - **ELITE MASTER PACKAGE ($29.99)**:
     - Bollinger Bands
     - Stochastic Oscillator
     - Fibonacci Retracements
     - Volume Analysis
     - ATR (Average True Range)
     - OBV (On Balance Volume)
     - Ichimoku Cloud
     - VWAP (Volume Weighted Average Price)
     - Basic Candlesticks (Chart Reading)
     - Support & Resistance (Chart Reading)
     - Chart Patterns (Chart Reading)
     - **⚔️ Trading Techniques (Long/Short) - GOD TIER 👑**
   - **Kid-friendly lessons** - Easy to understand with fun analogies
   - **10-question exams** per lesson with confetti animations
   - **War Badge system** - Earn ranks: Recruit → Lieutenant ⭐ → Captain ⭐⭐ → General ⭐⭐⭐⭐ → **GOD TIER 👑✨💎**
   - **Progress tracking** with localStorage
   - **12 Exclusive Master Badges** (including 1 GOD TIER badge!)
   - **Stripe payment integration** (placeholder ready)

5. **📰 Live News Feed**
   - Real-time crypto news from CryptoCompare
   - Sentiment indicators
   - Category tags and source attribution
   - Updates every 2 minutes

6. **💬 Tawk.to AI Chatbot**
   - Integrated live chat support
   - AI-powered trader assistance
   - Ready for customer support

7. **🎨 Beautiful UI**
   - Dark theme with glassmorphism effects
   - Responsive design (mobile, tablet, desktop)
   - Gradient text and modern aesthetics
   - Smooth animations and loading states
   - Premium sales page with irresistible offer design

## 🛠️ Tech Stack

### Frontend
- **Next.js 15** - React framework with App Router
- **TailwindCSS** - Utility-first CSS
- **TypeScript** - Type safety
- **React Query** - Data fetching and caching
- **Zustand** - State management

### APIs & Data Sources
- **CoinGecko API** - Market data, trending coins, coin details
- **CryptoCompare API** - News feed, social stats
- **DexScreener API** - DEX pairs, liquidity, volume data
- **Binance WebSocket** - (Ready for Phase 1 - real-time price updates)

### Future Backend (Phase 1+)
- **Node.js WebSocket Service** - Real-time data streaming
- **PostgreSQL + Prisma** - User data, watchlists, theses
- **Redis** - Caching and pub/sub

## 📁 Project Structure

```
crypto-gems-platform/
├── apps/
│   └── web/                 # Next.js frontend
│       ├── src/
│       │   ├── app/         # App router pages
│       │   ├── components/  # React components
│       │   ├── lib/         # API clients and utilities
│       │   ├── hooks/       # Custom React hooks
│       │   └── types/       # TypeScript types
│       └── public/          # Static assets
├── packages/
│   ├── db/                  # Database schemas (Phase 1+)
│   └── shared/              # Shared types and utilities
└── services/
    └── stream/              # WebSocket service (Phase 1+)
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ installed
- npm or pnpm installed

### Installation

```bash
# Navigate to the web app
cd apps/web

# Install dependencies
npm install

# Start development server
npm run dev
```

### Access the App
Open your browser to **http://localhost:3000**

## 🔑 Environment Variables (Optional)

Create `apps/web/.env.local`:

```env
# Tawk.to Chat (optional)
NEXT_PUBLIC_TAWK_PROPERTY_ID=your_property_id
NEXT_PUBLIC_TAWK_WIDGET_ID=your_widget_id

# Supabase (for Phase 1+ user features)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key

# WebSocket Service (Phase 1+)
NEXT_PUBLIC_WS_URL=ws://localhost:3001
```

## 📊 Gem Scoring Algorithm

The platform uses a proprietary scoring algorithm (0-100 points):

- **Volume Score (0-30)**: Based on 24h trading volume
- **Liquidity Score (0-30)**: Based on pool liquidity depth
- **Price Change Score (0-25)**: Based on 24h price momentum
- **Age Score (0-15)**: Bonus for newly listed tokens

**Risk Assessment**:
- HIGH: Low liquidity (< $50K) - potential rug risk
- MEDIUM: Moderate liquidity and volume
- LOW: High liquidity (> $200K) + strong volume

## 🎯 Roadmap

### Phase 1: Live Charts (Next)
- Interactive TradingView charts for any coin
- Multiple timeframes (1m, 5m, 1h, 1d, etc.)
- Technical indicators
- Volume analysis

### Phase 2: Advanced Features
- User authentication (Supabase)
- Personal watchlists
- Thesis builder - track your research and predictions
- Custom alerts (price, volume, liquidity)
- Portfolio tracking

### Phase 3: Smart Money Tracking
- On-chain wallet analysis
- Whale movement tracking
- Smart money clustering
- Accumulation vs distribution signals

### Phase 4: Advanced Analytics
- Pattern recognition (breakouts, reversals)
- AI-powered prediction models
- Backtesting framework
- Community sentiment analysis

## 📝 API Rate Limits

**CoinGecko Free Tier**:
- 50 calls/minute
- ~1000-1500 calls/day

**CryptoCompare**:
- 100,000 calls/month (free)

**DexScreener**:
- No official rate limit (be respectful)

## 🤝 Contributing

Built by Claude and Codex AI agents in collaboration.

## 📄 License

Private project for Selena.

---

**Status**: ✅ MVP v1 Live - Ready for testing!
**Access**: http://localhost:3000
**Next**: Add interactive charts and user authentication
