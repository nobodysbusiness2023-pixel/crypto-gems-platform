import { createClient, SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

// Check if Supabase is configured
const isSupabaseConfigured = supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl !== 'YOUR_PROJECT_URL_HERE' &&
  supabaseAnonKey !== 'YOUR_ANON_KEY_HERE' &&
  supabaseUrl.includes('supabase.co')

// Create Supabase client only if properly configured
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null as any // Mock client for development without Supabase

// Helper to check if Supabase is available
export const isSupabaseAvailable = () => isSupabaseConfigured

// Database Types
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          display_name: string | null
          avatar_url: string | null
          subscription_tier: 'free' | 'premium' | 'pro'
          trading_command_user_id: string | null
          is_trading_command_active: boolean
          scanner_usage_count: number
          scanner_last_reset: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          display_name?: string | null
          avatar_url?: string | null
          subscription_tier?: 'free' | 'premium' | 'pro'
          trading_command_user_id?: string | null
          is_trading_command_active?: boolean
        }
        Update: {
          display_name?: string | null
          avatar_url?: string | null
          subscription_tier?: 'free' | 'premium' | 'pro'
          trading_command_user_id?: string | null
          is_trading_command_active?: boolean
          scanner_usage_count?: number
          scanner_last_reset?: string
        }
      }
      watchlists: {
        Row: {
          id: string
          user_id: string
          name: string
          is_default: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id: string
          name: string
          is_default?: boolean
        }
        Update: {
          name?: string
          is_default?: boolean
        }
      }
      watchlist_items: {
        Row: {
          watchlist_id: string
          token_id: string
          notes: string | null
          created_at: string
        }
        Insert: {
          watchlist_id: string
          token_id: string
          notes?: string | null
        }
        Update: {
          notes?: string | null
        }
      }
    }
  }
}
