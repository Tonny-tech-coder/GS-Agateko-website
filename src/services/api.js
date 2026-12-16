import { localAdapter } from './localAdapter.js'
import { supabaseAdapter } from './supabaseAdapter.js'
import { DEFAULT_SETTINGS, DEFAULT_PROGRAMS } from './defaults.js'

const hasSupabase = Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY)
// Demo mode is only allowed while developing, or when explicitly switched on.
// This stops a live site from quietly saving parents' applications in their own browser.
const demoAllowed = import.meta.env.DEV || import.meta.env.VITE_ALLOW_DEMO === 'true'

const unavailable = (what) => () => Promise.reject(new Error(`NOT_CONFIGURED: ${what}`))

function pickAdapter() {
  if (hasSupabase) return supabaseAdapter
  if (demoAllowed) return localAdapter
  // Live site without a backend: reads return nothing, writes fail loudly.
  return {
    mode: 'unconfigured',
    getPublicNews: async () => [],
    getNewsItem: async () => null,
    getActiveAnnouncements: async () => [],
    getSettings: async () => DEFAULT_SETTINGS,
    getPrograms: async () => DEFAULT_PROGRAMS,
    getPublicEvents: async () => [],
    getGallery: async () => [],
    getSession: async () => null,
    signIn: unavailable('sign in'),
    signOut: async () => {},
    submitApplication: unavailable('application'),
    submitMessage: unavailable('message')
  }
}

export const api = pickAdapter()
export const backendMode = api.mode // 'supabase' | 'demo' | 'unconfigured'
