# ⚡ CONTINUATION NOTES - API MIGRATION

## 🚨 URGENT - RESUME FROM HERE

**Context:** Moving ALL third-party API calls to backend with caching.
**Status:** 4/25 components done, 21 remaining
**Time Constraint:** Working quickly to complete as many as possible

---

## ✅ ALREADY COMPLETED (DO NOT REDO)

### Backend (100% Complete)
- `/lib/cache.ts`
- `/api/market/price/route.ts`
- `/api/market/trends/route.ts`
- `/api/market/sentiment/route.ts`
- `/api/market/gems/route.ts`
- `/api/market/whales/route.ts`
- `/api/market/historical/route.ts`

### Frontend (4 components)
- `GemsList.tsx`
- `PumpDumpCatcher.tsx`
- `TrendingCoins.tsx`
- `FearGreedIndex.tsx`

---

## 🔴 PRIORITY 1: HOMEPAGE COMPONENTS (CRITICAL)

### Watchlist.tsx
**Location:** `apps/web/src/components/Watchlist.tsx`
**Current:** Calls `/api/binance/ticker/24hr`
**Change to:** `/api/market/price?source=binance`
**Search for:** `queryKey: ['watchlist-prices'`
**Replace:**
```typescript
// OLD
const response = await fetch('/api/binance/ticker/24hr')

// NEW
const response = await fetch('/api/market/price?source=binance')
const data = await response.json()
const tickers = data.binance
```
**TTL:** Change to `staleTime: 10000, refetchInterval: 10000`

### MarketStats.tsx
**Location:** `apps/web/src/components/MarketStats.tsx`
**Current:** Calls `/api/coingecko/global`
**Change to:** `/api/market/sentiment`
**Search for:** `queryKey: ['market-stats'`
**Replace:**
```typescript
// OLD
const response = await fetch('/api/coingecko/global')

// NEW
const response = await fetch('/api/market/sentiment')
const data = await response.json()
const global = data.global
```
**TTL:** `staleTime: 180000, refetchInterval: 180000`

### BullBearIndicator.tsx
**Location:** `apps/web/src/components/BullBearIndicator.tsx`
**Current:** Calls `/api/coingecko/coins/bitcoin/market_chart` AND `https://api.alternative.me/fng/`
**Change to:** `/api/market/sentiment` (gets BOTH)
**Replace BOTH queries with ONE:**
```typescript
const { data: sentimentData } = useQuery({
  queryKey: ['market-sentiment'],
  queryFn: async () => {
    const response = await fetch('/api/market/sentiment')
    return await response.json()
  },
  staleTime: 180000,
  refetchInterval: 180000,
})

const btc200d = sentimentData?.btc200d
const fearGreed = sentimentData?.fearGreed
```

### AltCoinMeter.tsx
**Location:** `apps/web/src/components/AltCoinMeter.tsx`
**Current:** Calls `/api/coingecko/global`
**Change to:** `/api/market/sentiment`
**Same as MarketStats** - use `data.global`

---

## 🟡 PRIORITY 2: CYCLE COMPONENTS

### CycleStats.tsx
**Location:** `apps/web/src/components/CycleStats.tsx`
**Current:** `/api/binance/klines?symbol=BTCUSDT&interval=1d&startTime=X&endTime=Y&limit=1000`
**Change to:** `/api/market/historical?symbol=BTCUSDT&interval=1d&limit=1000&startTime=X&endTime=Y`
**Replace:**
```typescript
// OLD
const response = await fetch(`/api/binance/klines?symbol=BTCUSDT&interval=1d&startTime=${start}&endTime=${now}&limit=1000`)
const klines = await response.json()

// NEW
const response = await fetch(`/api/market/historical?symbol=BTCUSDT&interval=1d&limit=1000&startTime=${start}&endTime=${now}`)
const result = await response.json()
const klines = result.data.map((d: any) => [
  d.timestamp, d.open, d.high, d.low, d.close, d.volume, d.closeTime, d.quoteVolume, d.trades
])
```

### DrawdownChart.tsx
**Location:** `apps/web/src/components/DrawdownChart.tsx`
**Current:** `/api/binance/klines?symbol=BTCUSDT&interval=3d...`
**Change to:** `/api/market/historical?symbol=BTCUSDT&interval=3d&limit=1000&startTime=X&endTime=Y`
**Same transformation as CycleStats**

