'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { saveExamScore, getTierEmoji, getTierColor, getProgress } from '@/lib/become-pro/storage'
import Confetti from '@/components/become-pro/Confetti'

const questions = [
  {
    question: 'What does RSI stand for?',
    options: [
      'Really Simple Indicator',
      'Relative Strength Index',
      'Rapid Signal Indicator',
      'Random Stock Info'
    ],
    correct: 1,
    explanation: 'RSI stands for Relative Strength Index - it measures how "strong" or "weak" price movements are!'
  },
  {
    question: 'When RSI is above 70, what does it mean?',
    options: [
      'The coin is too cheap (buy time!)',
      'The coin is perfectly balanced',
      'The coin is too expensive (might drop soon)',
      'Nothing special'
    ],
    correct: 2,
    explanation: 'RSI above 70 means the coin is "overbought" - like when something is too hot and needs to cool down!'
  },
  {
    question: 'In MACD, what happens when the fast line crosses ABOVE the slow line?',
    options: [
      'Sell signal - prices going down',
      'Buy signal - prices might go up',
      'No signal - nothing happens',
      'The chart is broken'
    ],
    correct: 1,
    explanation: 'When the fast line (blue) crosses above the slow line (red), it\'s like the race car taking the lead - buy signal!'
  },
  {
    question: 'What does a Moving Average (MA) do?',
    options: [
      'Makes prices go up',
      'Shows you every tiny price wiggle',
      'Smooths out bumpy prices to show the trend',
      'Predicts lottery numbers'
    ],
    correct: 2,
    explanation: 'MA smooths out all the bumpy price movements, like drawing a smooth line through a bumpy road!'
  },
  {
    question: 'What is a "Golden Cross"?',
    options: [
      'When you find gold while mining crypto',
      'When short MA crosses above long MA (bullish!)',
      'When the chart turns gold colored',
      'A special Bitcoin symbol'
    ],
    correct: 1,
    explanation: 'A Golden Cross happens when the short MA crosses above the long MA - it\'s a super bullish signal!'
  },
  {
    question: 'In Triple MA, what\'s the best setup for buying?',
    options: [
      'All three lines pointing down',
      'Lines are tangled and messy',
      'Fast > Medium > Slow (perfect stack up!)',
      'Only one line showing'
    ],
    correct: 2,
    explanation: 'The perfect stack is Fast on top, Medium in middle, Slow on bottom - like a burger! This means strong uptrend!'
  },
  {
    question: 'When RSI is below 30, the coin is...',
    options: [
      'Too expensive',
      'Just right',
      'Too cheap (oversold - might be time to buy)',
      'About to disappear'
    ],
    correct: 2,
    explanation: 'RSI below 30 means oversold - like finding something on sale! Might be a good buying opportunity.'
  },
  {
    question: 'What does the MACD histogram (bars) show you?',
    options: [
      'How many coins you own',
      'How far apart the two lines are',
      'The price of Bitcoin',
      'Your trading score'
    ],
    correct: 1,
    explanation: 'The histogram bars show the distance between the fast and slow lines - taller bars = stronger trend!'
  },
  {
    question: 'Why use THREE Moving Averages instead of just one?',
    options: [
      'They look prettier',
      'More lines = more signals means better confirmation',
      'It\'s required by law',
      'To confuse other traders'
    ],
    correct: 1,
    explanation: 'Using 3 MAs gives you confirmation from different timeframes - when all 3 agree, the signal is much stronger!'
  },
  {
    question: 'What\'s the BEST way to use these indicators with your trading bot?',
    options: [
      'Pick one indicator and use only that',
      'Ignore all indicators',
      'Combine multiple indicators for confirmation',
      'Let the bot guess randomly'
    ],
    correct: 2,
    explanation: 'Combining indicators is like double-checking your homework - you get better, more reliable signals!'
  }
]

