import { createClient } from '@supabase/supabase-js';
import { getSupabaseConfig } from './config';

export function createSupabaseServerClient() {
  const config = getSupabaseConfig();
  return config ? createClient(config.url, config.key) : null;
}
