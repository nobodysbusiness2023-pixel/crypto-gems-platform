'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { saveExamScore, getTierEmoji, getTierColor, getProgress, ExamType, hasAdvancedAccess } from '@/lib/become-pro/storage'
import Confetti from '@/components/become-pro/Confetti'
import { examQuestions, examTitles, examIcons, examColors } from '@/lib/become-pro/exam-questions'

export default function IndicatorExamPage() {
  const params = useParams()
  const indicator = params.indicator as ExamType

  const questions = examQuestions[indicator as keyof typeof examQuestions]
  const title = examTitles[indicator as keyof typeof examTitles]
  const icon = examIcons[indicator as keyof typeof examIcons]
  const color = examColors[indicator as keyof typeof examColors]

  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>(Array(questions?.length || 10).fill(-1))
  const [showResults, setShowResults] = useState(false)
  const [score, setScore] = useState(0)
  const [tier, setTier] = useState('')
  const [showConfetti, setShowConfetti] = useState(false)
  const [previousScore, setPreviousScore] = useState<number | null>(null)

  useEffect(() => {
    if (!questions) return
    const progress = getProgress()
    const examResult = progress.examScores[indicator]
    if (examResult) {
      setPreviousScore(examResult.score)
    }
  }, [indicator, questions])

  if (!questions || !title) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center">
        <div className="text-center text-white">
          <h1 className="text-4xl font-bold mb-4">Exam Not Found</h1>
          <Link href="/become-pro" className="text-blue-400 hover:text-blue-300">
            ← Back to Lessons
          </Link>
        </div>
      </main>
    )
  }

  // Check if this is a bonus exam and user has unlocked it
  const bonusExams = ['bollinger-bands', 'stochastic', 'fibonacci', 'volume', 'atr', 'obv', 'ichimoku', 'vwap', 'basic-candles', 'support-resistance', 'chart-patterns', 'trading-techniques']
  if (bonusExams.includes(indicator)) {
    const progress = getProgress()
    const baseIndicators = ['rsi', 'macd', 'ma', 'triple-ma']
    const allBasePassed = baseIndicators.every(id => {
      const score = progress.examScores[id as keyof typeof progress.examScores]
      return score && score.score >= 70
    })
    const hasPurchased = hasAdvancedAccess()

    if (!allBasePassed || !hasPurchased) {
      const passedCount = baseIndicators.filter(id => {
        const score = progress.examScores[id as keyof typeof progress.examScores]
        return score && score.score >= 70
      }).length

      return (
        <main className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
          <Header />
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex items-center justify-center min-h-[70vh]">
            <div className="text-center">
              <div className="text-8xl mb-6">🔒</div>
              <h1 className="text-4xl font-bold text-white mb-4">Elite Master Mission Locked</h1>

              {!allBasePassed ? (
                <>
                  <p className="text-xl text-yellow-400 mb-4">
                    Step 1: Pass all 4 base missions first!
                  </p>
                  <p className="text-gray-400 mb-8">
                    Progress: {passedCount}/4 base missions passed (70%+ required)
                  </p>
                </>
              ) : (
                <>
                  <p className="text-xl text-yellow-400 mb-4">
                    🎉 Base missions complete! Now unlock the Elite Master Package!
                  </p>
                  <div className="bg-black/40 rounded-xl p-6 mb-6 border-2 border-yellow-500/50 max-w-md mx-auto">
                    <div className="text-5xl font-black bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent mb-2">
                      $29.99
                    </div>
                    <p className="text-purple-400 text-sm font-semibold mb-2">+ 8 Exclusive Master Badges 🏅</p>
                    <p className="text-gray-300 text-xs">All 8 elite indicators • Lifetime access</p>
                  </div>
                </>
              )}

              <Link
                href="/become-pro"
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold rounded-lg hover:from-blue-600 hover:to-purple-700 transition inline-block"
              >
                ← {!allBasePassed ? 'Back to War Academy' : 'Unlock Elite Package'}
              </Link>
            </div>
          </div>
          <Footer />
        </main>
      )
    }
  }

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

    const earnedTier = saveExamScore(indicator, percentage, selectedAnswers)
    setTier(earnedTier)
    setShowResults(true)

    if (percentage >= 70) {
      setShowConfetti(true)
      setTimeout(() => setShowConfetti(false), 5000)
    }
  }

  const handleRetake = () => {
    setCurrentQuestion(0)
    setSelectedAnswers(Array(questions.length).fill(-1))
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
          <div className="glass rounded-2xl border-2 border-purple-500/30 overflow-hidden">
            <div className={`bg-gradient-to-r ${getTierColor(tier)} p-8 text-center`}>
              <div className="text-8xl mb-4">{getTierEmoji(tier)}</div>
              <h1 className="text-5xl font-bold text-white mb-2">
                {passed ? `${icon} Certified!` : 'Keep Learning!'}
              </h1>
              <p className="text-xl text-white/90">
                {title} Score: {Math.round(score)}% - {tier} Tier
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

              <div className="bg-gray-900/50 rounded-lg p-6 mb-6">
                <p className="text-gray-300 text-center text-lg">
                  {tier === 'Gold Pro' && `Amazing! You're a ${title.replace(' Exam', '')} master! 🌟`}
                  {tier === 'Gold' && `Amazing! You're a ${title.replace(' Exam', '')} master! 🌟`}
                  {tier === 'Silver' && `Great job! You have solid knowledge. One more try for Gold! 🎯`}
                  {tier === 'Bronze' && `Good work! Review the lesson and try again for a higher tier! 💪`}
                  {tier === 'Fruit' && `Keep learning! Go back to the lesson and study carefully. You've got this! 📚`}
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
                  className={`flex-1 px-6 py-4 bg-gradient-to-r ${color} text-white font-bold rounded-lg hover:opacity-90 transition`}
                >
                  Retake Exam 🔄
                </button>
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
          <div className={`inline-block p-4 bg-gradient-to-r ${color} rounded-full mb-4`}>
            <span className="text-5xl">{icon}</span>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">
            {title}
          </h1>
          <p className="text-gray-400">
            Earn your {title.replace(' Exam', '')} certification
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
              className={`h-full bg-gradient-to-r ${color} transition-all duration-300`}
              style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="glass rounded-2xl border-2 border-gray-800 overflow-hidden mb-8">
          <div className={`bg-gradient-to-r ${color} p-6`}>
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
                      ? `bg-gradient-to-r ${color} text-white border-2 border-white/30 shadow-lg`
                      : 'bg-gray-800 text-gray-300 border-2 border-gray-700 hover:bg-gray-700'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                      selectedAnswers[currentQuestion] === idx
                        ? 'bg-white text-gray-900'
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
                  className={`px-6 py-3 bg-gradient-to-r ${color} text-white font-semibold rounded-lg hover:opacity-90 transition`}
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
