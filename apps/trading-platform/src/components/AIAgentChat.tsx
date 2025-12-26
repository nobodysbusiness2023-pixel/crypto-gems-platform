'use client'

import { useState, useRef, useEffect } from 'react'
import { useSubscription } from '@/hooks/useSubscription'
import { useAuth } from './auth/AuthProvider'
import { useAuthModal } from '@/contexts/AuthModalContext'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export default function AIAgentChat() {
  const { user } = useAuth()
  const { showAuthModal } = useAuthModal()
  const { limits, hasTradingCommandAccess, tier } = useSubscription()
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isCallMode, setIsCallMode] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Check if user has access to AI Agent
  const hasAccess = limits.hasAIAgent || hasTradingCommandAccess

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Welcome message for first-time users
  useEffect(() => {
    if (isOpen && messages.length === 0 && hasAccess) {
      setMessages([{
        id: '1',
        role: 'assistant',
        content: `🧙‍♂️ Greetings! I'm the Crypto Wizard${hasTradingCommandAccess ? ' (TradingCommandCenter Premium)' : ''}, your mystical guide through the crypto realms. I can help you:\n\n💎 Discover hidden gems with ancient algorithms\n📊 Scry market trends through the crystal ball\n🐳 Track whale movements across the blockchain seas\n📈 Decode technical indicators with wizardry\n🔔 Conjure custom alerts for your portfolio\n📞 Summon me for a call if you need deeper insights\n\nWhat magical crypto knowledge do you seek today?`,
        timestamp: new Date(),
      }])
    }
  }, [isOpen, hasAccess, hasTradingCommandAccess])

  const sendMessage = async () => {
    if (!inputValue.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue,
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue('')
    setIsLoading(true)

    try {
      // TODO: Replace with actual AI API call (OpenAI, Anthropic, etc.)
      // For now, simulate response
      await new Promise(resolve => setTimeout(resolve, 1500))

      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: getSmartResponse(inputValue),
        timestamp: new Date(),
      }

      setMessages(prev => [...prev, aiResponse])
    } catch (error) {
      console.error('AI Agent error:', error)
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: '❌ Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
      }])
    } finally {
      setIsLoading(false)
    }
  }

  // Smart response generator (placeholder until AI API is connected)
  const getSmartResponse = (query: string): string => {
    const lowerQuery = query.toLowerCase()

    if (lowerQuery.includes('gem') || lowerQuery.includes('find')) {
      return `🔍 Based on current market analysis:\n\n1. **$XYZ** - Up 45% volume, breaking resistance at $0.08\n2. **$ABC** - Whale accumulation detected, RSI oversold\n3. **$DEF** - New partnership announced, low mcap ($5M)\n\nWant me to dive deeper into any of these? I can also schedule a call to discuss your strategy!`
    }

    if (lowerQuery.includes('whale') || lowerQuery.includes('movement')) {
      return `🐳 Recent whale activity:\n\n• **BTC**: 2,500 BTC moved to unknown wallet (15 min ago)\n• **ETH**: Large buy order detected on Binance ($12M)\n• **SOL**: Whale wallet added 50K SOL position\n\nThese could signal major moves. Want alerts set up for specific tokens?`
    }

    if (lowerQuery.includes('call') || lowerQuery.includes('talk') || lowerQuery.includes('phone')) {
      return `📞 **Schedule a Call with AI Agent**\n\nI can call you to discuss:\n✓ Portfolio review\n✓ Entry/exit strategies\n✓ Risk management\n✓ Market outlook\n\nWhat time works best for you? (US hours: 9AM-9PM EST)`
    }

    if (lowerQuery.includes('alert') || lowerQuery.includes('notification')) {
      return `🔔 I can set up advanced alerts for:\n\n• Price targets (above/below)\n• Volume spikes (% increase)\n• Whale movements (large transfers)\n• RSI/MACD signals\n• Social sentiment changes\n\nWhich type interests you? I'll configure it right away!`
    }

    if (lowerQuery.includes('risk') || lowerQuery.includes('safe')) {
      return `⚠️ **Risk Assessment**\n\nCurrent market risk: **MEDIUM**\n\n📊 Factors:\n• BTC dominance: 54% (stable)\n• Fear & Greed: 62 (Greed)\n• Stablecoin inflows: Moderate\n\nRecommendation: Good time for measured entries, but keep 20-30% in stables for dips.`
    }

    return `I understand you're asking about: "${query}"\n\nI can help with:\n💎 Finding gems\n📊 Market analysis\n🐳 Whale tracking\n🔔 Setting alerts\n📞 Scheduling a call\n\nWhat specifically would you like to explore?`
  }

  const initiateCall = () => {
    setIsCallMode(true)
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      role: 'assistant',
      content: `📞 **Initiating AI Agent Call...**\n\nI'll call you in the next 2-3 minutes at the number on file.\n\nWhile we wait, any specific topics you want to cover?`,
      timestamp: new Date(),
    }])
  }

  if (!hasAccess) {
    return (
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={showAuthModal}
          className="relative glass rounded-full p-4 border border-purple-500/50 hover:border-purple-500 transition group"
        >
          <div className="text-2xl">🧙‍♂️</div>
          <div className="absolute -top-2 -right-2">
            <span className="flex h-6 w-6">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-6 w-6 bg-purple-500 items-center justify-center text-white text-xs font-bold">
                🔒
              </span>
            </span>
          </div>

          {/* Hover tooltip */}
          <div className="absolute bottom-full right-0 mb-2 w-64 glass rounded-lg p-4 border border-purple-500/50 opacity-0 group-hover:opacity-100 transition pointer-events-none">
            <div className="text-sm text-white font-semibold mb-2">
              🧙‍♂️ Crypto Wizard - Premium Feature
            </div>
            <p className="text-xs text-gray-300 mb-3">
              Chat or call with the mystical Crypto Wizard. Create an account at oiebet.cc to access.
            </p>
            <a
              href="https://oiebet.cc"
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full px-3 py-2 bg-gradient-to-r from-purple-500 to-pink-600 text-white text-xs font-bold rounded text-center pointer-events-auto"
            >
              Create Account at oiebet.cc
            </a>
          </div>
        </button>
      </div>
    )
  }

  return (
    <>
      {/* Floating Chat Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-40 glass rounded-full p-4 border border-purple-500 hover:border-purple-400 transition group shadow-lg shadow-purple-500/20"
        >
          <div className="text-2xl animate-pulse">🧙‍♂️</div>
          {hasTradingCommandAccess && (
            <div className="absolute -top-2 -left-2">
              <span className="px-2 py-0.5 bg-gradient-to-r from-orange-500 to-pink-600 text-white text-[10px] font-bold rounded-full">
                TCC
              </span>
            </div>
          )}
          <div className="absolute -top-2 -right-2">
            <span className="flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </span>
          </div>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-96 h-[600px] glass rounded-lg border border-purple-500/50 shadow-2xl shadow-purple-500/20 flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-700">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className="text-2xl">🧙‍♂️</div>
                <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-gray-900"></div>
              </div>
              <div>
                <div className="font-bold text-white">Crypto Wizard</div>
                <div className="text-xs text-gray-400">
                  {tier === 'premium' && hasTradingCommandAccess ? 'TradingCommandCenter Premium' : 'Premium Member'}
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={initiateCall}
                className="px-3 py-1.5 bg-green-500/20 text-green-400 rounded hover:bg-green-500/30 transition text-xs font-medium border border-green-500/30"
              >
                📞 Call Me
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-white transition"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg p-3 ${
                    message.role === 'user'
                      ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white'
                      : 'bg-gray-800/50 text-gray-200 border border-gray-700'
                  }`}
                >
                  <div className="text-sm whitespace-pre-wrap">{message.content}</div>
                  <div className="text-[10px] mt-1 opacity-60">
                    {message.timestamp.toLocaleTimeString()}
                  </div>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-3">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-gray-700">
            <div className="flex space-x-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Ask me anything about crypto..."
                className="flex-1 px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:border-purple-500"
                disabled={isLoading}
              />
              <button
                onClick={sendMessage}
                disabled={isLoading || !inputValue.trim()}
                className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-600 text-white font-medium rounded-lg hover:from-purple-600 hover:to-pink-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Send
              </button>
            </div>
            <div className="mt-2 text-[10px] text-gray-500 text-center">
              AI-powered insights • Real-time market analysis
            </div>
          </div>
        </div>
      )}
    </>
  )
}
