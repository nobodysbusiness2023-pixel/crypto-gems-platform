# 🧠 SESSION MEMORY - READ THIS FIRST EVERY TIME!

## 🎯 CURRENT TASK
**Finalizing the ELITE MASTER PACKAGE for TCC War Academy**
- Market Intel Platform educational component
- User: Selena
- Project: crypto-gems-platform

---

## 📁 PROJECT STRUCTURE - CRITICAL PATHS

### War Academy Files (ELITE PACKAGE)
```
C:\Users\Selena\Desktop\crypto-gems-platform\apps\web\src\
├── app/become-pro/
│   ├── page.tsx                    # Main War Academy page
│   ├── bonus/page.tsx              # Bonus Advanced Exam (ELITE CONTENT)
│   └── exam/                       # Main exam directory
├── lib/become-pro/
│   ├── exam-questions.ts           # ALL 16 EXAM QUESTIONS (4 FREE + 12 ELITE)
│   └── storage.ts                  # Progress tracking & tier system
└── components/become-pro/
    └── Confetti.tsx                # Celebration animations
```

---

## 🎖️ WAR ACADEMY STRUCTURE

### FREE LESSONS (4)
1. RSI (Relative Strength Index)
2. MACD (Moving Average Convergence Divergence)
3. MA (Moving Average)
4. Triple MA (Three Moving Averages)

### ELITE MASTER PACKAGE - $29.99 (12 Premium Lessons)
5. Bollinger Bands
6. Stochastic Oscillator
7. Fibonacci Retracements
8. Volume Analysis
9. ATR (Average True Range)
10. OBV (On Balance Volume)
11. Ichimoku Cloud
12. VWAP (Volume Weighted Average Price)
13. Basic Candlesticks (Chart Reading)
14. Support & Resistance (Chart Reading)
15. Chart Patterns (Chart Reading)
16. **Trading Techniques (Long/Short) - GOD TIER 👑**

### BONUS EXAM
- Location: `apps/web/src/app/become-pro/bonus/page.tsx`
- 10 questions covering advanced indicators
- Tests: Bollinger Bands, Stochastic, Fibonacci, Volume, ATR, OBV, Ichimoku, VWAP
- Tier System: Fruit → Bronze → Silver → Gold Pro

---

## 🏆 WAR BADGE SYSTEM

**Rank Progression:**
- Recruit (starting rank)
- Lieutenant ⭐ (complete 3 lessons)
- Captain ⭐⭐ (complete 6 lessons)
- General ⭐⭐⭐⭐ (complete 12 lessons)
- **GOD TIER 👑✨💎** (complete Trading Techniques lesson)

**12 Exclusive Master Badges** (including 1 GOD TIER badge)

---

## 💾 STORAGE & PROGRESS
- Uses localStorage for progress tracking
- File: `apps/web/src/lib/become-pro/storage.ts`
- Tracks exam scores, tier earned, badges collected
- Exam tiers: Recruit → Lieutenant → Captain → General → GOD TIER

---

## 💳 MONETIZATION
- **Elite Master Package: $29.99**
- Stripe payment integration (placeholder ready)
- Unlocks 12 premium lessons + exclusive badges
- GOD TIER lesson included

---

## 🚀 DEVELOPMENT SERVER
- Dev server runs on: `http://localhost:3008` (or 3000 if available)
- Start command: `cd apps/web && npm run dev`
- Main site: http://localhost:3008
- War Academy: http://localhost:3008/become-pro
- Bonus Exam: http://localhost:3008/become-pro/bonus

---

## 🔑 KEY FILES TO REMEMBER

1. **README.md** - Full feature documentation
2. **exam-questions.ts** - All 16 lesson exams (10 questions each)
3. **bonus/page.tsx** - Bonus advanced exam (10 questions on elite indicators)
4. **storage.ts** - Progress tracking system
5. **become-pro/page.tsx** - MAIN PAGE with ELITE PACKAGE SALES SECTION (lines 343-526)

## 💰 ELITE PACKAGE SALES PAGE (CRITICAL!)
**Location:** `apps/web/src/app/become-pro/page.tsx` (lines 343-526)
- Shown ONLY when: User completes all 4 base lessons (70%+) AND hasn't purchased
- Glowing gradient background effects
- $29.99 pricing ($99.99 crossed out)
- All 12 elite lessons displayed with icons and descriptions
- GOD TIER lesson highlighted specially
- Stripe payment button placeholder (lines 507-518)
- Currently: Alert popup + auto-unlock for testing
- TODO: Replace with actual Stripe integration

---

## ⚠️ IMPORTANT NOTES
- Kid-friendly lessons with fun analogies
- 10-question exams per lesson
- Confetti animations on passing (70%+)
- Progress persists across sessions
- Elite content is premium ($29.99)

---

## 🎨 BRANDING
- Platform: **Trading Command Center Market Intelligence (TCCMI)**
- War Academy theme: Military ranks & badges
- Colors: Orange/Red gradients for elite content
- Emojis: Heavy use for engagement

---

## 📊 EXAM SCORING
- Fruit Tier: < 70% 🍎
- Bronze Tier: 70-84% 🥉
- Silver Tier: 85-94% 🥈
- Gold/Gold Pro: 95-100% 🥇
- GOD TIER: Complete Trading Techniques 👑

---

**Last Updated:** 2025-12-30
**Status:** Finalizing Elite Package
**Next:** Review and correct bonus exam folder per user request
