'use client'

import Link from 'next/link'

export default function Header() {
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
            </nav>
          </div>
        </div>
      </header>
    </>
  )
}
