# API Migration Guide - Frontend to Backend Aggregation

## ✅ Completed Migrations

### Backend Infrastructure
- ✅ `/lib/cache.ts` - Tiered caching system with TTL and background refresh
- ✅ `/api/market/price` - Price & volume data (10s TTL)
- ✅ `/api/market/trends` - Trending coins, market breadth (45s TTL)
- ✅ `/api/market/sentiment` - Fear & Greed, bull/bear signals (3min TTL)
- ✅ `/api/market/gems` - Gem scoring (3min TTL)
- ✅ `/api/market/whales` - Pump/dump detection, whale activity (45s TTL)
- ✅ `/api/market/historical` - BTC klines, historical data (5min TTL)

### Frontend Components
- ✅ `GemsList.tsx` - Now uses `/api/market/gems`
- ✅ `PumpDumpCatcher.tsx` - Now uses `/api/market/whales`
- ✅ `TrendingCoins.tsx` - Now uses `/api/market/trends`

## 🔄 Remaining Migrations

### Priority 1: Homepage Components (Most Critical)

#### FearGreedIndex.tsx
**Current:** Directly calls `https://api.alternative.me/fng/`
**Change to:** `/api/market/sentiment`
**TTL:** 3 minutes
**Code change:**
```typescript
// BEFORE
const response = await fetch('https://api.alternative.me/fng/')

// AFTER
const response = await fetch('/api/market/sentiment')
const data = await response.json()
const fearGreed = data.fearGreed
```

#### Watchlist.tsx
**Current:** Calls `/api/binance/ticker/24hr`
**Change to:** `/api/market/price?source=binance`
**TTL:** 10 seconds
**Code change:**
```typescript
// BEFORE
const response = await fetch('/api/binance/ticker/24hr')

// AFTER
const response = await fetch('/api/market/price?source=binance')
const data = await response.json()
const tickers = data.binance
```

#### MarketStats.tsx
**Current:** Calls `/api/coingecko/global`
**Change to:** `/api/market/sentiment`
**TTL:** 3 minutes
**Code change:**
```typescript
// BEFORE
const response = await fetch('/api/coingecko/global')

// AFTER
const response = await fetch('/api/market/sentiment')
const data = await response.json()
const global = data.global
```

#### BullBearIndicator.tsx
**Current:** Calls `/api/coingecko/coins/bitcoin/market_chart` and Alternative.me
**Change to:** `/api/market/sentiment`
**TTL:** 3 minutes
**Code change:**
```typescript
// BEFORE
const btcRes = await fetch('/api/coingecko/coins/bitcoin/market_chart?vs_currency=usd&days=200')
const fngRes = await fetch('https://api.alternative.me/fng/')

// AFTER
const response = await fetch('/api/market/sentiment')
const data = await response.json()
const btc200d = data.btc200d
const fearGreed = data.fearGreed
```

#### AltCoinMeter.tsx
**Current:** Calls `/api/coingecko/global`
**Change to:** `/api/market/sentiment`
**TTL:** 3 minutes
**Code change:**
```typescript
// BEFORE
const response = await fetch('/api/coingecko/global')

// AFTER
const response = await fetch('/api/market/sentiment')
const data = await response.json()
const global = data.global
```

### Priority 2: Cycle/Historical Components

#### CycleStats.tsx
**Current:** Calls `/api/binance/klines?symbol=BTCUSDT&interval=1d...`
**Change to:** `/api/market/historical?symbol=BTCUSDT&interval=1d&limit=1000`
**TTL:** 5 minutes
**Code change:**
```typescript
// BEFORE
const response = await fetch(`/api/binance/klines?symbol=BTCUSDT&interval=1d&startTime=${start}&endTime=${now}&limit=1000`)

// AFTER
const response = await fetch(`/api/market/historical?symbol=BTCUSDT&interval=1d&limit=1000&startTime=${start}&endTime=${now}`)
const result = await response.json()
const klines = result.data
```

#### DrawdownChart.tsx
**Current:** Calls `/api/binance/klines?symbol=BTCUSDT&interval=3d...`
**Change to:** `/api/market/historical?symbol=BTCUSDT&interval=3d&limit=1000`
**TTL:** 5 minutes
**Code change:**
```typescript
// BEFORE
const response = await fetch(`/api/binance/klines?symbol=BTCUSDT&interval=3d&startTime=${start}&endTime=${now}&limit=1000`)

// AFTER
const response = await fetch(`/api/market/historical?symbol=BTCUSDT&interval=3d&limit=1000&startTime=${start}&endTime=${now}`)
const result = await response.json()
const klines = result.data
```

