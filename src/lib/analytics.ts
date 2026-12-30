import { useEffect, useState } from 'react';
import { getSettings } from './settings';
import { hasAnalyticsConsent } from './consent';
import { isSupabaseConfigured } from './supabase';

// Loads GA4 only when a measurement ID is configured AND the visitor has
// granted analytics consent. Re-evaluates when consent changes.

function injectGa4(measurementId: string) {
  if (document.getElementById('ga4-script')) return;
  const script = document.createElement('script');
  script.id = 'ga4-script';
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  const gtag = (...args: unknown[]) => {
    (window.dataLayer as unknown[]).push(args);
  };
  window.gtag = gtag as typeof window.gtag;
  gtag('js', new Date());
  gtag('config', measurementId, { anonymize_ip: true });
}

export function useAnalytics() {
  const [measurementId, setMeasurementId] = useState<string>('');

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let cancelled = false;
    getSettings()
      .then((s) => {
        if (!cancelled) setMeasurementId(s.ga4_measurement_id ?? '');
      })
      .catch(() => {
        if (!cancelled) setMeasurementId('');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const maybeLoad = () => {
      if (measurementId && hasAnalyticsConsent()) injectGa4(measurementId);
    };
    maybeLoad();
    const onConsent = () => maybeLoad();
    window.addEventListener('mds:consent-changed', onConsent);
    return () => window.removeEventListener('mds:consent-changed', onConsent);
  }, [measurementId]);
}

export function trackEvent(name: string, params: Record<string, unknown> = {}) {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', name, params);
  }
}
