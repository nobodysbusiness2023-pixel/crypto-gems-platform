# 🚀 API OPTIMIZATION PLAN - Performance Best Practices

## 📊 CURRENT STATE AUDIT

### Existing Endpoints (21 total)

**❌ Problematic (Geo-blocked/Rate Limited):**
- `/api/binance/*` - **ERROR 451** (Geo-blocked)
- `/api/coingecko/*` - **ERROR 429** (Rate limited)

**✅ Working:**
- `/api/coinbase/*` - Reliable, no auth required
- `/api/kraken/*` - Available
- `/api/coincap/*` - Available
- `/api/market/*` - Aggregated (partial)

---

## 🎯 OPTIMIZATION STRATEGY

### **1. DATA SOURCE PRIORITY (Fallback Chain)**

```
PRIMARY: Coinbase Advanced API
   ↓ (if fails)
SECONDARY: Kraken Public API
   ↓ (if fails)
TERTIARY: CoinCap API
   ↓ (if fails)
FALLBACK: Cached data (stale but available)
```

**Why Coinbase Primary?**
- ✅ No authentication required
- ✅ No geo-blocking
- ✅ High rate limits (10 requests/second)
- ✅ Real-time WebSocket available
- ✅ Already integrated

---

### **2. CACHE OPTIMIZATION**

**Current TTL Values** (from cache.ts):
```typescript
PRICE: 10000ms      // 10s
TRENDS: 60000ms     // 1m
SENTIMENT: 180000ms // 3m
GEMS: 300000ms      // 5m
WHALES: 45000ms     // 45s
HISTORICAL: 300000ms // 5m
```

**Optimized TTL Values** (based on data volatility):
```typescript
TICKER_FAST: 5000ms       // 5s  - Real-time prices
TICKER_SLOW: 30000ms      // 30s - Less volatile pairs
MARKET_CAP: 60000ms       // 1m  - Market data
TRENDING: 120000ms        // 2m  - Trending coins
SENTIMENT: 300000ms       // 5m  - Fear/Greed, BTC 200d
GEMS: 600000ms            // 10m - Gem scores (expensive)
HISTORICAL: 3600000ms     // 1h  - Historical data (static)
```

---

### **3. REQUEST DEDUPLICATION**

**Problem:** Multiple components calling same endpoint simultaneously

**Solution:** In-flight request tracking
```typescript
const inflightRequests = new Map<string, Promise<any>>()

async function dedupedFetch(key: string, fetcher: () => Promise<any>) {
  if (inflightRequests.has(key)) {
    return inflightRequests.get(key)!
  }

  const promise = fetcher().finally(() => {
    inflightRequests.delete(key)
  })

  inflightRequests.set(key, promise)
  return promise
}
```

---

### **4. DATA SHARING BETWEEN ENDPOINTS**

**Current Problem:** Each endpoint calls CoinGecko separately

**Solution:** Shared data layer
```typescript
// Single call for top 100 coins
const topCoins = await fetchOnce('/coins/markets?per_page=100')

// Share across endpoints:
- /market/gems → uses topCoins
- /market/whales → uses topCoins
- /market/trends → uses topCoins
- /market/sentiment → uses topCoins[0] (BTC)
```

**Savings:** 4 API calls → 1 API call (75% reduction)

---

### **5. CIRCUIT BREAKER PATTERN**

```typescript
interface CircuitState {
  failures: number
  lastFailure: number
  state: 'CLOSED' | 'OPEN' | 'HALF_OPEN'
}

// Stop calling failing APIs temporarily
const circuits = new Map<string, CircuitState>()

// If API fails 3 times in 60s, stop calling for 5 minutes
```

---

### **6. ENDPOINT-SPECIFIC OPTIMIZATIONS**

#### **/api/market/whales** (Pump & Dump Catcher)
**Current:** Binance (blocked 451)
**New:** Coinbase Advanced
```typescript
Primary: Coinbase /products/stats (500+ pairs)
Fallback: CoinCap /assets (2000+ coins)
Cache: 30s (fast-moving data)
```

#### **/api/market/price**
**Current:** Binance + Coinbase
**New:** Coinbase only
```typescript
Primary: Coinbase /products/stats
Cache: 5s (real-time)
Batch: Group multiple symbols
```

#### **/api/market/trends**
**Current:** CoinGecko (rate limited)
**New:** Multi-source aggregation
```typescript
Primary: Coinbase /products/stats (volume sorted)
Secondary: CoinCap /assets (market cap sorted)
Cache: 2m
```

#### **/api/market/sentiment**
**Current:** CoinGecko + Binance + Alternative.me
**New:** CoinGecko + Alternative.me
```typescript
Remove: Binance BTC ticker (blocked)
Use: Coinbase BTC-USD instead
Cache: 5m (slow-changing)
```

#### **/api/market/gems**
**Current:** CoinGecko
**Keep:** CoinGecko (most complete data)
```typescript
Cache: 10m (expensive calculation)
Fallback: Return stale data if API fails
```

#### **/api/market/historical**
**Current:** Binance klines (blocked)
**New:** Coinbase candles
```typescript
Primary: Coinbase /products/{id}/candles
Fallback: CoinCap /assets/{id}/history
Cache: 1h (historical data rarely changes)
```

---

### **7. PERFORMANCE METRICS**

**Target Benchmarks:**
- Response time: <100ms (cached)
- Response time: <500ms (fresh data)
- Uptime: >99% (with fallbacks)
- Rate limit errors: <1%

**Monitoring:**
```typescript
const metrics = {
  cacheHits: 0,
  cacheMisses: 0,
  apiCalls: new Map<string, number>(),
  errors: new Map<string, number>(),
  responseTime: new Map<string, number[]>()
}
```

---

### **8. IMPLEMENTATION PRIORITY**

**Phase 1: Critical Fixes** ✅ COMPLETED
1. ✅ Fix /market/whales (Binance → Coinbase) - DONE
2. ✅ Fix /market/sentiment (remove Binance BTC) - DONE
3. ✅ Fix /market/historical (Binance → Coinbase) - DONE
4. ✅ Optimize cache TTL values - DONE
5. ✅ Add getStale() method for graceful degradation - DONE

**Phase 2: Optimization** (Next)
4. Implement request deduplication
5. Add fallback chains
6. Optimize TTL values

**Phase 3: Advanced** (Future)
7. Circuit breaker pattern
8. Shared data layer
9. Performance monitoring

---

## 📈 EXPECTED IMPROVEMENTS

**Before Optimization:**
- API calls: ~50-100 per page load
- Response time: 1-3 seconds
- Error rate: 20-30% (blocked/rate limited)
- Cache hit rate: ~40%

**After Optimization:**
- API calls: ~10-20 per page load (80% reduction)
- Response time: 100-500ms (75% faster)
- Error rate: <5% (with fallbacks)
- Cache hit rate: ~85%

---

## 🔧 QUICK WINS (Immediate)

1. **Switch Binance → Coinbase** (fixes 451 errors)
2. **Increase cache TTL** for slow-changing data
3. **Add stale-while-revalidate** (always return something)
4. **Remove unused proxy endpoints** (cleanup)

---

## ✅ SUCCESS CRITERIA

- [ ] Zero 451 errors (no geo-blocking)
- [ ] <5% 429 errors (minimal rate limiting)
- [ ] <500ms average response time
- [ ] >95% cache hit rate
- [ ] All endpoints have fallbacks
- [ ] Pump & Dump Catcher shows live data

---

**Next Steps:** Implement Phase 1 critical fixes
