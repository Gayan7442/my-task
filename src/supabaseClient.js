import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

export let supabase = null
export let supabaseConfigError = ''

if (!supabaseUrl) {
  supabaseConfigError = 'Set VITE_SUPABASE_URL in the .env file.'
} else if (!supabaseAnonKey) {
  supabaseConfigError = 'Set VITE_SUPABASE_ANON_KEY in the .env file.'
} else {
  try {
    const parsedUrl = new URL(supabaseUrl)
    if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
      throw new Error('VITE_SUPABASE_URL must use HTTP or HTTPS.')
    }

    supabase = createClient(supabaseUrl, supabaseAnonKey)
  } catch (error) {
    supabaseConfigError = error instanceof Error
      ? error.message
      : 'Could not initialize the Supabase client.'
  }
}
