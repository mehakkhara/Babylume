// Must come first: it reads the email-link result out of the URL before the
// Supabase client below consumes and clears it.
import './authLanding'
import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// When env vars are missing we export null so the app can fall back to
// guest mode (localStorage / IndexedDB) without crashing.
export const supabase = url && anonKey ? createClient(url, anonKey) : null

export const isSupabaseConfigured = Boolean(supabase)
