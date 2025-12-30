'use client'

import { useState } from 'react'

interface LessonContent {
  intro: string
  howItWorks: string[]
  formula: string
  tradingStrategies: string[]
  botUsage: string[]
  proTips: string[]
}

interface Lesson {
  id: string
  title: string
  icon: string
  description: string
  color: string
  content: LessonContent
}

interface LessonSectionProps {
  lesson: Lesson
  isCompleted: boolean
  onComplete: () => void
}

export default function LessonSection({ lesson, isCompleted, onComplete }: LessonSectionProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [currentSection, setCurrentSection] = useState(0)

  const sections = [
    { title: 'Introduction', icon: '📖' },
    { title: 'How It Works', icon: '⚙️' },
    { title: 'Trading Strategies', icon: '🎯' },
    { title: 'Using with Bots', icon: '🤖' },
    { title: 'Pro Tips', icon: '💡' }
  ]

  const handleComplete = () => {
    if (!isCompleted && currentSection === sections.length - 1) {
      onComplete()
    }
  }

  const nextSection = () => {
    if (currentSection < sections.length - 1) {
      setCurrentSection(currentSection + 1)
    } else {
      handleComplete()
    }
  }

  const prevSection = () => {
    if (currentSection > 0) {
      setCurrentSection(currentSection - 1)
    }
  }

  return (
    <div className={`glass rounded-xl border-2 ${isCompleted ? 'border-green-500/30' : 'border-gray-800'} overflow-hidden transition-all`}>
      {/* Header */}
      <div
        className={`bg-gradient-to-r ${lesson.color} p-6 cursor-pointer hover:opacity-90 transition`}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="text-5xl">{lesson.icon}</div>
            <div>
              <h3 className="text-2xl font-bold text-white">{lesson.title}</h3>
              <p className="text-white/80 text-sm">{lesson.description}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {isCompleted && (
              <div className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                ✓ Completed
              </div>
            )}
            <div className="text-2xl text-white">
              {isExpanded ? '▼' : '▶'}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      {isExpanded && (
        <div className="p-6">
          {/* Section Navigation */}
          <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
            {sections.map((section, index) => (
              <button
                key={index}
                onClick={() => setCurrentSection(index)}
                className={`px-4 py-2 rounded-lg font-semibold text-sm whitespace-nowrap transition ${
                  currentSection === index
                    ? 'bg-gradient-to-r ' + lesson.color + ' text-white'
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                }`}
              >
                {section.icon} {section.title}
              </button>
            ))}
          </div>

          {/* Section Content */}
          <div className="bg-gray-900/50 rounded-lg p-6 mb-6 min-h-[300px]">
            {/* Introduction */}
            {currentSection === 0 && (
              <div className="space-y-4">
                <h4 className="text-xl font-bold text-white flex items-center gap-2">
                  <span>📖</span> What is {lesson.title}?
                </h4>
                <p className="text-gray-300 text-lg leading-relaxed">
                  {lesson.content.intro}
                </p>
              </div>
            )}

            {/* How It Works */}
            {currentSection === 1 && (
              <div className="space-y-4">
                <h4 className="text-xl font-bold text-white flex items-center gap-2">
                  <span>⚙️</span> How It Works
                </h4>
                <ul className="space-y-3">
                  {lesson.content.howItWorks.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="text-2xl mt-1">✨</span>
                      <span className="text-gray-300 text-lg">{point}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 p-4 bg-gray-800/50 rounded-lg border border-gray-700">
                  <div className="text-sm font-mono text-blue-400 whitespace-pre-line">
                    {lesson.content.formula}
                  </div>
                </div>
              </div>
            )}

            {/* Trading Strategies */}
            {currentSection === 2 && (
              <div className="space-y-4">
                <h4 className="text-xl font-bold text-white flex items-center gap-2">
                  <span>🎯</span> Trading Strategies
                </h4>
                <div className="space-y-4">
                  {lesson.content.tradingStrategies.map((strategy, idx) => (
                    <div key={idx} className="p-4 bg-gradient-to-r from-blue-900/20 to-purple-900/20 rounded-lg border border-blue-500/20">
                      <p className="text-gray-200 text-lg">{strategy}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Bot Usage */}
            {currentSection === 3 && (
              <div className="space-y-4">
                <h4 className="text-xl font-bold text-white flex items-center gap-2">
                  <span>🤖</span> Using with Trading Bots
                </h4>
                <ul className="space-y-3">
                  {lesson.content.botUsage.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="text-2xl mt-1">🔧</span>
                      <span className="text-gray-300 text-lg">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Pro Tips */}
            {currentSection === 4 && (
              <div className="space-y-4">
                <h4 className="text-xl font-bold text-white flex items-center gap-2">
                  <span>💡</span> Pro Tips
                </h4>
                <div className="space-y-4">
                  {lesson.content.proTips.map((tip, idx) => (
                    <div key={idx} className="p-4 bg-gradient-to-r from-yellow-900/20 to-orange-900/20 rounded-lg border border-yellow-500/20">
                      <p className="text-gray-200 text-lg">{tip}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Navigation Buttons */}
          <div className="flex justify-between items-center">
            <button
              onClick={prevSection}
              disabled={currentSection === 0}
              className={`px-6 py-3 rounded-lg font-semibold ${
                currentSection === 0
                  ? 'bg-gray-800 text-gray-600 cursor-not-allowed'
                  : 'bg-gray-700 text-white hover:bg-gray-600'
              }`}
            >
              ← Previous
            </button>

            <div className="text-sm text-gray-400">
              {currentSection + 1} / {sections.length}
            </div>

            <button
              onClick={nextSection}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-lg hover:from-blue-600 hover:to-purple-700 transition"
            >
              {currentSection === sections.length - 1 ? (isCompleted ? 'Review Complete ✓' : 'Mark Complete ✓') : 'Next →'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
