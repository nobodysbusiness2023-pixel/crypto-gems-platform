'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { saveExamScore, getTierEmoji, getTierColor, getProgress } from '@/lib/become-pro/storage'
import Confetti from '@/components/become-pro/Confetti'

const questions = [
  {
    question: 'What are Bollinger Bands?',
    options: [
      'A rock band that sings about trading',
      'Three lines that show if prices are stretching too far',
      'A type of cryptocurrency',
      'Trading hours for the stock market'
    ],
    correct: 1,
    explanation: 'Bollinger Bands are like elastic bands around the price - when price touches the edges, it might bounce back!'
  },
  {
    question: 'When the price touches the UPPER Bollinger Band, it usually means...',
    options: [
      'Time to buy more!',
      'The price is stretching too high (might come back down)',
      'The coin is going to the moon!',
      'Nothing special'
    ],
    correct: 1,
    explanation: 'Like a rubber band stretched too far, when price hits the upper band, it often snaps back down!'
  },
  {
    question: 'What does the Stochastic Oscillator measure?',
    options: [
      'How much money you made',
      'Where the current price is compared to recent highs and lows',
      'The weather forecast',
      'Your trading speed'
    ],
    correct: 1,
    explanation: 'Stochastic shows where price is RIGHT NOW compared to the recent high and low range - like showing your test score compared to the class range!'
  },
  {
    question: 'In Fibonacci Retracements, which levels are most popular?',
    options: [
      '10%, 20%, 30%',
      '38.2%, 50%, 61.8%',
      '25%, 75%, 100%',
      '5%, 15%, 95%'
    ],
    correct: 1,
    explanation: 'These special numbers (38.2%, 50%, 61.8%) come from the Fibonacci sequence - they\'re like magic levels where prices often stop!'
  },
  {
    question: 'What does high VOLUME mean?',
    options: [
      'The music is loud',
      'Lots of people are buying and selling',
      'Prices are high',
      'The coin is expensive'
    ],
    correct: 1,
    explanation: 'High volume means lots of trading activity - like a busy mall with lots of shoppers compared to an empty one!'
  },
  {
    question: 'What is the ATR (Average True Range) indicator for?',
    options: [
      'Measuring how wild and crazy the price moves',
      'Counting how many coins you have',
      'Predicting exact future prices',
      'Showing the time'
    ],
    correct: 0,
    explanation: 'ATR measures volatility - how much prices are jumping around. High ATR = wild price swings, Low ATR = calm market!'
  },
  {
    question: 'What does OBV (On-Balance Volume) track?',
    options: [
      'How balanced your portfolio is',
      'Whether buying or selling pressure is stronger',
      'The weight of your coins',
      'Trading times'
    ],
    correct: 1,
    explanation: 'OBV adds up volume on up days and subtracts volume on down days - showing if buyers or sellers are winning the battle!'
  },
  {
    question: 'The Ichimoku Cloud looks complicated, but what does it mainly show?',
    options: [
      'Weather predictions',
      'Support/resistance levels and trend direction all at once',
      'Cloud storage for your trades',
      'Nothing useful'
    ],
    correct: 1,
    explanation: 'Ichimoku Cloud is like having multiple indicators in one! Price above cloud = uptrend, price below = downtrend. Simple!'
  },
  {
    question: 'What is VWAP (Volume Weighted Average Price)?',
    options: [
      'Very Wild Amazing Prices',
      'The average price weighted by how much was traded at each price',
      'A new cryptocurrency',
      'Victory With All Profits'
    ],
    correct: 1,
    explanation: 'VWAP is like the "fair price" for the day - it shows the average price considering how much volume traded at each level!'
  },
  {
    question: 'Why should you use MULTIPLE indicators together?',
    options: [
      'To make your charts look fancier',
      'To get confirmation and reduce false signals',
      'Because more is always better',
      'To confuse yourself'
    ],
    correct: 1,
    explanation: 'Using multiple indicators is like getting opinions from different friends - when they all agree, you can be more confident in your decision!'
  }
]

