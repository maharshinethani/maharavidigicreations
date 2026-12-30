import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { getSettings } from './settings';
import { hasAnalyticsConsent } from './consent';
import { isSupabaseConfigured } from './supabase';

const FALLBACK_GA_ID = 'G-H2S7JMF1HY';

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
  gtag('config', measurementId, {
    anonymize_ip: true,
    send_page_view: false, // Manual SPA page_view tracking kosam
  });
}

export function trackPageView(measurementId: string, path: string) {
  if (!measurementId || typeof window.gtag !== 'function') return;
  window.gtag('config', measurementId, {
    page_path: path,
    page_title: document.title,
  });
}

export function useAnalytics() {
  const { pathname, search } = useLocation();
  const [measurementId, setMeasurementId] = useState<string>('');
  const [consentGranted, setConsentGranted] = useState<boolean>(() => hasAnalyticsConsent());
  const lastTrackedPathRef = useRef<string>('');

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setMeasurementId(FALLBACK_GA_ID);
      return;
    }

    let cancelled = false;
    getSettings()
      .then((s) => {
        if (!cancelled) {
          setMeasurementId((s.ga4_measurement_id || FALLBACK_GA_ID).trim());
        }
      })
      .catch(() => {
        if (!cancelled) setMeasurementId(FALLBACK_GA_ID);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const syncConsent = () => setConsentGranted(hasAnalyticsConsent());
    syncConsent();
    window.addEventListener('mds:consent-changed', syncConsent);
    return () => window.removeEventListener('mds:consent-changed', syncConsent);
  }, []);

  useEffect(() => {
    if (!measurementId || !consentGranted) return;
    injectGa4(measurementId);

    const pagePath = `${pathname}${search}`;
    if (lastTrackedPathRef.current === pagePath) return;
    lastTrackedPathRef.current = pagePath;

    // Script load ayyaka immediate ga config call velladaniki
    const timer = window.setTimeout(() => {
      trackPageView(measurementId, pagePath);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [measurementId, consentGranted, pathname, search]);
}

export function trackEvent(name: string, params: Record<string, unknown> = {}) {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function' && hasAnalyticsConsent()) {
    window.gtag('event', name, params);
  }
}