export default function ExamPage() {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>(Array(10).fill(-1))
  const [showResults, setShowResults] = useState(false)
  const [score, setScore] = useState(0)
  const [tier, setTier] = useState('')
  const [showConfetti, setShowConfetti] = useState(false)
  const [previousScore, setPreviousScore] = useState<number | null>(null)

  useEffect(() => {
    const progress = getProgress()
    if (progress.examScores.main) {
      setPreviousScore(progress.examScores.main.score)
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
    // Calculate score
    let correct = 0
    questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correct) {
        correct++
      }
    })

    const percentage = (correct / questions.length) * 100
    setScore(percentage)

    const earnedTier = saveExamScore('main', percentage, selectedAnswers)
    setTier(earnedTier)
    setShowResults(true)

    // Show confetti for passing grades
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
          {/* Results Card */}
          <div className="glass rounded-2xl border-2 border-purple-500/30 overflow-hidden">
            {/* Header */}
            <div className={`bg-gradient-to-r ${getTierColor(tier)} p-8 text-center`}>
              <div className="text-8xl mb-4">{getTierEmoji(tier)}</div>
              <h1 className="text-5xl font-bold text-white mb-2">
                {passed ? 'Congratulations!' : 'Keep Learning!'}
              </h1>
              <p className="text-xl text-white/90">
                You scored {Math.round(score)}% - {tier} Tier
              </p>
            </div>

            {/* Score Details */}
            <div className="p-8">
              {/* Score Bar */}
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

              {/* Tier Breakdown */}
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

              {/* Improvement Badge */}
              {isImprovement && (
                <div className="bg-gradient-to-r from-green-900/30 to-emerald-900/30 border border-green-500/30 rounded-lg p-4 mb-6">
                  <div className="flex items-center gap-3">
                    <span className="text-4xl">📈</span>
                    <div>
                      <div className="text-green-400 font-bold">Improvement!</div>
                      <div className="text-sm text-gray-400">
                        You improved from {Math.round(previousScore!)}% to {Math.round(score)}%
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Message */}
              <div className="bg-gray-900/50 rounded-lg p-6 mb-6">
                <p className="text-gray-300 text-center text-lg">
                  {tier === 'Gold Pro' && "Outstanding! You've mastered the indicators! You're ready to trade like a pro! 🌟"}
                  {tier === 'Gold' && "Outstanding! You've mastered the indicators! You're ready to trade like a pro! 🌟"}
                  {tier === 'Silver' && "Great job! You have a solid understanding. Review the lessons one more time to reach Gold! 🎯"}
                  {tier === 'Bronze' && "Good start! You're getting the hang of it. Review the lessons and try again! 💪"}
                  {tier === 'Fruit' && "Keep learning! Go back to the lessons and study each indicator carefully. You've got this! 📚"}
                </p>
              </div>

              {/* Answer Review */}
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

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={handleRetake}
                  className="flex-1 px-6 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold rounded-lg hover:from-blue-600 hover:to-purple-700 transition"
                >
                  Retake Exam 🔄
                </button>
                <Link
                  href="/become-pro/bonus"
                  className="flex-1 px-6 py-4 bg-gradient-to-r from-orange-500 to-red-600 text-white font-bold rounded-lg hover:from-orange-600 hover:to-red-700 transition text-center"
                >
                  Try Bonus Exam 🎓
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
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-block p-4 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full mb-4">
            <span className="text-5xl">📝</span>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">
            Main Indicator Exam
          </h1>
          <p className="text-gray-400">
            Test your knowledge of RSI, MACD, MA, and Triple MA
          </p>
        </div>

        {/* Progress */}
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
              className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300"
              style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Question Card */}
        <div className="glass rounded-2xl border-2 border-gray-800 overflow-hidden mb-8">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6">
            <h2 className="text-2xl font-bold text-white">
              {currentQ.question}
            </h2>
          </div>

          <div className="p-8">
            {/* Options */}
            <div className="space-y-4 mb-8">
              {currentQ.options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAnswerSelect(idx)}
                  className={`w-full p-6 rounded-xl text-left transition transform hover:scale-102 ${
                    selectedAnswers[currentQuestion] === idx
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white border-2 border-blue-400 shadow-lg shadow-blue-500/50'
                      : 'bg-gray-800 text-gray-300 border-2 border-gray-700 hover:bg-gray-700'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                      selectedAnswers[currentQuestion] === idx
                        ? 'bg-white text-blue-600'
                        : 'bg-gray-700 text-gray-400'
                    }`}>
                      {String.fromCharCode(65 + idx)}
                    </div>
                    <span className="text-lg">{option}</span>
                  </div>
                </button>
              ))}
            </div>

            {/* Navigation */}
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
                  className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-purple-700 transition"
                >
                  Next →
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Back Link */}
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
