import { createClient } from '@supabase/supabase-js';
import type { Database } from '../types/supabase';

// PRODUCTION CONFIGURATION - Real Supabase credentials
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// REAL CONFIGURATION CHECK - No demo mode
const hasValidConfig = supabaseUrl && 
                     supabaseAnonKey && 
                     supabaseUrl !== 'your_supabase_url_here' && 
                     supabaseAnonKey !== 'your_supabase_anon_key_here' &&
                     supabaseUrl.startsWith('https://') &&
                     supabaseUrl.includes('.supabase.co');

// Validate URL format
let validatedUrl = supabaseUrl;
if (supabaseUrl && supabaseUrl !== 'your_supabase_url_here') {
  try {
    new URL(supabaseUrl);
  } catch (error) {
    console.error('❌ Invalid Supabase URL format:', supabaseUrl);
    console.error('Expected format: https://your-project-ref.supabase.co');
  }
}

// PRODUCTION CLIENT - Real Supabase connection with enhanced configuration
export const supabase = hasValidConfig ? createClient<Database>(
  validatedUrl, 
  supabaseAnonKey,
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
      flowType: 'pkce',
      // Enhanced auth configuration for better reliability
      storage: window.localStorage,
      storageKey: 'taskafrik-auth-token',
      debug: false
    },
    global: {
      headers: {
        'X-Client-Info': 'taskafrik-web-production'
      }
    },
    db: {
      schema: 'public'
    },
    // Enhanced realtime configuration
    realtime: {
      params: {
        eventsPerSecond: 10
      }
    }
  }
) : null;

// PRODUCTION CONNECTION TEST with retry logic
async function testSupabaseConnection(): Promise<boolean> {
  if (!hasValidConfig || !supabase) return false;
  
  // Retry connection test up to 3 times
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const { error } = await supabase.from('profiles').select('count').limit(1);
      if (!error) {
        console.log(`✅ SUPABASE: Connection test successful (attempt ${attempt})`);
        return true;
      }
      console.warn(`⚠️ SUPABASE: Connection test failed (attempt ${attempt}):`, error);
    } catch (error) {
      console.warn(`⚠️ SUPABASE: Connection test error (attempt ${attempt}):`, error);
    }
    
    // Wait before retry (except on last attempt)
    if (attempt < 3) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
  
  console.error('❌ SUPABASE: Connection test failed after 3 attempts');
  return false;
}

// Export config status for components to check
export const supabaseConfigured = hasValidConfig;
export { hasValidConfig as supabaseConnected };

// PRODUCTION CONNECTION VERIFICATION
if (hasValidConfig && supabase) {
  testSupabaseConnection().then(connected => {
    if (connected) {
      console.log('✅ PRODUCTION: Supabase connection successful');
      console.log('✅ PRODUCTION: Using URL:', supabaseUrl);
      console.log('✅ PRODUCTION: Auth storage key: taskafrik-auth-token');
    } else {
      console.error('❌ PRODUCTION: Supabase connection failed - check configuration');
    }
  });
} else {
  console.error('⚠️ PRODUCTION: Supabase not configured properly');
  console.error('Missing URL:', !supabaseUrl);
  console.error('Missing Key:', !supabaseAnonKey);
  console.error('Current URL:', supabaseUrl);
}

// PRODUCTION AUTH LISTENER with enhanced logging
if (hasValidConfig && supabase) {
  supabase.auth.onAuthStateChange((event, session) => {
    console.log('🔄 SUPABASE AUTH EVENT:', event, 'User ID:', session?.user?.id);
    console.log('📧 SUPABASE AUTH EMAIL:', session?.user?.email);
    console.log('⏰ SUPABASE SESSION EXPIRES:', session?.expires_at);
  });
}