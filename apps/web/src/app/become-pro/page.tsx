'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import ProgressTracker from '@/components/become-pro/ProgressTracker'
import LessonSection from '@/components/become-pro/LessonSection'
import { getProgress, updateProgress, hasAdvancedAccess, unlockAdvancedPackage } from '@/lib/become-pro/storage'

export default function BecomeProPage() {
  const [progress, setProgress] = useState(0)
  const [completedSections, setCompletedSections] = useState<string[]>([])
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
    const savedProgress = getProgress()
    setCompletedSections(savedProgress.completedSections)
    setProgress((savedProgress.completedSections.length / 4) * 100)
  }, [])

  const handleSectionComplete = (sectionId: string) => {
    if (!completedSections.includes(sectionId)) {
      const newCompleted = [...completedSections, sectionId]
      setCompletedSections(newCompleted)
      const newProgress = (newCompleted.length / 4) * 100
      setProgress(newProgress)
      updateProgress({ completedSections: newCompleted })
    }
  }

  const lessons = [
    {
      id: 'rsi',
      title: 'RSI - Relative Strength Index',
      icon: '📊',
      description: 'Learn when crypto is "too hot" or "too cold"',
      color: 'from-blue-600 to-cyan-600',
      content: {
        intro: 'Think of RSI like a thermometer for crypto prices! 🌡️ Just like a thermometer tells you if water is too hot or too cold, RSI tells you if a crypto coin is "too expensive" (overbought) or "too cheap" (oversold). It uses a scale from 0 to 100, like a video game health bar!',
        howItWorks: [
          '📏 RSI is a number between 0 and 100 (like a percentage grade!)',
          '🔥 Above 70 = The coin is "too hot" - might be time to sell soon',
          '🧊 Below 30 = The coin is "too cold" - might be a good time to buy',
          '⚖️ Around 50 = The coin is balanced, neither hot nor cold'
        ],
        formula: 'The Math Behind It:\n\nRSI = 100 - (100 ÷ (1 + Average Wins ÷ Average Losses))\n\n(Don\'t worry, the computer does this for you!)',
        tradingStrategies: [
          '🎯 **Buying Time**: When RSI goes from below 30 back up - like finding a great sale at the store!',
          '🎯 **Selling Time**: When RSI goes from above 70 back down - like selling your toy for the highest price',
          '🎯 **Trick Signal**: If the price goes up but RSI goes down, something fishy is happening!',
          '🎯 **The Middle Line**: When RSI crosses 50, it\'s like switching from defense to offense in sports'
        ],
        botUsage: [
          '🤖 Tell your bot: "Buy when RSI drops below 30"',
          '🤖 Tell your bot: "Sell when RSI goes above 70"',
          '🤖 Use it with other signals to be extra sure',
          '🤖 You can make it faster or slower depending on how you like to trade'
        ],
        proTips: [
          '💡 Use the 14-day version for normal trading (most popular!)',
          '💡 RSI works great when prices are bouncing up and down',
          '💡 When prices are shooting straight up or down, RSI might not help as much',
          '💡 Some traders use 80 and 20 instead of 70 and 30 for stronger signals'
        ]
      }
    },
    {
      id: 'macd',
      title: 'MACD - Moving Average Convergence Divergence',
      icon: '📈',
      description: 'See if the price rocket is going up or down',
      color: 'from-green-600 to-emerald-600',
      content: {
        intro: 'MACD is like watching two race cars on a track! 🏎️💨 When the fast car (blue line) catches up and passes the slow car (red line), it means prices might go UP! When the fast car falls behind, prices might go DOWN! It helps you see which direction the price rocket is heading.',
        howItWorks: [
          '🏎️ **Fast Line (MACD)** = The speedy blue line that moves quickly',
          '🐢 **Slow Line (Signal)** = The steady red line that moves slower',
          '📊 **Bars (Histogram)** = Shows how far apart the two lines are',
          '✨ **Crossover** = When the lines cross, something important is happening!'
        ],
        formula: 'The Math Behind It:\n\nMACD Line = Fast Average (12 days) - Slow Average (26 days)\nSignal Line = Another average of MACD (9 days)\nHistogram = How far apart the lines are\n\n(Computers do all this math automatically!)',
        tradingStrategies: [
          '🎯 **Buy Signal**: When the fast line crosses ABOVE the slow line - like the race car taking the lead!',
          '🎯 **Sell Signal**: When the fast line crosses BELOW the slow line - like falling behind in the race',
          '🎯 **Zero Line Magic**: When both lines cross the center zero line, the trend is changing big time!',
          '🎯 **Bar Power**: The taller the bars, the stronger the trend (like a power-up in a game!)'
        ],
        botUsage: [
          '🤖 Tell your bot: "Buy when fast line crosses above slow line"',
          '🤖 Tell your bot: "Sell when fast line crosses below slow line"',
          '🤖 Look at the bar heights to see how strong the trend is',
          '🤖 Mix it with price charts to double-check your moves'
        ],
        proTips: [
          '💡 MACD is a bit slow, like getting news a little late - use it to confirm what\'s happening',
          '💡 If price goes up but MACD goes down, watch out! Something weird might happen',
          '💡 MACD works best when prices are trending up or down (not bouncing around)',
          '💡 You can adjust the settings to make it faster or slower based on your style'
        ]
      }
    },
    {
      id: 'ma',
      title: 'MA - Moving Average',
      icon: '📉',
      description: 'Find the smooth path through bumpy prices',
      color: 'from-purple-600 to-pink-600',
      content: {
        intro: 'Moving Average is like drawing a smooth line through a bumpy road! 🛣️ Imagine you\'re riding a bike on a bumpy path. The MA shows you the general direction (uphill or downhill) without all the little bumps. It helps you see the BIG picture instead of getting confused by every tiny wiggle in the price.',
        howItWorks: [
          '📊 **SMA (Simple)** = Add up prices and divide (like finding the average test score)',
          '⚡ **EMA (Exponential)** = Same thing but gives extra attention to recent prices',
          '📈 **Price Above Line** = Prices are going UP! (Uptrend)',
          '📉 **Price Below Line** = Prices are going DOWN! (Downtrend)'
        ],
        formula: 'The Math Behind It:\n\nSimple Average = Add all prices ÷ Number of days\nExample: (10 + 12 + 11 + 13 + 14) ÷ 5 = 12\n\nEMA = Like SMA but newest prices count more\n\n(Your trading platform does this automatically!)',
        tradingStrategies: [
          '🎯 **Golden Cross** 🌟: When the short line crosses above the long line - prices might blast off!',
          '🎯 **Death Cross** ☠️: When the short line crosses below the long line - prices might drop!',
          '🎯 **Bounce Zone**: Prices bouncing off the MA line like a basketball hitting the ground',
          '🎯 **Follow the Leader**: If price stays above the line, keep going up! Below the line? Time to be careful.'
        ],
        botUsage: [
          '🤖 Use MA as a "floor" - sell if price drops below it',
          '🤖 Tell your bot: "Buy when price crosses above the MA line"',
          '🤖 Tell your bot: "Sell when price crosses below the MA line"',
          '🤖 Only make trades when price is above the long-term MA (safety first!)'
        ],
        proTips: [
          '💡 EMA is faster and reacts quicker than SMA (like a sports car vs a truck)',
          '💡 Popular time periods: 20, 50, 100, 200 days (each one shows different speeds)',
          '💡 When multiple MA lines all point the same way = super strong trend!',
          '💡 MA works best when prices are trending, not when they\'re bouncing all over'
        ]
      }
    },
    {
      id: 'triple-ma',
      title: 'Triple MA - Three Moving Averages',
      icon: '🎯',
      description: 'Use three magic lines for super-strong signals',
      color: 'from-orange-600 to-red-600',
      content: {
        intro: 'Triple MA is like having THREE friends all agree with you! 👯👯👯 Instead of one line, you use three different speed lines. When ALL THREE lines agree and point the same direction, you know it\'s REALLY happening! It\'s like checking with your parents, teacher, AND coach - if they all say "yes," you know it\'s the right choice!',
        howItWorks: [
          '🐰 **Fast MA** (10 days) = The quick bunny that moves fast!',
          '🏃 **Medium MA** (50 days) = The jogger that\'s not too fast, not too slow',
          '🐢 **Slow MA** (200 days) = The wise turtle that moves very slowly but surely',
          '🎯 **Triple Power** = When all 3 are stacked in order, it\'s SUPER STRONG!'
        ],
        formula: 'The Setup:\n\nFast Line = 10-day average (speedy!)\nMedium Line = 50-day average (medium speed)\nSlow Line = 200-day average (slow and steady)\n\nPerfect Setup = Fast > Medium > Slow (all going up!)\n\n(Your charts show all 3 lines automatically!)',
        tradingStrategies: [
          '🎯 **Perfect Stack** 🌈: Fast on top, medium in middle, slow on bottom = STRONG UPTREND! Safe to buy!',
          '🎯 **Ribbon Cross**: When fast line crosses above medium line (and both are above slow) = Buy time!',
          '🎯 **Follow the Turtle**: Only trade in the direction of the slowest line (the wise turtle knows best)',
          '🎯 **Exit Alert**: When the fast line crosses back below the medium = Time to leave the party!'
        ],
        botUsage: [
          '🤖 Only buy when: Fast > Medium > Slow (perfect upward stack)',
          '🤖 Only sell when: Fast < Medium < Slow (perfect downward stack)',
          '🤖 Use the fast+medium cross as your entry signal',
          '🤖 Exit when the fast line crosses back or price drops below the slow line'
        ],
        proTips: [
          '💡 Popular combos: 10/50/200 (standard), 20/50/100 (medium), 5/20/50 (fast trading)',
          '💡 The bigger the space between the lines, the stronger the trend (like a wider highway)',
          '💡 WAIT for all 3 to line up before making big trades - patience pays!',
          '💡 This method gives fewer signals, but they\'re much more reliable (quality over quantity)'
        ]
      }
    }
  ]

  if (!isClient) {
    return null
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="inline-block p-4 bg-gradient-to-r from-yellow-600 to-orange-600 rounded-full mb-4">
            <span className="text-5xl">🎖️</span>
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 bg-clip-text text-transparent mb-4">
            TCC War Academy
          </h1>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto mb-6">
            Master trading indicators, complete missions, and earn War Badges!
            Prove yourself in the Trading Command Center. 🎖️
          </p>

          {/* Progress Tracker */}
          <ProgressTracker progress={progress} completedCount={completedSections.length} totalCount={4} />
        </div>

        {/* Lessons Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {lessons.map((lesson) => (
            <LessonSection
              key={lesson.id}
              lesson={lesson}
              isCompleted={completedSections.includes(lesson.id)}
              onComplete={() => handleSectionComplete(lesson.id)}
            />
          ))}
        </div>

        {/* Exams Section */}
        <div className="glass rounded-2xl p-8 border-2 border-yellow-500/30 bg-gradient-to-br from-yellow-900/20 to-orange-900/20">
          <div className="text-center mb-8">
            <div className="inline-block p-4 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full mb-4">
              <span className="text-5xl">🎖️</span>
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">
              Earn Your War Badges!
            </h2>
            <p className="text-gray-400 mb-6">
              Complete missions for each indicator and collect War Badges. Get 70%+ to pass!
            </p>

            {/* War Badge Ranks */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 max-w-4xl mx-auto">
              <div className="glass rounded-lg p-4 border border-gray-600">
                <div className="text-3xl mb-2">🎯</div>
                <div className="font-bold text-white">Recruit</div>
                <div className="text-sm text-gray-400">&lt; 70%</div>
              </div>
              <div className="glass rounded-lg p-4 border border-green-500/30">
                <div className="text-3xl mb-2">⭐</div>
                <div className="font-bold text-green-400">Lieutenant</div>
                <div className="text-sm text-gray-400">70-84%</div>
              </div>
              <div className="glass rounded-lg p-4 border border-blue-500/30">
                <div className="text-3xl mb-2">⭐⭐</div>
                <div className="font-bold text-blue-400">Captain</div>
                <div className="text-sm text-gray-400">85-94%</div>
              </div>
              <div className="glass rounded-lg p-4 border border-yellow-500/30">
                <div className="text-3xl mb-2">⭐⭐⭐⭐</div>
                <div className="font-bold text-yellow-400">General</div>
                <div className="text-sm text-gray-400">95-100%</div>
              </div>
            </div>
          </div>

          {/* Individual Exams */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {lessons.map((lesson) => {
              const progress = getProgress()
              const examScore = progress.examScores[lesson.id as 'rsi' | 'macd' | 'ma' | 'triple-ma']
              const hasPassed = examScore && examScore.score >= 70
              const canTake = completedSections.includes(lesson.id)

              return (
                <Link
                  key={lesson.id}
                  href={`/become-pro/exam/${lesson.id}`}
                  className={`glass rounded-xl p-6 border-2 transition ${
                    hasPassed
                      ? 'border-green-500/30 hover:border-green-500/50'
                      : canTake
                      ? 'border-gray-700 hover:border-blue-500/50'
                      : 'border-gray-800 opacity-50 cursor-not-allowed pointer-events-none'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="text-4xl">{lesson.icon}</div>
                      <div>
                        <h3 className="text-xl font-bold text-white">{lesson.title}</h3>
                        {examScore && (
                          <div className="text-sm text-gray-400">
                            Best: {Math.round(examScore.score)}% - {examScore.tier}
                          </div>
                        )}
                      </div>
                    </div>
                    <div>
                      {hasPassed ? (
                        <div className={`text-3xl flex items-center gap-1`}>
                          🎖️
                          {examScore.tier === 'General' && <span className="text-xs">⭐⭐⭐⭐</span>}
                          {examScore.tier === 'Colonel' && <span className="text-xs">⭐⭐⭐</span>}
                          {examScore.tier === 'Captain' && <span className="text-xs">⭐⭐</span>}
                          {examScore.tier === 'Lieutenant' && <span className="text-xs">⭐</span>}
                        </div>
                      ) : canTake ? (
                        <div className="text-2xl">📝</div>
                      ) : (
                        <div className="text-2xl">🔒</div>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-gray-400">
                    {!canTake && 'Complete the lesson first'}
                    {canTake && !examScore && 'Ready to take exam'}
                    {canTake && examScore && !hasPassed && 'Retake to pass'}
                    {canTake && hasPassed && 'Retake to improve'}
                  </p>
                </Link>
              )
            })}
          </div>

          {/* Advanced Missions */}
          <div className="border-t border-gray-700 pt-8">
            <h3 className="text-2xl font-bold text-white mb-4 text-center flex items-center justify-center gap-2">
              <span>⚔️</span>
              Advanced Indicator Missions
              <span>⚔️</span>
            </h3>
            {(() => {
              const progress = getProgress()
              const baseIndicators = ['rsi', 'macd', 'ma', 'triple-ma']
              const allBasePassed = baseIndicators.every(id => {
                const score = progress.examScores[id as keyof typeof progress.examScores]
                return score && score.score >= 70
              })
              const passedCount = baseIndicators.filter(id => {
                const score = progress.examScores[id as keyof typeof progress.examScores]
                return score && score.score >= 70
              }).length
              const hasPurchased = hasAdvancedAccess()

              return (
                <>
                  {/* ALWAYS SHOW ELITE PACKAGE SALES PITCH */}
                  {!hasPurchased && (
                    <div className="max-w-5xl mx-auto mb-8">
                      {/* PREMIUM PACKAGE SALES PITCH */}
                      <div className="relative">
                        {/* Glowing background effect */}
                        <div className="absolute inset-0 bg-gradient-to-r from-yellow-600/20 via-orange-600/20 to-red-600/20 blur-3xl"></div>

                        <div className="relative glass rounded-3xl p-8 border-4 border-yellow-500/50 bg-gradient-to-br from-yellow-900/30 via-orange-900/30 to-red-900/30">
                          {/* Badge */}
                          <div className="absolute -top-6 left-1/2 transform -translate-x-1/2">
                            <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-black font-black px-6 py-2 rounded-full text-sm shadow-2xl border-2 border-yellow-300">
                              ⭐ ELITE MASTER PACKAGE ⭐
                            </div>
                          </div>

                          <div className="text-center mt-4">
                            <div className="text-6xl mb-4">🎖️💎🏆</div>
                            <h2 className="text-4xl font-black bg-gradient-to-r from-yellow-200 via-yellow-400 to-orange-400 bg-clip-text text-transparent mb-4">
                              UNLOCK THE MASTERS
                            </h2>
                            <p className="text-xl text-gray-200 mb-6 max-w-2xl mx-auto">
                              You've conquered the basics. Now master the <span className="text-yellow-400 font-bold">12 ELITE lessons</span> that separate pros from amateurs!
                            </p>

                            {/* What's Included */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 text-left">
                              <div className="glass rounded-xl p-4 border border-yellow-500/30">
                                <div className="flex items-start gap-3">
                                  <div className="text-3xl">📐</div>
                                  <div>
                                    <h3 className="text-white font-bold mb-1">Bollinger Bands</h3>
                                    <p className="text-sm text-gray-300">Master volatility trading like a hedge fund manager</p>
                                  </div>
                                </div>
                              </div>
                              <div className="glass rounded-xl p-4 border border-purple-500/30">
                                <div className="flex items-start gap-3">
                                  <div className="text-3xl">⚡</div>
                                  <div>
                                    <h3 className="text-white font-bold mb-1">Stochastic Oscillator</h3>
                                    <p className="text-sm text-gray-300">Catch reversals before everyone else</p>
                                  </div>
                                </div>
                              </div>
                              <div className="glass rounded-xl p-4 border border-pink-500/30">
                                <div className="flex items-start gap-3">
                                  <div className="text-3xl">🌀</div>
                                  <div>
                                    <h3 className="text-white font-bold mb-1">Fibonacci Golden Ratio</h3>
                                    <p className="text-sm text-gray-300">The secret weapon of institutional traders</p>
                                  </div>
                                </div>
                              </div>
                              <div className="glass rounded-xl p-4 border border-cyan-500/30">
                                <div className="flex items-start gap-3">
                                  <div className="text-3xl">📊</div>
                                  <div>
                                    <h3 className="text-white font-bold mb-1">Volume Analysis</h3>
                                    <p className="text-sm text-gray-300">See what smart money is doing in real-time</p>
                                  </div>
                                </div>
                              </div>
                              <div className="glass rounded-xl p-4 border border-emerald-500/30">
                                <div className="flex items-start gap-3">
                                  <div className="text-3xl">📏</div>
                                  <div>
                                    <h3 className="text-white font-bold mb-1">ATR (Volatility Range)</h3>
                                    <p className="text-sm text-gray-300">Perfect your stop-losses and position sizing</p>
                                  </div>
                                </div>
                              </div>
                              <div className="glass rounded-xl p-4 border border-violet-500/30">
                                <div className="flex items-start gap-3">
                                  <div className="text-3xl">⚖️</div>
                                  <div>
                                    <h3 className="text-white font-bold mb-1">OBV (Volume Pressure)</h3>
                                    <p className="text-sm text-gray-300">Follow the whales before price moves</p>
                                  </div>
                                </div>
                              </div>
                              <div className="glass rounded-xl p-4 border border-sky-500/30">
                                <div className="flex items-start gap-3">
                                  <div className="text-3xl">☁️</div>
                                  <div>
                                    <h3 className="text-white font-bold mb-1">Ichimoku Cloud</h3>
                                    <p className="text-sm text-gray-300">The legendary Japanese all-in-one system</p>
                                  </div>
                                </div>
                              </div>
                              <div className="glass rounded-xl p-4 border border-fuchsia-500/30">
                                <div className="flex items-start gap-3">
                                  <div className="text-3xl">💎</div>
                                  <div>
                                    <h3 className="text-white font-bold mb-1">VWAP</h3>
                                    <p className="text-sm text-gray-300">Trade like billion-dollar institutions</p>
                                  </div>
                                </div>
                              </div>
                              <div className="glass rounded-xl p-4 border border-amber-500/30">
                                <div className="flex items-start gap-3">
                                  <div className="text-3xl">🕯️</div>
                                  <div>
                                    <h3 className="text-white font-bold mb-1">Basic Candlesticks</h3>
                                    <p className="text-sm text-gray-300">Master the language of price action</p>
                                  </div>
                                </div>
                              </div>
                              <div className="glass rounded-xl p-4 border border-slate-500/30">
                                <div className="flex items-start gap-3">
                                  <div className="text-3xl">🏔️</div>
                                  <div>
                                    <h3 className="text-white font-bold mb-1">Support & Resistance</h3>
                                    <p className="text-sm text-gray-300">Find the invisible walls that control price</p>
                                  </div>
                                </div>
                              </div>
                              <div className="glass rounded-xl p-4 border border-teal-500/30">
                                <div className="flex items-start gap-3">
                                  <div className="text-3xl">📐</div>
                                  <div>
                                    <h3 className="text-white font-bold mb-1">Chart Patterns</h3>
                                    <p className="text-sm text-gray-300">Recognize high-probability setups before they play out</p>
                                  </div>
                                </div>
                              </div>
                              <div className="glass rounded-xl p-4 border-2 border-yellow-500/50 bg-gradient-to-br from-yellow-900/20 to-orange-900/20 relative">
                                <div className="absolute top-2 right-2">
                                  <div className="text-xs font-black text-yellow-400 bg-yellow-950/50 px-2 py-1 rounded-full border border-yellow-500/50">
                                    👑 GOD TIER
                                  </div>
                                </div>
                                <div className="flex items-start gap-3">
                                  <div className="text-3xl">⚔️</div>
                                  <div>
                                    <h3 className="text-yellow-300 font-bold mb-1">Trading Techniques (Long/Short)</h3>
                                    <p className="text-sm text-yellow-100/80">Master profitable entries, exits, and risk management</p>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Special Badges Bonus */}
                            <div className="bg-gradient-to-r from-purple-900/40 to-pink-900/40 rounded-2xl p-6 mb-6 border-2 border-purple-500/50">
                              <div className="text-center">
                                <div className="text-4xl mb-2">🏅✨🎖️</div>
                                <h3 className="text-2xl font-bold text-purple-300 mb-2">EXCLUSIVE BONUS</h3>
                                <p className="text-white font-semibold mb-2">Unlock 12 SPECIAL ELITE BADGES (+1 GOD TIER!)</p>
                                <p className="text-gray-300 text-sm">Show off your mastery with limited-edition Master badges that only elite traders can earn!</p>
                              </div>
                            </div>

                            {/* Pricing */}
                            <div className="bg-black/40 rounded-2xl p-6 mb-6 border-2 border-yellow-500/50">
                              <div className="flex items-center justify-center gap-4 mb-4">
                                <div className="text-gray-400 line-through text-2xl">$99.99</div>
                                <div className="text-7xl font-black bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
                                  $29.99
                                </div>
                              </div>
                              <p className="text-yellow-400 font-bold text-lg mb-2">🔥 LIMITED TIME LAUNCH PRICE 🔥</p>
                              <p className="text-gray-300 text-sm mb-2">One-time payment • Lifetime access • All 12 elite lessons</p>
                              <p className="text-purple-400 text-sm font-semibold">+ 12 Exclusive Master Badges (1 GOD TIER!) 👑</p>
                            </div>

                            {/* Requirement Message */}
                            {!allBasePassed && (
                              <div className="bg-red-900/30 border-2 border-red-500/50 rounded-xl p-4 mb-4">
                                <p className="text-red-300 font-bold text-center mb-2">
                                  🔒 LOCKED - Complete Base Training First!
                                </p>
                                <p className="text-gray-300 text-sm text-center">
                                  Progress: {passedCount}/4 base missions passed with 70%+
                                </p>
                                <p className="text-gray-400 text-xs text-center mt-2">
                                  Complete all 4 FREE base lessons (RSI, MACD, MA, Triple MA) and pass their exams with 70%+ to unlock purchase!
                                </p>
                              </div>
                            )}

                            {/* CTA Button - Placeholder for Stripe */}
                            <button
                              onClick={() => {
                                if (!allBasePassed) {
                                  alert('⚠️ Please complete all 4 base missions with 70%+ first!\n\nProgress: ' + passedCount + '/4 passed')
                                  return
                                }
                                // TODO: Integrate Stripe payment here
                                // For now, just unlock it (REMOVE THIS IN PRODUCTION)
                                alert('Stripe payment integration coming soon!\n\nFor testing: Package unlocked!')
                                unlockAdvancedPackage()
                                window.location.reload()
                              }}
                              disabled={!allBasePassed}
                              className={`w-full max-w-md mx-auto px-8 py-6 text-black font-black text-2xl rounded-xl transition shadow-2xl border-4 ${
                                allBasePassed
                                  ? 'bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 hover:from-yellow-500 hover:via-orange-600 hover:to-red-600 transform hover:scale-105 border-yellow-300 cursor-pointer'
                                  : 'bg-gray-700 text-gray-500 border-gray-600 cursor-not-allowed opacity-50'
                              }`}
                            >
                              {allBasePassed ? '🔥 UNLOCK MASTERS NOW 🔥' : '🔒 COMPLETE BASE MISSIONS FIRST'}
                            </button>

                            <p className="text-gray-400 text-xs mt-4">
                              {allBasePassed && '🔒 Secure payment powered by Stripe • 30-day money-back guarantee'}
                              {!allBasePassed && '✨ Finish your base training to unlock this exclusive offer!'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Unlocked Message */}
                  {hasPurchased && (
                    <p className="text-center text-green-400 mb-6 font-semibold text-lg">
                      ✅ MASTERS UNLOCKED! You now have access to all 12 elite lessons (including GOD TIER)! 🎖️💎👑
                    </p>
                  )}

                  {/* Always show indicator grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Bollinger Bands */}
                    {allBasePassed && hasPurchased ? (
                      <Link
                        href="/become-pro/exam/bollinger-bands"
                        className="glass rounded-xl p-4 border-2 border-orange-500/30 hover:border-orange-500/50 transition group"
                      >
                        <div className="flex flex-col items-center text-center">
                          <div className="text-4xl mb-2 group-hover:scale-110 transition">📐</div>
                          <h4 className="text-base font-bold text-white mb-1">Bollinger Bands</h4>
                          <p className="text-xs text-gray-400">Volatility master</p>
                          <div className="text-2xl mt-2">🎖️</div>
                        </div>
                      </Link>
                    ) : (
                      <div className="glass rounded-xl p-4 border-2 border-gray-700 opacity-50 cursor-not-allowed">
                        <div className="flex flex-col items-center text-center">
                          <div className="text-4xl mb-2">📐</div>
                          <h4 className="text-base font-bold text-white mb-1">Bollinger Bands</h4>
                          <p className="text-xs text-gray-400">Volatility master</p>
                          <div className="text-2xl mt-2">🔒</div>
                        </div>
                      </div>
                    )}

                    {/* Stochastic */}
                    {allBasePassed && hasPurchased ? (
                      <Link
                        href="/become-pro/exam/stochastic"
                        className="glass rounded-xl p-4 border-2 border-purple-500/30 hover:border-purple-500/50 transition group"
                      >
                        <div className="flex flex-col items-center text-center">
                          <div className="text-4xl mb-2 group-hover:scale-110 transition">⚡</div>
                          <h4 className="text-base font-bold text-white mb-1">Stochastic</h4>
                          <p className="text-xs text-gray-400">Momentum tracker</p>
                          <div className="text-2xl mt-2">🎖️</div>
                        </div>
                      </Link>
                    ) : (
                      <div className="glass rounded-xl p-4 border-2 border-gray-700 opacity-50 cursor-not-allowed">
                        <div className="flex flex-col items-center text-center">
                          <div className="text-4xl mb-2">⚡</div>
                          <h4 className="text-base font-bold text-white mb-1">Stochastic</h4>
                          <p className="text-xs text-gray-400">Momentum tracker</p>
                          <div className="text-2xl mt-2">🔒</div>
                        </div>
                      </div>
                    )}

                    {/* Fibonacci */}
                    {allBasePassed && hasPurchased ? (
                      <Link
                        href="/become-pro/exam/fibonacci"
                        className="glass rounded-xl p-4 border-2 border-pink-500/30 hover:border-pink-500/50 transition group"
                      >
                        <div className="flex flex-col items-center text-center">
                          <div className="text-4xl mb-2 group-hover:scale-110 transition">🌀</div>
                          <h4 className="text-base font-bold text-white mb-1">Fibonacci</h4>
                          <p className="text-xs text-gray-400">Golden ratio magic</p>
                          <div className="text-2xl mt-2">🎖️</div>
                        </div>
                      </Link>
                    ) : (
                      <div className="glass rounded-xl p-4 border-2 border-gray-700 opacity-50 cursor-not-allowed">
                        <div className="flex flex-col items-center text-center">
                          <div className="text-4xl mb-2">🌀</div>
                          <h4 className="text-base font-bold text-white mb-1">Fibonacci</h4>
                          <p className="text-xs text-gray-400">Golden ratio magic</p>
                          <div className="text-2xl mt-2">🔒</div>
                        </div>
                      </div>
                    )}

                    {/* Volume */}
                    {allBasePassed && hasPurchased ? (
                      <Link
                        href="/become-pro/exam/volume"
                        className="glass rounded-xl p-4 border-2 border-cyan-500/30 hover:border-cyan-500/50 transition group"
                      >
                        <div className="flex flex-col items-center text-center">
                          <div className="text-4xl mb-2 group-hover:scale-110 transition">📊</div>
                          <h4 className="text-base font-bold text-white mb-1">Volume Analysis</h4>
                          <p className="text-xs text-gray-400">Trading power</p>
                          <div className="text-2xl mt-2">🎖️</div>
                        </div>
                      </Link>
                    ) : (
                      <div className="glass rounded-xl p-4 border-2 border-gray-700 opacity-50 cursor-not-allowed">
                        <div className="flex flex-col items-center text-center">
                          <div className="text-4xl mb-2">📊</div>
                          <h4 className="text-base font-bold text-white mb-1">Volume Analysis</h4>
                          <p className="text-xs text-gray-400">Trading power</p>
                          <div className="text-2xl mt-2">🔒</div>
                        </div>
                      </div>
                    )}

                    {/* ATR */}
                    {allBasePassed && hasPurchased ? (
                      <Link
                        href="/become-pro/exam/atr"
                        className="glass rounded-xl p-4 border-2 border-emerald-500/30 hover:border-emerald-500/50 transition group"
                      >
                        <div className="flex flex-col items-center text-center">
                          <div className="text-4xl mb-2 group-hover:scale-110 transition">📏</div>
                          <h4 className="text-base font-bold text-white mb-1">ATR</h4>
                          <p className="text-xs text-gray-400">Volatility range</p>
                          <div className="text-2xl mt-2">🎖️</div>
                        </div>
                      </Link>
                    ) : (
                      <div className="glass rounded-xl p-4 border-2 border-gray-700 opacity-50 cursor-not-allowed">
                        <div className="flex flex-col items-center text-center">
                          <div className="text-4xl mb-2">📏</div>
                          <h4 className="text-base font-bold text-white mb-1">ATR</h4>
                          <p className="text-xs text-gray-400">Volatility range</p>
                          <div className="text-2xl mt-2">🔒</div>
                        </div>
                      </div>
                    )}

                    {/* OBV */}
                    {allBasePassed && hasPurchased ? (
                      <Link
                        href="/become-pro/exam/obv"
                        className="glass rounded-xl p-4 border-2 border-violet-500/30 hover:border-violet-500/50 transition group"
                      >
                        <div className="flex flex-col items-center text-center">
                          <div className="text-4xl mb-2 group-hover:scale-110 transition">⚖️</div>
                          <h4 className="text-base font-bold text-white mb-1">OBV</h4>
                          <p className="text-xs text-gray-400">Volume pressure</p>
                          <div className="text-2xl mt-2">🎖️</div>
                        </div>
                      </Link>
                    ) : (
                      <div className="glass rounded-xl p-4 border-2 border-gray-700 opacity-50 cursor-not-allowed">
                        <div className="flex flex-col items-center text-center">
                          <div className="text-4xl mb-2">⚖️</div>
                          <h4 className="text-base font-bold text-white mb-1">OBV</h4>
                          <p className="text-xs text-gray-400">Volume pressure</p>
                          <div className="text-2xl mt-2">🔒</div>
                        </div>
                      </div>
                    )}

                    {/* Ichimoku */}
                    {allBasePassed && hasPurchased ? (
                      <Link
                        href="/become-pro/exam/ichimoku"
                        className="glass rounded-xl p-4 border-2 border-sky-500/30 hover:border-sky-500/50 transition group"
                      >
                        <div className="flex flex-col items-center text-center">
                          <div className="text-4xl mb-2 group-hover:scale-110 transition">☁️</div>
                          <h4 className="text-base font-bold text-white mb-1">Ichimoku Cloud</h4>
                          <p className="text-xs text-gray-400">One glance system</p>
                          <div className="text-2xl mt-2">🎖️</div>
                        </div>
                      </Link>
                    ) : (
                      <div className="glass rounded-xl p-4 border-2 border-gray-700 opacity-50 cursor-not-allowed">
                        <div className="flex flex-col items-center text-center">
                          <div className="text-4xl mb-2">☁️</div>
                          <h4 className="text-base font-bold text-white mb-1">Ichimoku Cloud</h4>
                          <p className="text-xs text-gray-400">One glance system</p>
                          <div className="text-2xl mt-2">🔒</div>
                        </div>
                      </div>
                    )}

                    {/* VWAP */}
                    {allBasePassed && hasPurchased ? (
                      <Link
                        href="/become-pro/exam/vwap"
                        className="glass rounded-xl p-4 border-2 border-fuchsia-500/30 hover:border-fuchsia-500/50 transition group"
                      >
                        <div className="flex flex-col items-center text-center">
                          <div className="text-4xl mb-2 group-hover:scale-110 transition">💎</div>
                          <h4 className="text-base font-bold text-white mb-1">VWAP</h4>
                          <p className="text-xs text-gray-400">Pro trader tool</p>
                          <div className="text-2xl mt-2">🎖️</div>
                        </div>
                      </Link>
                    ) : (
                      <div className="glass rounded-xl p-4 border-2 border-gray-700 opacity-50 cursor-not-allowed">
                        <div className="flex flex-col items-center text-center">
                          <div className="text-4xl mb-2">💎</div>
                          <h4 className="text-base font-bold text-white mb-1">VWAP</h4>
                          <p className="text-xs text-gray-400">Pro trader tool</p>
                          <div className="text-2xl mt-2">🔒</div>
                        </div>
                      </div>
                    )}

                    {/* Basic Candles */}
                    {allBasePassed && hasPurchased ? (
                      <Link
                        href="/become-pro/exam/basic-candles"
                        className="glass rounded-xl p-4 border-2 border-amber-500/30 hover:border-amber-500/50 transition group"
                      >
                        <div className="flex flex-col items-center text-center">
                          <div className="text-4xl mb-2 group-hover:scale-110 transition">🕯️</div>
                          <h4 className="text-base font-bold text-white mb-1">Basic Candles</h4>
                          <p className="text-xs text-gray-400">Chart reading</p>
                          <div className="text-2xl mt-2">🎖️</div>
                        </div>
                      </Link>
                    ) : (
                      <div className="glass rounded-xl p-4 border-2 border-gray-700 opacity-50 cursor-not-allowed">
                        <div className="flex flex-col items-center text-center">
                          <div className="text-4xl mb-2">🕯️</div>
                          <h4 className="text-base font-bold text-white mb-1">Basic Candles</h4>
                          <p className="text-xs text-gray-400">Chart reading</p>
                          <div className="text-2xl mt-2">🔒</div>
                        </div>
                      </div>
                    )}

                    {/* Support & Resistance */}
                    {allBasePassed && hasPurchased ? (
                      <Link
                        href="/become-pro/exam/support-resistance"
                        className="glass rounded-xl p-4 border-2 border-slate-500/30 hover:border-slate-500/50 transition group"
                      >
                        <div className="flex flex-col items-center text-center">
                          <div className="text-4xl mb-2 group-hover:scale-110 transition">🏔️</div>
                          <h4 className="text-base font-bold text-white mb-1">Support & Resistance</h4>
                          <p className="text-xs text-gray-400">Key levels</p>
                          <div className="text-2xl mt-2">🎖️</div>
                        </div>
                      </Link>
                    ) : (
                      <div className="glass rounded-xl p-4 border-2 border-gray-700 opacity-50 cursor-not-allowed">
                        <div className="flex flex-col items-center text-center">
                          <div className="text-4xl mb-2">🏔️</div>
                          <h4 className="text-base font-bold text-white mb-1">Support & Resistance</h4>
                          <p className="text-xs text-gray-400">Key levels</p>
                          <div className="text-2xl mt-2">🔒</div>
                        </div>
                      </div>
                    )}

                    {/* Chart Patterns */}
                    {allBasePassed && hasPurchased ? (
                      <Link
                        href="/become-pro/exam/chart-patterns"
                        className="glass rounded-xl p-4 border-2 border-teal-500/30 hover:border-teal-500/50 transition group"
                      >
                        <div className="flex flex-col items-center text-center">
                          <div className="text-4xl mb-2 group-hover:scale-110 transition">📐</div>
                          <h4 className="text-base font-bold text-white mb-1">Chart Patterns</h4>
                          <p className="text-xs text-gray-400">Pattern recognition</p>
                          <div className="text-2xl mt-2">🎖️</div>
                        </div>
                      </Link>
                    ) : (
                      <div className="glass rounded-xl p-4 border-2 border-gray-700 opacity-50 cursor-not-allowed">
                        <div className="flex flex-col items-center text-center">
                          <div className="text-4xl mb-2">📐</div>
                          <h4 className="text-base font-bold text-white mb-1">Chart Patterns</h4>
                          <p className="text-xs text-gray-400">Pattern recognition</p>
                          <div className="text-2xl mt-2">🔒</div>
                        </div>
                      </div>
                    )}

                    {/* Trading Techniques - GOD TIER */}
                    {allBasePassed && hasPurchased ? (
                      <Link
                        href="/become-pro/exam/trading-techniques"
                        className="glass rounded-xl p-4 border-4 border-yellow-500/50 hover:border-yellow-400 transition group relative overflow-hidden"
                      >
                        <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 via-orange-500/10 to-yellow-500/10"></div>
                        <div className="relative flex flex-col items-center text-center">
                          <div className="text-4xl mb-2 group-hover:scale-110 transition">⚔️</div>
                          <h4 className="text-base font-bold text-yellow-300 mb-1">Trading Techniques</h4>
                          <p className="text-xs text-yellow-400/80">Long/Short mastery</p>
                          <div className="text-2xl mt-2">👑</div>
                        </div>
                      </Link>
                    ) : (
                      <div className="glass rounded-xl p-4 border-4 border-yellow-800/30 opacity-50 cursor-not-allowed">
                        <div className="flex flex-col items-center text-center">
                          <div className="text-4xl mb-2">⚔️</div>
                          <h4 className="text-base font-bold text-yellow-600/50 mb-1">Trading Techniques</h4>
                          <p className="text-xs text-gray-400">Long/Short mastery</p>
                          <div className="text-2xl mt-2">🔒</div>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )
            })()}
          </div>
        </div>

        {/* Back Home */}
        <div className="text-center mt-12">
          <Link
            href="/"
            className="text-gray-400 hover:text-white transition"
          >
            ← Back to Dashboard
          </Link>
        </div>
      </div>

      <Footer />
    </main>
  )
}
