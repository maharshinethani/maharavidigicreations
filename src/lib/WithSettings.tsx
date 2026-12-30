import type { ReactNode } from 'react';
import { useSiteSettings } from './useSiteSettings';
import type { SiteSettings } from '@/types';

export function WithSettings({ children }: { children: (s: SiteSettings) => ReactNode }) {
  const { settings, loaded } = useSiteSettings();
  if (!loaded) return null;
  return <>{children(settings)}</>;
}
