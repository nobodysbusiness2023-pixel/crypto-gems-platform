'use client'

import { useState } from 'react'
import { supabase, isSupabaseAvailable } from '@/lib/supabase'

interface AuthModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess?: () => void
}

export default function AuthModal({ isOpen, onClose, onSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    // Check if Supabase is configured
    if (!isSupabaseAvailable() || !supabase) {
      setError('Authentication is not configured yet. Please use your Oiebet.cc login.')
      setLoading(false)
      return
    }

    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email,
          password,
        })
        if (error) throw error
        setError('Check your email for confirmation link!')
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        if (error) throw error
        onSuccess?.()
        onClose()
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred')
    } finally {
      setLoading(false)
    }
  }


  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <div className="relative glass rounded-lg p-8 w-full max-w-md border border-gray-700 text-center">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white"
        >
          ✕
        </button>

        <div className="text-6xl mb-4">🔐</div>

        <h2 className="text-2xl font-bold text-white mb-4">
          Account Access
        </h2>

        <p className="text-gray-300 mb-6">
          Create an account or sign in at oiebet.cc to access premium features of Trading Command Center Market Intelligence.
        </p>

        <div className="space-y-3">
          <a
            href="https://oiebet.cc"
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold rounded-lg hover:from-blue-600 hover:to-purple-700 transition"
          >
            Go to oiebet.cc
          </a>

          <div className="pt-4 border-t border-gray-700">
            <p className="text-xs text-gray-400">
              Already have an account? Visit oiebet.cc to sign in and access all premium features.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