#### BitcoinCycleChart.tsx
**Current:** Calls `/api/coingecko/coins/bitcoin/market_chart?vs_currency=usd&days=max`
**Change to:** `/api/market/historical?symbol=BTCUSDT&interval=1d&limit=1000`
**TTL:** 5 minutes
**Note:** May need to adjust to use Binance data instead of CoinGecko

#### RegimeTimeline.tsx
**Current:** Calls `/api/binance/klines` with dynamic intervals
**Change to:** `/api/market/historical?symbol=BTCUSDT&interval={interval}&limit={limit}`
**TTL:** 5 minutes

### Priority 3: Scanner & Movers

#### ScanResults.tsx / MoversGrid.tsx / WinnersLosers.tsx
**Current:** Call `/api/coinbase/products/stats`
**Change to:** `/api/market/trends?type=movers`
**TTL:** 45 seconds
**Code change:**
```typescript
// BEFORE
const response = await fetch('/api/coinbase/products/stats')

// AFTER
const response = await fetch('/api/market/trends?type=movers')
const data = await response.json()
const products = data.coinbase
```

#### MarketBreadth.tsx / SignalFeed.tsx
**Current:** Call `/api/coingecko/coins/markets`
**Change to:** `/api/market/trends?type=breadth`
**TTL:** 45 seconds
**Code change:**
```typescript
// BEFORE
const response = await fetch('/api/coingecko/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=250...')

// AFTER
const response = await fetch('/api/market/trends?type=breadth&limit=250')
const data = await response.json()
const markets = data.marketCap
```

### Priority 4: Specialized Components

#### HotCoinIndicator.tsx
**Current:** Calls Binance, CoinGecko, DexScreener separately
**Change to:** Multiple endpoints - `/api/market/price`, `/api/market/sentiment`, DexScreener (keep direct for now)
**Note:** Reduce API calls by 2/3

#### StablecoinPulse.tsx / StablecoinRiskIndicator.tsx
**Current:** Call `/api/binance/ticker/24hr` and `/api/coingecko/coins/markets`
**Change to:** `/api/market/price?source=binance` and `/api/market/sentiment`
**TTL:** Mixed (10s for price, 3min for sentiment)

#### WhaleAlert.tsx
**Current:** Likely calls external whale tracking API
**Change to:** `/api/market/whales`
**TTL:** 45 seconds

#### GasTracker.tsx
**Current:** Calls `https://api.etherscan.io/api?module=gastracker...`
**Change to:** Keep direct for now (not crypto price data)
**Note:** Could create `/api/gas` endpoint later if needed

## 📋 Migration Checklist

### For Each Component:
1. ✅ Identify current API call(s)
2. ✅ Determine appropriate aggregated endpoint
3. ✅ Update queryKey to use 'market-*' prefix
4. ✅ Change fetch URL to internal endpoint
5. ✅ Adjust data transformation logic if needed
6. ✅ Update staleTime/refetchInterval to match TTL
7. ✅ Test component rendering
8. ✅ Verify data accuracy
9. ✅ Verify no external API calls in Network tab

### Testing Procedure:
1. Open DevTools Network tab
2. Clear cache and hard reload
3. Filter for external domains (alternative.me, binance.com, coingecko.com, etc.)
4. Verify ZERO external API calls appear
5. Check internal `/api/market/*` calls are working
6. Verify caching is working (subsequent loads should be instant)
7. Check graceful degradation (stop dev server, check stale data served)

## 🔍 Review Checklist (3 Times)

### Review 1: Code Changes
- [ ] All imports updated correctly
- [ ] No typos in endpoint URLs
- [ ] Query keys updated to avoid conflicts
- [ ] TTL values match backend configuration
- [ ] Data transformation logic adapted correctly

### Review 2: Functionality
- [ ] Components render without errors
- [ ] Data displays correctly
- [ ] Loading states work properly
- [ ] Refresh intervals work as expected
- [ ] Sorting/filtering still works

### Review 3: Performance & Network
- [ ] No external API calls in Network tab
- [ ] Internal endpoints return quickly (<100ms first call)
- [ ] Cached responses are instant (<10ms)
- [ ] Background refresh works silently
- [ ] Graceful degradation works (stale data served on failure)
- [ ] Page load time improved significantly

## ⚠️ Critical Notes

1. **DO NOT REMOVE DATA SOURCES** - All external APIs still used, just proxied through backend
2. **DO NOT CHANGE UI/UX** - Only update data fetching, not rendering
3. **TEST THOROUGHLY** - Each component must be tested after migration
4. **VERIFY CACHING** - Check backend cache is working correctly
5. **MONITOR ERRORS** - Check console for any API errors or data transformation issues

## 🎯 Expected Outcomes

- **Frontend**: ZERO direct external API calls
- **Backend**: ALL external calls with proper caching
- **Performance**: 50-80% faster page load
- **Reliability**: Graceful degradation if APIs fail
- **UX**: Instant data display from cache
