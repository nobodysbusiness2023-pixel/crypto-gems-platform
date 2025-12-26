'use client'

import { useState, useEffect } from 'react'
import { useChartStore } from '@/stores/chartStore'
import { useTradingStore } from '@/stores/tradingStore'
import type { IndicatorType } from '@/lib/indicators'

export default function IndicatorsPanel() {
  const { indicators, toggleIndicator, updateIndicatorConfig, resetIndicators } = useChartStore()
  const { strategies } = useTradingStore()
  const [expandedIndicator, setExpandedIndicator] = useState<string | null>(null)

  // Sync indicators with enabled trading strategies
  useEffect(() => {
    const enabledStrategies = strategies.filter(s => s.enabled)
    const requiredIndicators = new Map<IndicatorType, number[]>() // type -> periods

    enabledStrategies.forEach(strategy => {
      if (strategy.indicatorType) {
        const indicatorType = strategy.indicatorType as IndicatorType

        // Special handling for MA strategies - enable EMA 50 and EMA 200
        if (indicatorType === 'MA') {
          if (!requiredIndicators.has('EMA')) {
            requiredIndicators.set('EMA', [])
          }
          const emaPeriods = requiredIndicators.get('EMA')!
          if (!emaPeriods.includes(50)) emaPeriods.push(50)
          if (!emaPeriods.includes(200)) emaPeriods.push(200)
        } else {
          if (!requiredIndicators.has(indicatorType)) {
            requiredIndicators.set(indicatorType, [])
          }
        }
      }
    })

    // Auto-enable indicators required by enabled strategies
    indicators.forEach(indicator => {
      let shouldBeEnabled = false

      if (requiredIndicators.has(indicator.type)) {
        const periods = requiredIndicators.get(indicator.type)!
        // If no specific periods required (e.g., RSI, MACD), enable all
        // If specific periods required (e.g., EMA 50, 200), check the period
        shouldBeEnabled = periods.length === 0 || (indicator.period !== undefined && periods.includes(indicator.period))
      }

      if (indicator.enabled !== shouldBeEnabled) {
        toggleIndicator(indicator.type, indicator.period)
      }
    })
  }, [strategies])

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

  // Check if indicator is controlled by trading strategy
  const isControlledByStrategy = (type: IndicatorType, period?: number): boolean => {
    // Check direct match
    if (strategies.some(s => s.enabled && s.indicatorType === type)) {
      return true
    }

    // Special case: EMA 50 and 200 are controlled by MA strategies
    if (type === 'EMA' && (period === 50 || period === 200)) {
      return strategies.some(s => s.enabled && s.indicatorType === 'MA')
    }

    return false
  }

  const handleToggle = (type: IndicatorType, period?: number) => {
    // Don't allow manual toggle if controlled by trading strategy
    if (isControlledByStrategy(type, period)) {
      return
    }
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

      {/* Info Banner */}
      <div className="mb-4 p-3 bg-green-500/10 rounded-lg border border-green-500/30">
        <div className="flex items-start space-x-2">
          <div className="text-green-400 text-sm">🔄</div>
          <div>
            <p className="text-xs text-green-300 font-medium">Auto-Synced with Trading</p>
            <p className="text-xs text-gray-400 mt-1">
              Indicators marked <span className="text-green-400 font-semibold">AUTO</span> are controlled by your enabled trading strategies.
            </p>
          </div>
        </div>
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

              const isControlled = isControlledByStrategy(ind.type, ind.period)

              return (
                <div
                  key={indicatorKey}
                  className={`bg-gray-800/30 rounded-lg border transition ${
                    ind.enabled
                      ? isControlled
                        ? 'border-green-500/50 bg-green-500/5'
                        : 'border-blue-500/50 bg-blue-500/5'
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
                            ind.enabled
                              ? isControlled
                                ? 'bg-green-500 cursor-not-allowed'
                                : 'bg-blue-500'
                              : 'bg-gray-700'
                          }`}
                          disabled={isControlled}
                          title={isControlled ? 'Controlled by trading strategies' : ''}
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
                            {isControlled && (
                              <span className="px-2 py-0.5 bg-green-500/20 text-green-400 text-[10px] rounded-full border border-green-500/30">
                                AUTO
                              </span>
                            )}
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
