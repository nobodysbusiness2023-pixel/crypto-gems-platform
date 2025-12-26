'use client'

import { Suspense } from 'react'
import Link from 'next/link'
import MoversGrid from '@/components/MoversGrid'
import GoLiveButton from '@/components/GoLiveButton'
import Footer from '@/components/Footer'

export default function MoversPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className="container mx-auto px-4 py-6">
        {/* Navigation Bar */}
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center space-x-2 text-gray-400 hover:text-white transition group"
          >
            <svg
              className="w-5 h-5 transform group-hover:-translate-x-1 transition"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span className="font-medium">Back to Home</span>
          </Link>
        </div>

        {/* GO LIVE Button */}
        <div className="mb-8 flex justify-center">
          <GoLiveButton />
        </div>

        {/* Main Movers Grid - Full Width */}
        <div className="max-w-7xl mx-auto">
          <Suspense fallback={<div className="glass rounded-lg p-6 h-[600px] animate-pulse"></div>}>
            <MoversGrid />
          </Suspense>
        </div>

        {/* Footer */}
        <Footer />
      </div>
    </div>
  )
}
