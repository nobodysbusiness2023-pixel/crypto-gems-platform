// LocalStorage utilities for Become Pro feature

export interface ExamResult {
  score: number
  tier: string
  date: string
  answers: number[]
}

export interface ProProgress {
  completedSections: string[]
  hasAdvancedPackage?: boolean // Paid unlock for advanced indicators
  examScores: {
    // Main 4 indicators
    rsi?: ExamResult
    macd?: ExamResult
    ma?: ExamResult
    'triple-ma'?: ExamResult
    // Bonus advanced indicators (PAID PACKAGE)
    'bollinger-bands'?: ExamResult
    stochastic?: ExamResult
    fibonacci?: ExamResult
    volume?: ExamResult
    atr?: ExamResult
    obv?: ExamResult
    ichimoku?: ExamResult
    vwap?: ExamResult
    // Chart reading fundamentals (PAID)
    'basic-candles'?: ExamResult
    'support-resistance'?: ExamResult
    'chart-patterns'?: ExamResult
    // Trading techniques (PAID - GOD TIER)
    'trading-techniques'?: ExamResult
  }
}

const STORAGE_KEY = 'tccmi_become_pro_progress'

export function getProgress(): ProProgress {
  if (typeof window === 'undefined') {
    return { completedSections: [], examScores: {} }
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      return JSON.parse(stored)
    }
  } catch (error) {
    console.error('Error reading progress from localStorage:', error)
  }

  return { completedSections: [], examScores: {} }
}

export function updateProgress(progress: Partial<ProProgress>) {
  if (typeof window === 'undefined') return

  try {
    const current = getProgress()
    const updated = { ...current, ...progress }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  } catch (error) {
    console.error('Error saving progress to localStorage:', error)
  }
}

export type ExamType =
  | 'rsi' | 'macd' | 'ma' | 'triple-ma'
  | 'bollinger-bands' | 'stochastic' | 'fibonacci' | 'volume'
  | 'atr' | 'obv' | 'ichimoku' | 'vwap'
  | 'basic-candles' | 'support-resistance' | 'chart-patterns'
  | 'trading-techniques'

export function saveExamScore(examType: ExamType, score: number, answers: number[]) {
  const tier = getTier(score)
  const current = getProgress()

  const examScore: ExamResult = {
    score,
    tier,
    date: new Date().toISOString(),
    answers
  }

  updateProgress({
    examScores: {
      ...current.examScores,
      [examType]: examScore
    }
  })

  return tier
}

export function getTier(score: number): string {
  if (score >= 100) return 'God Tier'
  if (score >= 96) return 'General'
  if (score >= 95) return 'Colonel'
  if (score >= 85) return 'Captain'
  if (score >= 70) return 'Lieutenant'
  return 'Recruit'
}

export function getTierEmoji(tier: string): string {
  switch (tier) {
    case 'God Tier':
      return '👑✨💎'
    case 'General':
      return '⭐⭐⭐⭐'
    case 'Colonel':
      return '⭐⭐⭐'
    case 'Captain':
      return '⭐⭐'
    case 'Lieutenant':
      return '⭐'
    default:
      return '🎯'
  }
}

export function getTierColor(tier: string): string {
  switch (tier) {
    case 'God Tier':
      return 'from-yellow-300 via-orange-400 to-yellow-500'
    case 'General':
      return 'from-yellow-400 to-yellow-600'
    case 'Colonel':
      return 'from-yellow-500 to-orange-500'
    case 'Captain':
      return 'from-blue-400 to-cyan-500'
    case 'Lieutenant':
      return 'from-green-400 to-emerald-500'
    default:
      return 'from-gray-400 to-gray-600'
  }
}

export function resetProgress() {
  if (typeof window === 'undefined') return
  localStorage.removeItem(STORAGE_KEY)
}

export function unlockAdvancedPackage() {
  if (typeof window === 'undefined') return
  const current = getProgress()
  updateProgress({ ...current, hasAdvancedPackage: true })
}

export function hasAdvancedAccess(): boolean {
  if (typeof window === 'undefined') return false
  const progress = getProgress()
  return progress.hasAdvancedPackage || false
}
