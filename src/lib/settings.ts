import { getSupabase } from './supabase';
import type { SiteSettings } from '@/types';

export const DEFAULT_SETTINGS: SiteSettings = {
  site_name: 'Maharavi Digi Solutions',
  tagline: 'Innovate. Design. Deliver.',
  email: 'hello@maharavidigisolutions.com',
  whatsapp_number: '',
  whatsapp_message: 'Hello Maharavi Digi Solutions! I would like to discuss a project.',
  phone: '',
  address: '',
  social_links: {},
  counters: { projects_completed: 0, services_offered: 8, industries_served: 0, client_satisfaction: 0 },
  ga4_measurement_id: '',
  about: {
    who_we_are: '',
    vision: '',
    mission: '',
    philosophy: '',
    why_maharavi: '',
  },
};

export async function getSettings(): Promise<SiteSettings> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('site_settings')
    .select('data')
    .eq('id', 1)
    .maybeSingle();

  if (error || !data) return DEFAULT_SETTINGS;
  return { ...DEFAULT_SETTINGS, ...(data.data as Partial<SiteSettings>) };
}

export async function saveSettings(settings: SiteSettings): Promise<{ error: string | null }> {
  const supabase = getSupabase();
  const { error } = await supabase
    .from('site_settings')
    .update({ data: settings, updated_at: new Date().toISOString() })
    .eq('id', 1);
  return { error: error ? error.message : null };
}
