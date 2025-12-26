# Issues to Fix - December 18, 2025

## 1. New Indicators Not Showing
**Problem:** Added 5 new indicators (ADX, ATR, OBV, CCI, Williams %R) but they're not appearing in the right panel.

**Files Modified:**
- `apps/web/src/lib/indicators.ts` - Added new indicator types and calculation functions
- `apps/web/src/components/IndicatorsPanel.tsx` - Added to groups and descriptions

**Possible Issues:**
- TypeScript errors preventing compilation
- Need to restart dev server
- Missing dependencies in package.json (technicalindicators library might need update)

**To Fix:**
1. Check browser console for errors
2. Restart dev server: `npm run dev`
3. Check if technicalindicators library supports ADX, ATR, OBV, CCI, WilliamsR
4. Verify import statements are correct

## 2. Drawing Tools Not Working
**Problem:** Drawing tools interface exists but clicks on chart don't create drawings.

**Files Modified:**
- `apps/web/src/components/AdvancedChart.tsx` - Added click handler and drawing logic
- `apps/web/src/components/DrawingTools.tsx` - Updated UI

**Implementation Added:**
- `chart.subscribeClick()` handler in AdvancedChart (line ~90)
- `handleDrawingClick()` function to process points
- Drawing render logic in useEffect (line ~461)
- Visual feedback for drawing in progress

**Possible Issues:**
- Click handler not being called (subscribeClick might need different syntax)
- Dependencies missing in useEffect causing infinite loops
- Drawing state not updating properly
- Chart library version mismatch

**To Debug:**
1. Add console.log in subscribeClick handler to see if clicks are detected
2. Check if selectedTool and drawMode are properly set from chartStore
3. Verify lightweight-charts version supports subscribeClick
4. Check browser console for errors

**Quick Test:**
```javascript
// In AdvancedChart.tsx, inside chart creation:
chart.subscribeClick((param) => {
  console.log('Chart clicked!', param) // Add this to test
  if (!selectedTool || !drawMode) {
    console.log('No tool selected or draw mode off')
    return
  }
  // ... rest of logic
})
```

## 3. Indicator Sync Working
**Status:** ✅ WORKING
- Indicators panel syncs with trading strategies
- Shows AUTO badge for indicators controlled by trading
- Green highlighting for auto-controlled indicators

## 4. Tawk.to Chat Widget
**Status:** ✅ WORKING
- Replaced AI wizard with Tawk.to
- Widget should load on all pages

## 5. Chart Timeframes
**Status:** ✅ WORKING
- Updated to fetch ~300 candles for each timeframe
- Chart should fill properly now

## Quick Fixes to Try First

### For Indicators:
```bash
# 1. Restart dev server
cd apps/web
npm run dev

# 2. Check if imports work
# In indicators.ts, verify these exist in technicalindicators:
import { ADX, ATR, OBV, CCI, WilliamsR } from 'technicalindicators'
```

### For Drawing Tools:
```javascript
// In AdvancedChart.tsx, add debug logging:
useEffect(() => {
  console.log('Draw mode:', drawMode)
  console.log('Selected tool:', selectedTool)
  console.log('Drawings:', drawings)
}, [drawMode, selectedTool, drawings])
```

## Files to Check Tomorrow

1. `apps/web/src/lib/indicators.ts` - Lines 1-15 (imports), 277-398 (new functions), 460-474 (switch cases)
2. `apps/web/src/components/AdvancedChart.tsx` - Lines 89-99 (click handler), 59-92 (handleDrawingClick), 461-605 (drawing render)
3. `apps/web/src/components/DrawingTools.tsx` - Lines 67-81 (instructions)
4. `apps/web/src/components/IndicatorsPanel.tsx` - Lines 55-60 (groups), 77-92 (descriptions)

## Expected Behavior

### Indicators:
- Should see 4 groups in right panel: Trend, Momentum, Volatility, Volume
- Volume Indicators group should show OBV
- Trend should show ADX
- Momentum should show CCI and Williams %R
- Volatility should show ATR

### Drawing Tools:
1. Click a drawing tool (Trendline, Horizontal, etc.) in left panel
2. Tool button gets blue border and shows "Active"
3. Click on chart once (for horizontal/vertical) or twice (for trendline/rectangle/fibonacci)
4. Drawing appears on chart
5. Drawing listed in "Active Drawings" section
