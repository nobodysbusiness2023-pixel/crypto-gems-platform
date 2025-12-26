'use client'

import { useState } from 'react'
import { useChartStore } from '@/stores/chartStore'
import type { IndicatorType } from '@/lib/indicators'

export default function IndicatorsPanel() {
  const { indicators, toggleIndicator, updateIndicatorConfig, resetIndicators } = useChartStore()
  const [expandedIndicator, setExpandedIndicator] = useState<string | null>(null)

  const indicatorGroups = {
    'Trend Indicators': indicators.filter((ind) => ['EMA', 'SMA', 'ADX'].includes(ind.type)),
    'Momentum Indicators': indicators.filter((ind) => ['RSI', 'MACD', 'STOCH', 'CCI', 'WR'].includes(ind.type)),
    'Volatility Indicators': indicators.filter((ind) => ['BB', 'ATR'].includes(ind.type)),
    'Volume Indicators': indicators.filter((ind) => ind.type === 'OBV'),
  }

  const getIndicatorLabel = (ind: typeof indicators[0]) => {
    if (ind.type === 'RSI') return `RSI (${ind.period})`
    if (ind.type === 'MACD') return `MACD (${ind.fastPeriod},${ind.slowPeriod},${ind.signalPeriod})`
    if (ind.type === 'EMA') return `EMA (${ind.period})`
    if (ind.type === 'SMA') return `SMA (${ind.period})`
    if (ind.type === 'BB') return `Bollinger Bands (${ind.period},${ind.stdDev})`
    if (ind.type === 'STOCH') return `Stochastic (${ind.period},${ind.signalPeriod})`
    if (ind.type === 'ADX') return `ADX (${ind.period})`
    if (ind.type === 'ATR') return `ATR (${ind.period})`
    if (ind.type === 'OBV') return 'OBV'
    if (ind.type === 'CCI') return `CCI (${ind.period})`
    if (ind.type === 'WR') return `Williams %R (${ind.period})`
    return ind.type
  }

  const getIndicatorDescription = (type: IndicatorType) => {
    const descriptions: Record<IndicatorType, string> = {
      RSI: 'Measures momentum, overbought above 70, oversold below 30',
      MACD: 'Trend-following momentum indicator showing relationship between two MAs',
      EMA: 'Exponential moving average, more weight on recent prices',
      SMA: 'Simple moving average, equal weight on all prices',
      BB: 'Volatility bands showing price range around moving average',
      STOCH: 'Momentum oscillator comparing closing price to price range',
      ADX: 'Measures trend strength (0-100). Above 25 = strong trend, below 20 = weak/no trend',
      ATR: 'Measures market volatility. Higher values indicate more volatile price movements',
      OBV: 'Volume-based indicator. Rising OBV = buying pressure, falling OBV = selling pressure',
      CCI: 'Identifies cyclical trends. Above +100 = overbought, below -100 = oversold',
      WR: 'Momentum indicator. Above -20 = overbought, below -80 = oversold',
    }
    return descriptions[type] || ''
  }

  const handleToggle = (type: IndicatorType, period?: number) => {
    toggleIndicator(type, period)
  }

  const handleColorChange = (type: IndicatorType, period: number | undefined, color: string) => {
    updateIndicatorConfig(type, period, { color })
  }

  return (
    <div className="glass rounded-lg p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white">Technical Indicators</h3>
        <button
          onClick={resetIndicators}
          className="text-xs text-gray-400 hover:text-white transition"
          title="Reset all indicators"
        >
          Reset
        </button>
      </div>

      <div className="space-y-4 max-h-[600px] overflow-y-auto">
        {Object.entries(indicatorGroups).map(([groupName, groupIndicators]) => (
          <div key={groupName} className="space-y-2">
            <h4 className="text-sm font-medium text-gray-400 uppercase tracking-wide">
              {groupName}
            </h4>

            {groupIndicators.map((ind) => {
              const indicatorKey = `${ind.type}_${ind.period}`
              const isExpanded = expandedIndicator === indicatorKey

              return (
                <div
                  key={indicatorKey}
                  className={`bg-gray-800/30 rounded-lg border transition ${
                    ind.enabled
                      ? 'border-blue-500/50 bg-blue-500/5'
                      : 'border-gray-700/50'
                  }`}
                >
                  <div className="p-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3 flex-1">
                        {/* Toggle Switch */}
                        <button
                          onClick={() => handleToggle(ind.type, ind.period)}
                          className={`relative w-10 h-5 rounded-full transition ${
                            ind.enabled ? 'bg-blue-500' : 'bg-gray-700'
                          }`}
                        >
                          <div
                            className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform ${
                              ind.enabled ? 'transform translate-x-5' : ''
                            }`}
                          />
                        </button>

                        {/* Indicator Label */}
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-medium text-white">
                              {getIndicatorLabel(ind)}
                            </span>
                            {ind.enabled && (
                              <div
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: ind.color }}
                              />
                            )}
                          </div>
                          {!isExpanded && (
                            <p className="text-xs text-gray-500 mt-0.5">
                              {getIndicatorDescription(ind.type).substring(0, 40)}...
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Expand Button */}
                      <button
                        onClick={() =>
                          setExpandedIndicator(isExpanded ? null : indicatorKey)
                        }
                        className="text-gray-400 hover:text-white transition"
                      >
                        {isExpanded ? '▲' : '▼'}
                      </button>
                    </div>

                    {/* Expanded Settings */}
                    {isExpanded && (
                      <div className="mt-3 pt-3 border-t border-gray-700/50 space-y-3">
                        <p className="text-xs text-gray-400">
                          {getIndicatorDescription(ind.type)}
                        </p>

                        {/* Color Picker */}
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-400">Line Color:</span>
                          <input
                            type="color"
                            value={ind.color || '#3b82f6'}
                            onChange={(e) =>
                              handleColorChange(ind.type, ind.period, e.target.value)
                            }
                            className="w-8 h-8 rounded cursor-pointer"
                          />
                        </div>

                        {/* Period Settings */}
                        {ind.period && (
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-400">Period:</span>
                            <input
                              type="number"
                              value={ind.period}
                              onChange={(e) =>
                                updateIndicatorConfig(ind.type, ind.period, {
                                  period: parseInt(e.target.value),
                                })
                              }
                              className="w-16 px-2 py-1 bg-gray-900/50 text-white text-xs rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                              min="1"
                              max="200"
                            />
                          </div>
                        )}

                        {/* MACD Specific Settings */}
                        {ind.type === 'MACD' && (
                          <>
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-gray-400">Fast Period:</span>
                              <input
                                type="number"
                                value={ind.fastPeriod}
                                onChange={(e) =>
                                  updateIndicatorConfig(ind.type, ind.period, {
                                    fastPeriod: parseInt(e.target.value),
                                  })
                                }
                                className="w-16 px-2 py-1 bg-gray-900/50 text-white text-xs rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                                min="1"
                              />
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-gray-400">Slow Period:</span>
                              <input
                                type="number"
                                value={ind.slowPeriod}
                                onChange={(e) =>
                                  updateIndicatorConfig(ind.type, ind.period, {
                                    slowPeriod: parseInt(e.target.value),
                                  })
                                }
                                className="w-16 px-2 py-1 bg-gray-900/50 text-white text-xs rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                                min="1"
                              />
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-gray-400">Signal Period:</span>
                              <input
                                type="number"
                                value={ind.signalPeriod}
                                onChange={(e) =>
                                  updateIndicatorConfig(ind.type, ind.period, {
                                    signalPeriod: parseInt(e.target.value),
                                  })
                                }
                                className="w-16 px-2 py-1 bg-gray-900/50 text-white text-xs rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                                min="1"
                              />
                            </div>
                          </>
                        )}

                        {/* Bollinger Bands Specific Settings */}
                        {ind.type === 'BB' && (
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-400">Std Deviation:</span>
                            <input
                              type="number"
                              value={ind.stdDev}
                              onChange={(e) =>
                                updateIndicatorConfig(ind.type, ind.period, {
                                  stdDev: parseFloat(e.target.value),
                                })
                              }
                              className="w-16 px-2 py-1 bg-gray-900/50 text-white text-xs rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                              min="0.5"
                              max="5"
                              step="0.1"
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-700/50">
        <div className="flex items-center justify-between text-xs text-gray-400">
          <span>Active Indicators:</span>
          <span className="font-medium text-white">
            {indicators.filter((i) => i.enabled).length} / {indicators.length}
          </span>
        </div>
      </div>
    </div>
  )
}
