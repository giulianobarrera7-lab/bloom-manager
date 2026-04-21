/**
 * Cliente Supabase con Service Role Key.
 * Bypassa Row Level Security — úsalo solo para operaciones de lectura
 * privilegiada (contabilidad, reportes internos).
 * NUNCA expongas la service_role key en código público o cliente final.
 */
import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SERVICE_ROLE_KEY = import.meta.env.VITE_SUPABASE_SERVICE_ROLE_KEY;

export const supabaseAdmin = createClient<Database>(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});