export default function BonusExamPage() {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>(Array(10).fill(-1))
  const [showResults, setShowResults] = useState(false)
  const [score, setScore] = useState(0)
  const [tier, setTier] = useState('')
  const [showConfetti, setShowConfetti] = useState(false)
  const [previousScore, setPreviousScore] = useState<number | null>(null)

  useEffect(() => {
    const progress = getProgress()
    if (progress.examScores.bonus) {
      setPreviousScore(progress.examScores.bonus.score)
    }
  }, [])

  const handleAnswerSelect = (answerIndex: number) => {
    const newAnswers = [...selectedAnswers]
    newAnswers[currentQuestion] = answerIndex
    setSelectedAnswers(newAnswers)
  }

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
    }
  }

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1)
    }
  }

  const handleSubmit = () => {
    let correct = 0
    questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correct) {
        correct++
      }
    })

    const percentage = (correct / questions.length) * 100
    setScore(percentage)

    const earnedTier = saveExamScore('bonus', percentage, selectedAnswers)
    setTier(earnedTier)
    setShowResults(true)

    if (percentage >= 70) {
      setShowConfetti(true)
      setTimeout(() => setShowConfetti(false), 5000)
    }
  }

  const handleRetake = () => {
    setCurrentQuestion(0)
    setSelectedAnswers(Array(10).fill(-1))
    setShowResults(false)
    setScore(0)
    setTier('')
    setShowConfetti(false)
  }

  if (showResults) {
    const passed = score >= 70
    const isImprovement = previousScore !== null && score > previousScore

    return (
      <main className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
        <Header />
        {showConfetti && <Confetti />}

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="glass rounded-2xl border-2 border-orange-500/30 overflow-hidden">
            <div className={`bg-gradient-to-r ${getTierColor(tier)} p-8 text-center`}>
              <div className="text-8xl mb-4">{getTierEmoji(tier)}</div>
              <h1 className="text-5xl font-bold text-white mb-2">
                {passed ? 'Advanced Master!' : 'Keep Learning!'}
              </h1>
              <p className="text-xl text-white/90">
                Bonus Exam Score: {Math.round(score)}% - {tier} Tier
              </p>
            </div>

            <div className="p-8">
              <div className="mb-8">
                <div className="flex justify-between mb-2">
                  <span className="text-gray-400">Your Score</span>
                  <span className="text-white font-bold">{Math.round(score)}%</span>
                </div>
                <div className="h-6 bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full bg-gradient-to-r ${getTierColor(tier)} transition-all duration-1000`}
                    style={{ width: `${score}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className={`p-4 rounded-lg ${tier === 'Fruit' ? 'bg-red-900/30 border-2 border-red-500' : 'bg-gray-800'}`}>
                  <div className="text-3xl mb-2">🍎</div>
                  <div className="font-bold text-white">Fruit</div>
                  <div className="text-sm text-gray-400">&lt; 70%</div>
                </div>
                <div className={`p-4 rounded-lg ${tier === 'Bronze' ? 'bg-orange-900/30 border-2 border-orange-500' : 'bg-gray-800'}`}>
                  <div className="text-3xl mb-2">🥉</div>
                  <div className="font-bold text-orange-400">Bronze</div>
                  <div className="text-sm text-gray-400">70-84%</div>
                </div>
                <div className={`p-4 rounded-lg ${tier === 'Silver' ? 'bg-gray-700/30 border-2 border-gray-400' : 'bg-gray-800'}`}>
                  <div className="text-3xl mb-2">🥈</div>
                  <div className="font-bold text-gray-300">Silver</div>
                  <div className="text-sm text-gray-400">85-94%</div>
                </div>
                <div className={`p-4 rounded-lg ${tier === 'Gold' || tier === 'Gold Pro' ? 'bg-yellow-900/30 border-2 border-yellow-500' : 'bg-gray-800'}`}>
                  <div className="text-3xl mb-2">🥇</div>
                  <div className="font-bold text-yellow-400">Gold Pro</div>
                  <div className="text-sm text-gray-400">95-100%</div>
                </div>
              </div>

              {isImprovement && (
                <div className="bg-gradient-to-r from-green-900/30 to-emerald-900/30 border border-green-500/30 rounded-lg p-4 mb-6">
                  <div className="flex items-center gap-3">
                    <span className="text-4xl">🚀</span>
                    <div>
                      <div className="text-green-400 font-bold">Improvement!</div>
                      <div className="text-sm text-gray-400">
                        You improved from {Math.round(previousScore!)}% to {Math.round(score)}%
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="bg-gray-900/50 rounded-lg p-6 mb-6">
                <p className="text-gray-300 text-center text-lg">
                  {tier === 'Gold Pro' && "Incredible! You're an advanced indicator master! 🌟🏆"}
                  {tier === 'Gold' && "Incredible! You're an advanced indicator master! 🌟🏆"}
                  {tier === 'Silver' && "Excellent! You have strong knowledge of advanced indicators! 🎯"}
                  {tier === 'Bronze' && "Good work! You're learning advanced concepts. Keep studying! 💪"}
                  {tier === 'Fruit' && "These are advanced topics! Study more and come back stronger! 📚"}
                </p>
              </div>

              <div className="space-y-4 mb-8">
                <h3 className="text-xl font-bold text-white mb-4">Review Your Answers</h3>
                {questions.map((q, idx) => {
                  const isCorrect = selectedAnswers[idx] === q.correct
                  return (
                    <div
                      key={idx}
                      className={`p-4 rounded-lg border-2 ${
                        isCorrect
                          ? 'bg-green-900/20 border-green-500/30'
                          : 'bg-red-900/20 border-red-500/30'
                      }`}
                    >
                      <div className="flex items-start gap-3 mb-2">
                        <span className="text-2xl">{isCorrect ? '✅' : '❌'}</span>
                        <div className="flex-1">
                          <div className="font-semibold text-white mb-2">
                            {idx + 1}. {q.question}
                          </div>
                          <div className="text-sm text-gray-400 mb-2">
                            Your answer: {q.options[selectedAnswers[idx]]}
                          </div>
                          {!isCorrect && (
                            <div className="text-sm text-green-400 mb-2">
                              Correct answer: {q.options[q.correct]}
                            </div>
                          )}
                          <div className="text-sm text-gray-300 italic">
                            💡 {q.explanation}
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={handleRetake}
                  className="flex-1 px-6 py-4 bg-gradient-to-r from-orange-500 to-red-600 text-white font-bold rounded-lg hover:from-orange-600 hover:to-red-700 transition"
                >
                  Retake Bonus Exam 🔄
                </button>
                <Link
                  href="/become-pro/exam"
                  className="flex-1 px-6 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold rounded-lg hover:from-blue-600 hover:to-purple-700 transition text-center"
                >
                  Main Exam 📝
                </Link>
                <Link
                  href="/become-pro"
                  className="flex-1 px-6 py-4 bg-gray-800 text-white font-bold rounded-lg hover:bg-gray-700 transition text-center border border-gray-700"
                >
                  Back to Lessons 📖
                </Link>
              </div>
            </div>
          </div>
        </div>

        <Footer />
      </main>
    )
  }

  const currentQ = questions[currentQuestion]
  const allAnswered = selectedAnswers.every(a => a !== -1)

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      <Header />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-8">
          <div className="inline-block p-4 bg-gradient-to-r from-orange-500 to-red-500 rounded-full mb-4">
            <span className="text-5xl">🎓</span>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">
            Bonus Advanced Exam
          </h1>
          <p className="text-gray-400">
            Test your knowledge of advanced indicators
          </p>
        </div>

        <div className="glass rounded-lg p-4 mb-8 border border-gray-800">
          <div className="flex justify-between mb-2">
            <span className="text-sm text-gray-400">
              Question {currentQuestion + 1} of {questions.length}
            </span>
            <span className="text-sm text-gray-400">
              {selectedAnswers.filter(a => a !== -1).length} / {questions.length} Answered
            </span>
          </div>
          <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-orange-500 to-red-500 transition-all duration-300"
              style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="glass rounded-2xl border-2 border-gray-800 overflow-hidden mb-8">
          <div className="bg-gradient-to-r from-orange-600 to-red-600 p-6">
            <h2 className="text-2xl font-bold text-white">
              {currentQ.question}
            </h2>
          </div>

          <div className="p-8">
            <div className="space-y-4 mb-8">
              {currentQ.options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAnswerSelect(idx)}
                  className={`w-full p-6 rounded-xl text-left transition transform hover:scale-102 ${
                    selectedAnswers[currentQuestion] === idx
                      ? 'bg-gradient-to-r from-orange-600 to-red-600 text-white border-2 border-orange-400 shadow-lg shadow-orange-500/50'
                      : 'bg-gray-800 text-gray-300 border-2 border-gray-700 hover:bg-gray-700'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                      selectedAnswers[currentQuestion] === idx
                        ? 'bg-white text-orange-600'
                        : 'bg-gray-700 text-gray-400'
                    }`}>
                      {String.fromCharCode(65 + idx)}
                    </div>
                    <span className="text-lg">{option}</span>
                  </div>
                </button>
              ))}
            </div>

            <div className="flex justify-between items-center">
              <button
                onClick={handlePrevious}
                disabled={currentQuestion === 0}
                className={`px-6 py-3 rounded-lg font-semibold ${
                  currentQuestion === 0
                    ? 'bg-gray-800 text-gray-600 cursor-not-allowed'
                    : 'bg-gray-700 text-white hover:bg-gray-600'
                }`}
              >
                ← Previous
              </button>

              {currentQuestion === questions.length - 1 ? (
                <button
                  onClick={handleSubmit}
                  disabled={!allAnswered}
                  className={`px-8 py-3 rounded-lg font-bold ${
                    allAnswered
                      ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700'
                      : 'bg-gray-800 text-gray-600 cursor-not-allowed'
                  }`}
                >
                  Submit Exam ✓
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-600 text-white font-semibold rounded-lg hover:from-orange-600 hover:to-red-700 transition"
                >
                  Next →
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="text-center">
          <Link
            href="/become-pro"
            className="text-gray-400 hover:text-white transition"
          >
            ← Back to Lessons
          </Link>
        </div>
      </div>

      <Footer />
    </main>
  )
}
