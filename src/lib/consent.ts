export type ConsentCategory = 'necessary' | 'analytics';

export interface ConsentState {
  necessary: true;
  analytics: boolean;
  timestamp: string;
  version: string;
}

const KEY = 'mds-cookie-consent';
export const CONSENT_VERSION = '1.0';

export function readConsent(): ConsentState | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ConsentState;
    if (parsed.version !== CONSENT_VERSION) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeConsent(consent: Omit<ConsentState, 'timestamp' | 'version'>): ConsentState {
  const full: ConsentState = {
    ...consent,
    timestamp: new Date().toISOString(),
    version: CONSENT_VERSION,
  };
  try {
    localStorage.setItem(KEY, JSON.stringify(full));
  } catch {
    // storage unavailable — consent applies for this session only
  }
  window.dispatchEvent(new CustomEvent('mds:consent-changed'));
  return full;
}

export function hasAnalyticsConsent(): boolean {
  const c = readConsent();
  return c?.analytics === true;
}

export function openCookiePreferences() {
  window.dispatchEvent(new CustomEvent('mds:open-cookie-preferences'));
}
