# Quick Fix Instructions

## Problem 1: Drawing Tools Not Working

**Root Cause:** Click handler has stale closure over `selectedTool` and `drawMode`

**Fix:** Move click subscription to separate useEffect that depends on drawing state

### In `apps/web/src/components/AdvancedChart.tsx`:

**Find this code (around line 125):**
```javascript
chart.subscribeClick((param) => {
  if (!selectedTool || !drawMode) return
  // ...
})
```

**Move it to a NEW useEffect after chart creation:**
```javascript
// Add this AFTER the chart initialization useEffect
useEffect(() => {
  if (!chartRef.current || !candlestickSeriesRef.current) return

  const clickHandler = (param: any) => {
    console.log('Chart clicked!', { selectedTool, drawMode }) // Debug
    if (!selectedTool || !drawMode) return
    if (!param.time || param.point === undefined) return

    const price = candlestickSeriesRef.current?.coordinateToPrice(param.point.y)
    if (!price) return

    const clickPoint = { time: param.time as number, price }
    handleDrawingClick(clickPoint)
  }

  const unsubscribe = chartRef.current.subscribeClick(clickHandler)

  return () => {
    unsubscribe?.()
  }
}, [selectedTool, drawMode, handleDrawingClick])
```

**REMOVE the subscribeClick from inside the chart creation useEffect**

## Problem 2: New Indicators Not Showing

**Likely Cause:** Dev server needs restart or TypeScript compilation error

**Quick Fix Steps:**
1. Stop dev server (Ctrl+C)
2. Clear Next.js cache: `rm -rf .next`
3. Restart: `npm run dev`
4. Check browser console for errors

**Alternative:** The technicalindicators library might not have these functions. Check package version:
```bash
npm list technicalindicators
```

If old version, update:
```bash
npm install technicalindicators@latest
```

## Test Drawing Tools:
1. Open browser console (F12)
2. Click a drawing tool (e.g., Horizontal Line)
3. Click on the chart
4. Look for "Chart clicked!" in console
5. Check if drawing appears

## If Still Not Working:

Add more debug logs:
```javascript
// In handleDrawingClick function
const handleDrawingClick = (point: { time: number; price: number }) => {
  console.log('handleDrawingClick called', { point, selectedTool })
  if (!selectedTool || !candlestickSeriesRef.current) {
    console.log('No tool or series')
    return
  }
  // ... rest
}
```

## Tomorrow's Full Fix Plan:

1. Refactor click handling to use proper event subscription pattern
2. Test each drawing tool individually
3. Verify indicator calculations don't have errors
4. Add error boundaries for better debugging
5. Check lightweight-charts documentation for subscribeClick API changes
