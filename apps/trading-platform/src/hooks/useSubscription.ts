import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/components/auth/AuthProvider'

export interface UserProfile {
  id: string
  email: string
  subscription_tier: 'free' | 'premium' | 'pro'
  trading_command_user_id: string | null
  is_trading_command_active: boolean
  scanner_usage_count: number
  scanner_last_reset: string
}

export interface SubscriptionLimits {
  maxScansPerDay: number
  maxWatchlists: number
  maxWatchlistItems: number
  hasRealTimeData: boolean
  hasAdvancedAlerts: boolean
  hasAIAgent: boolean
  hasAPIAccess: boolean
  dataDelay: number // in minutes, 0 for real-time
}

const SUBSCRIPTION_LIMITS: Record<'free' | 'premium' | 'pro', SubscriptionLimits> = {
  free: {
    maxScansPerDay: 10,
    maxWatchlists: 1,
    maxWatchlistItems: 10,
    hasRealTimeData: false,
    hasAdvancedAlerts: false,
    hasAIAgent: false,
    hasAPIAccess: false,
    dataDelay: 15, // 15-minute delay
  },
  premium: {
    maxScansPerDay: Infinity,
    maxWatchlists: 5,
    maxWatchlistItems: 100,
    hasRealTimeData: true,
    hasAdvancedAlerts: true,
    hasAIAgent: true,
    hasAPIAccess: false,
    dataDelay: 0, // Real-time
  },
  pro: {
    maxScansPerDay: Infinity,
    maxWatchlists: Infinity,
    maxWatchlistItems: Infinity,
    hasRealTimeData: true,
    hasAdvancedAlerts: true,
    hasAIAgent: true,
    hasAPIAccess: true,
    dataDelay: 0, // Real-time
  },
}

export function useSubscription() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  // Fetch user profile with subscription info
  const { data: profile, isLoading } = useQuery({
    queryKey: ['user-profile', user?.id],
    queryFn: async () => {
      if (!user) return null

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (error) {
        // If profile doesn't exist, create it
        if (error.code === 'PGRST116') {
          const { data: newProfile, error: insertError } = await supabase
            .from('profiles')
            .insert({
              id: user.id,
              email: user.email || '',
              subscription_tier: 'free',
              scanner_usage_count: 0,
              scanner_last_reset: new Date().toISOString(),
            })
            .select()
            .single()

          if (insertError) throw insertError
          return newProfile as UserProfile
        }
        throw error
      }

      return data as UserProfile
    },
    enabled: !!user,
  })

  // Increment scanner usage
  const incrementScannerUsage = useMutation({
    mutationFn: async () => {
      if (!user || !profile) throw new Error('User not authenticated')

      // Check if we need to reset daily counter
      const lastReset = new Date(profile.scanner_last_reset)
      const now = new Date()
      const hoursSinceReset = (now.getTime() - lastReset.getTime()) / (1000 * 60 * 60)

      let newCount = profile.scanner_usage_count + 1
      let resetTime = profile.scanner_last_reset

      if (hoursSinceReset >= 24) {
        // Reset counter
        newCount = 1
        resetTime = now.toISOString()
      }

      const { error } = await supabase
        .from('profiles')
        .update({
          scanner_usage_count: newCount,
          scanner_last_reset: resetTime,
        })
        .eq('id', user.id)

      if (error) throw error

      return { count: newCount, resetTime }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-profile'] })
    },
  })

  // Check if user can perform scanner action
  const canScan = () => {
    if (!profile) return false

    const limits = SUBSCRIPTION_LIMITS[profile.subscription_tier]

    // Premium and Pro have unlimited scans
    if (limits.maxScansPerDay === Infinity) return true

    // Check if free user has scans remaining
    return profile.scanner_usage_count < limits.maxScansPerDay
  }

  // Get remaining scans
  const getRemainingScans = () => {
    if (!profile) return 0

    const limits = SUBSCRIPTION_LIMITS[profile.subscription_tier]

    if (limits.maxScansPerDay === Infinity) return Infinity

    return Math.max(0, limits.maxScansPerDay - profile.scanner_usage_count)
  }

  // Check if user has TradingCommandCenter subscription
  const hasTradingCommandAccess = profile?.is_trading_command_active || false

  // Get effective tier (TradingCommand users get premium features)
  const effectiveTier = hasTradingCommandAccess ? 'premium' : (profile?.subscription_tier || 'free')

  const limits = SUBSCRIPTION_LIMITS[effectiveTier]

  return {
    profile,
    isLoading,
    tier: effectiveTier,
    limits,
    hasTradingCommandAccess,
    canScan: canScan(),
    remainingScans: getRemainingScans(),
    incrementScannerUsage: incrementScannerUsage.mutate,
    isIncrementingUsage: incrementScannerUsage.isPending,
  }
}

// Hook for checking if a feature is available
export function useFeatureAccess(feature: keyof SubscriptionLimits) {
  const { limits, tier } = useSubscription()

  return {
    hasAccess: limits[feature] as boolean,
    tier,
    limits,
  }
}
