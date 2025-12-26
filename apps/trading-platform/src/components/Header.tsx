'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useAuth } from './auth/AuthProvider'
import { useAuthModal } from '@/contexts/AuthModalContext'

export default function Header() {
  const { user, signOut } = useAuth()
  const { showAuthModal } = useAuthModal()
  const [showUserMenu, setShowUserMenu] = useState(false)

  return (
    <>
      <header className="glass sticky top-0 z-50 border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-3">
              <div className="text-3xl">⚡</div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                  Trading Command Center
                </h1>
                <p className="text-xs text-gray-400">Market Intelligence</p>
              </div>
            </Link>

            <nav className="hidden md:flex items-center space-x-6">
              <Link href="/#gems" className="text-gray-300 hover:text-white transition">
                Hot Picks
              </Link>
              <Link href="/charts" className="text-gray-300 hover:text-white transition">
                Advanced Charts
              </Link>
              <Link href="/movers" className="text-gray-300 hover:text-white transition">
                Market Movers
              </Link>
              <Link href="/cycles" className="text-gray-300 hover:text-white transition">
                Market Cycles
              </Link>
              <Link href="/stablecoins" className="text-gray-300 hover:text-white transition">
                Stablecoin Pulse
              </Link>
              <Link href="/scanner" className="text-gray-300 hover:text-white transition">
                Scanner
              </Link>
              <Link href="/calculator" className="text-gray-300 hover:text-white transition">
                Calculator
              </Link>
              <Link href="/#news" className="text-gray-300 hover:text-white transition">
                News
              </Link>

              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center space-x-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition"
                  >
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                      {user.email?.[0].toUpperCase()}
                    </div>
                    <span className="text-white text-sm">{user.email}</span>
                  </button>

                  {showUserMenu && (
                    <div className="absolute right-0 mt-2 w-48 glass rounded-lg border border-gray-700 py-2">
                      <button
                        onClick={() => {
                          signOut()
                          setShowUserMenu(false)
                        }}
                        className="w-full px-4 py-2 text-left text-red-400 hover:bg-gray-800 transition"
                      >
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <a
                  href="https://oiebet.cc"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium rounded-lg hover:from-blue-600 hover:to-purple-700 transition"
                >
                  Sign Up
                </a>
              )}
            </nav>
          </div>
        </div>
      </header>
    </>
  )
}
