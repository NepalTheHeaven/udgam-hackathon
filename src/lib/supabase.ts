import { createClient, type SupabaseClient } from '@supabase/supabase-js';

interface SupabaseEnvConfig {
  url: string;
  key: string;
}

function readSupabaseEnv(): SupabaseEnvConfig {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? '').trim();
  const publishableKey = (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '').trim();

  return {
    url,
    key: serviceRoleKey || publishableKey,
  };
}

/**
 * Returns true when a valid Supabase project URL and API key are configured
 * in the runtime environment.
 */
export function isSupabaseConfigured(): boolean {
  const { url, key } = readSupabaseEnv();

  if (!url || !key) {
    return false;
  }

  if (
    url.includes('your-project-ref') ||
    key.includes('your_key') ||
    key.includes('your_service_role_key')
  ) {
    return false;
  }

  return /^https?:\/\/.+/.test(url);
}

/**
 * Creates a stateless server-side Supabase client using the service role key
 * when available, or the public publishable key for RLS-safe RPC calls.
 */
export function getSupabaseClient(): SupabaseClient {
  if (!isSupabaseConfigured()) {
    throw new Error(
      'Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or SUPABASE_SERVICE_ROLE_KEY).'
    );
  }

  const { url, key } = readSupabaseEnv();

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
