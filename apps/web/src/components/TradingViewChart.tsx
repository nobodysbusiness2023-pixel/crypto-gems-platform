'use client'

import { useEffect, useRef } from 'react'

interface TradingViewChartProps {
  symbol: string
  name?: string
}

export default function TradingViewChart({ symbol, name }: TradingViewChartProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current) return

    // Clear previous chart
    containerRef.current.innerHTML = ''

    // Convert coin symbol to TradingView format
    // For crypto, TradingView uses format like "BTCUSD", "ETHUSD"
    const tvSymbol = `${symbol.toUpperCase()}USD`

    // Create TradingView widget script
    const script = document.createElement('script')
    script.src = 'https://s3.tradingview.com/tv.js'
    script.async = true
    script.onload = () => {
      if (typeof (window as any).TradingView !== 'undefined') {
        new (window as any).TradingView.widget({
          autosize: true,
          symbol: `BINANCE:${tvSymbol}`,
          interval: 'D',
          timezone: 'Etc/UTC',
          theme: 'dark',
          style: '1',
          locale: 'en',
          toolbar_bg: '#1a1a2e',
          enable_publishing: false,
          hide_side_toolbar: false,
          allow_symbol_change: true,
          save_image: false,
          container_id: containerRef.current?.id,
          studies: [
            'MASimple@tv-basicstudies',
            'RSI@tv-basicstudies'
          ],
          show_popup_button: true,
          popup_width: '1000',
          popup_height: '650'
        })
      }
    }

    document.head.appendChild(script)

    return () => {
      // Cleanup
      if (document.head.contains(script)) {
        document.head.removeChild(script)
      }
    }
  }, [symbol])

  return (
    <div className="glass rounded-lg p-6 border-2 border-purple-500/30">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-white">📈 Price Chart</h3>
        <span className="text-xs text-gray-400">Powered by TradingView</span>
      </div>
      <div
        id={`tradingview_${symbol}`}
        ref={containerRef}
        style={{ height: '500px', width: '100%' }}
      />
    </div>
  )
}