### BitcoinCycleChart.tsx
**Location:** `apps/web/src/components/BitcoinCycleChart.tsx`
**Current:** `/api/coingecko/coins/bitcoin/market_chart?vs_currency=usd&days=max`
**Change to:** `/api/market/historical?symbol=BTCUSDT&interval=1d&limit=1000`
**Note:** Switch from CoinGecko to Binance data

### RegimeTimeline.tsx
**Location:** `apps/web/src/components/RegimeTimeline.tsx`
**Current:** `/api/binance/klines` with dynamic interval
**Change to:** `/api/market/historical?symbol=BTCUSDT&interval=${interval}&limit=${limit}`

---

## 🟢 PRIORITY 3: SCANNER/MOVERS

### ScanResults.tsx
**Location:** `apps/web/src/components/ScanResults.tsx`
**Current:** `/api/coinbase/products/stats`
**Change to:** `/api/market/trends?type=movers`
**Replace:** `const products = data.coinbase`

### MoversGrid.tsx
**Same as ScanResults**

### WinnersLosers.tsx
**Same as ScanResults**

### MarketBreadth.tsx
**Location:** `apps/web/src/components/MarketBreadth.tsx`
**Current:** `/api/coingecko/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=250...`
**Change to:** `/api/market/trends?type=breadth&limit=250`
**Replace:** `const markets = data.marketCap`

### SignalFeed.tsx
**Current:** `/api/coingecko/coins/markets?vs_currency=usd&order=volume_desc&per_page=100...`
**Change to:** `/api/market/trends?type=trending&limit=100`
**Replace:** `const coins = data.volume`

---

## 🔵 PRIORITY 4: SPECIALIZED

### HotCoinIndicator.tsx
**Complex - uses 3 APIs:**
1. CoinGecko → `/api/market/sentiment` for coin details
2. Binance → `/api/market/price?symbol=X` for ticker
3. DexScreener → Keep direct (non-crypto-price data)

### StablecoinPulse.tsx
**Uses 2 APIs:**
1. Binance ticker → `/api/market/price?source=binance`
2. CoinGecko markets → `/api/market/sentiment` (global.data)

### StablecoinRiskIndicator.tsx
**Current:** `/api/binance/ticker/24hr`
**Change to:** `/api/market/price?source=binance`

### WhaleAlert.tsx
**Current:** Unknown (need to check component)
**Change to:** `/api/market/whales`

---

## 🔧 QUICK FIND & REPLACE PATTERNS

### Pattern 1: Binance Ticker
```bash
FIND: /api/binance/ticker/24hr
REPLACE: /api/market/price?source=binance
THEN: const tickers = data.binance
```

### Pattern 2: Coinbase Products
```bash
FIND: /api/coinbase/products/stats
REPLACE: /api/market/trends?type=movers
THEN: const products = data.coinbase
```

### Pattern 3: CoinGecko Global
```bash
FIND: /api/coingecko/global
REPLACE: /api/market/sentiment
THEN: const global = data.global
```

### Pattern 4: Binance Klines
```bash
FIND: /api/binance/klines
REPLACE: /api/market/historical
THEN: const klines = result.data.map(transform)
```

### Pattern 5: Alternative.me
```bash
FIND: https://api.alternative.me/fng/
REPLACE: /api/market/sentiment
THEN: const fearGreed = data.fearGreed
```

---

## ✅ VERIFICATION CHECKLIST

After updating each component:
1. Check Network tab - ZERO external API calls
2. Verify data displays correctly
3. Check console - no errors
4. Test refresh - should be instant
5. Change queryKey to 'market-*' prefix

---

## 📝 COMPLETION STATUS TRACKING

**Homepage:** [ ] Watchlist [ ] MarketStats [ ] BullBear [ ] AltCoin
**Cycles:** [ ] CycleStats [ ] Drawdown [ ] BitcoinCycle [ ] RegimeTimeline
**Scanner:** [ ] ScanResults [ ] Movers [ ] Winners [ ] Breadth [ ] Signals
**Special:** [ ] HotCoin [ ] StablePulse [ ] StableRisk [ ] WhaleAlert

---

## 🚀 RESUME COMMAND

When resuming, say:
"Continue API migration from CONTINUATION_NOTES.md - start with Priority 1 homepage components"

All backend endpoints are ready and working. Just need to update frontend components to use them.
