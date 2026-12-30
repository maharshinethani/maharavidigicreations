import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';

export function AndroidBackHandler() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let cleanup = false;
    const handler = () => {
      if (cleanup) return;
      if (location.pathname === '/app' || location.pathname === '/login') {
        // At root screens: back button backgrounds the app (default native behavior).
        CapApp.exitApp();
      } else {
        navigate(-1);
      }
    };
    const listener = CapApp.addListener('backButton', handler);
    return () => {
      cleanup = true;
      listener.then((l) => l.remove());
    };
  }, [location, navigate]);

  return null;
}
