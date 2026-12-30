import { getSupabase } from './supabase';

// Usage: `sb().from('services')...` — fetches the shared client lazily.
export function sb() {
  return getSupabase();
}
