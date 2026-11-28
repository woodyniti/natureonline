import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { APP_CONFIG } from './constants';

let supabaseInstance: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (supabaseInstance) return supabaseInstance;

  let url: string = APP_CONFIG.DEFAULT_SUPABASE_URL;
  let key: string = APP_CONFIG.DEFAULT_SUPABASE_ANON_KEY;

  if (typeof window !== 'undefined') {
    const storedUrl = localStorage.getItem('shopflow_url');
    const storedKey = localStorage.getItem('shopflow_key');
    if (storedUrl && storedUrl.startsWith('http')) url = storedUrl.trim();
    if (storedKey && storedKey.length > 20) key = storedKey.trim();
  }

  supabaseInstance = createClient(url, key);
  return supabaseInstance;
}

export const sb = getSupabaseClient();
