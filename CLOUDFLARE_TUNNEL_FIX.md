# Cloudflare Tunnel Fix - December 26, 2025

## Issue
The crypto tracking platform at `crypto.selenax.win` was returning 502 errors for all CSS and JavaScript static assets, causing the site to appear completely unstyled while HTML loaded correctly.

## Root Cause
1. **Multiple cloudflared processes running** - 4 simultaneous instances causing conflicts
   - PID 5648 (Service)
   - PID 15964 (Console)
   - PID 8272 (Console)
   - PID 14140 (Console)

2. **QUIC protocol connection failures** - Network/firewall blocking QUIC connections to Cloudflare edge servers
   - Error: `Failed to dial a quic connection error="failed to dial to edge with quic: timeout: no recent network activity"`
   - Multiple edge IPs failing: 198.41.200.63, 198.41.200.193, 198.41.200.23, 198.41.200.233

## Solution Applied

### Step 1: Kill Conflicting Processes
```bash
taskkill //F //IM cloudflared.exe
```
- Successfully terminated 3 console processes
- 1 service process (PID 5648) remained but didn't interfere

### Step 2: Restart Tunnel with HTTP/2 Protocol
```bash
cd "C:\Users\Selena"
cloudflared tunnel --protocol http2 run crypto-gems
```

**Result:** Tunnel successfully connected using HTTP/2 instead of QUIC
- Connection 1: `f4b16561-6244-405f-9d48-c68a4e30537f` to `198.41.192.47` (dfw01)
- Connection 2: `ff0a6cef-fd15-46a6-badb-3be59912b4f8` to `198.41.192.67` (dfw01)

## Configuration Details

### Tunnel Configuration File
**Path:** `C:\Users\Selena\.cloudflared\config.yml`

```yaml
tunnel: 0a2ead01-307c-4bc4-8cb0-ceac2a06e89a
credentials-file: C:\Users\Selena\.cloudflared\0a2ead01-307c-4bc4-8cb0-ceac2a06e89a.json

ingress:
  - hostname: crypto.selenax.win
    service: http://localhost:3002
  - service: http_status:404
```

### Credentials File
**Path:** `C:\Users\Selena\.cloudflared\0a2ead01-307c-4bc4-8cb0-ceac2a06e89a.json`

### Tunnel Details
- **Tunnel ID:** `0a2ead01-307c-4bc4-8cb0-ceac2a06e89a`
- **Tunnel Name:** `crypto-gems`
- **Hostname:** `crypto.selenax.win`
- **Local Service:** `http://localhost:3002`
- **Protocol:** `HTTP/2` (forced via `--protocol http2` flag)
- **Version:** cloudflared 2025.8.0

### Next.js Dev Server
- **Port:** 3002
- **Process ID:** 3884
- **Listening on:** `0.0.0.0:3002` (IPv4) and `[::]:3002` (IPv6)
- **Project Path:** `C:\Users\Selena\Desktop\crypto-gems-platform`

## Verification

### Successful Tests
1. **Main page:** `https://crypto.selenax.win` → HTTP 200 OK
2. **CSS assets:** `https://crypto.selenax.win/_next/static/css/app/layout.css` → HTTP 200 OK (77,704 bytes)
3. **All static assets** under `/_next/static/` now load correctly

### Status
✅ **RESOLVED** - Site is now fully functional with all styling and scripts loading correctly

## Notes
- The `--protocol http2` flag is required due to QUIC being blocked
- Tunnel is running in background and will persist until manually stopped
- To restart tunnel: `cloudflared tunnel --protocol http2 run crypto-gems`
- To stop tunnel: `taskkill //F //IM cloudflared.exe` (or find PID with `tasklist | findstr cloudflared`)

## Related Files Modified During Session

### API Endpoint Fix #1 - Bitcoin Cycle Data (Prior to tunnel fix)
**File:** `apps/web/src/app/api/market/historical/route.ts`
- Switched from Coinbase (300-candle limit) to CoinGecko as primary data source
- Reduced timeout from 10s to 5s for faster failure
- Supports long-term historical data without API key

### API Endpoint Fix #2 - Stablecoin Support
**File:** `apps/web/src/app/api/market/historical/route.ts` (lines 100-115, 27-47)
**Issue:** Console errors "Failed to fetch USDCUSDT: 500" and "Failed to fetch FDUSDUSDT: 500"
**Root Cause:** Stablecoin symbols weren't mapped to CoinGecko IDs, defaulting to 'bitcoin'

**Changes Made:**
```typescript
// Added to CoinGecko mapping (line 111-114):
'USDCUSDT': 'usd-coin',
'DAIUSDT': 'dai',
'FDUSDUSDT': 'first-digital-usd',

// Added to CoinCap fallback mapping (line 28-31):
if (symbol === 'USDCUSDT') return 'usd-coin'
if (symbol === 'DAIUSDT') return 'dai'
if (symbol === 'FDUSDUSDT') return 'first-digital-usd'
```

**Verification:**
- ✅ USDCUSDT endpoint: Returns ~$1.00 price with volume data
- ✅ FDUSDUSDT endpoint: Returns ~$1.00 price with volume data
- ✅ DAIUSDT endpoint: Returns ~$1.00 price with volume data

**Affected Component:** `apps/web/src/components/StablecoinVolumeChart.tsx`

### UI Enhancement (Prior to tunnel fix)
**File:** `apps/web/src/components/BitcoinCycleChart.tsx`
- Added visual highlighting for current cycle phase (lines 166-207)
- Shows "← Current" indicator for active phase
- Current cycle: Cycle 4, Bull Run Start phase (42.2% progress)

---

## Future Deployment Notes

### VPS Infrastructure
**Provider:** Hostinger VPS
**Current Usage:** Running "aeye trading command center"
**Feature:** "Go Live" tab functionality

### Potential Task
**Question:** Can we upload/deploy crypto.selenax.win site to the same Hostinger VPS?

**Current Setup:**
- Site runs locally on port 3002
- Cloudflare tunnel exposes it publicly at crypto.selenax.win
- Dev server (Next.js)

**Considerations for VPS Deployment:**
- Would need to build production version (`pnpm build`)
- Set up proper Node.js environment on VPS
- Configure reverse proxy (nginx/Apache) or run Next.js standalone
- May be able to share VPS resources with existing aeye trading command center
- Could eliminate need for local dev server + tunnel setup
- Would need to ensure VPS has sufficient resources for both applications

**Next Steps:** Evaluate VPS specs and deployment strategy in future session
