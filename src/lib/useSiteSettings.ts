import { useEffect, useState } from 'react';
import { getSupabase, isSupabaseConfigured } from './supabase';
import { DEFAULT_SETTINGS } from './settings';
import type { SiteSettings } from '@/types';

export function useSiteSettings(): { settings: SiteSettings; loaded: boolean } {
  const [state, setState] = useState({ settings: DEFAULT_SETTINGS, loaded: false });

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    getSupabase()
      .from('site_settings')
      .select('data')
      .eq('id', 1)
      .maybeSingle()
      .then(({ data }) => {
        if (data?.data) setState({ settings: { ...DEFAULT_SETTINGS, ...(data.data as Partial<SiteSettings>) }, loaded: true });
        else setState({ settings: DEFAULT_SETTINGS, loaded: true });
      });
  }, []);

  return state;
}
