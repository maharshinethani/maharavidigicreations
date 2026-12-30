import { useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { PushNotifications, type Token, type ActionPerformed } from '@capacitor/push-notifications';
import { useNavigate } from 'react-router-dom';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase';
import { useAuth } from '@/lib/authContext';
import { setLastFcmToken } from '@/mobile/pushToken';

function isToken(value: unknown): value is Token {
  return !!value && typeof value === 'object' && typeof (value as Token).value === 'string' && (value as Token).value.length > 0;
}

// Registers the device for FCM push notifications while a verified admin is
// signed in. Handles the Android 13+ runtime permission prompt, keeps the
// latest FCM token in the secure device_tokens table, and routes notification
// taps to the matching page.
export function PushRegistration() {
  const { user, isAdmin, roleLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    if (!Capacitor.isNativePlatform()) return;
    if (!user || !isAdmin || roleLoading) return;

    const supabase = getSupabase();
    const listeners: { remove: () => void }[] = [];

    const saveToken = async (token: string) => {
      setLastFcmToken(token);
      const { error } = await supabase.from('device_tokens').upsert(
        { fcm_token: token, platform: 'android' },
        { onConflict: 'fcm_token' },
      );
      if (error) console.error('device token save failed', error.message);
    };

    const register = async () => {
      // Android 13+ needs the runtime POST_NOTIFICATIONS prompt.
      let permStatus = await PushNotifications.checkPermissions();
      if (permStatus.receive === 'prompt') {
        permStatus = await PushNotifications.requestPermissions();
      }
      if (permStatus.receive !== 'granted') return;

      const handles = await Promise.all([
        PushNotifications.addListener('registration', (t: Token) => {
          if (isToken(t)) void saveToken(t.value);
        }),
        PushNotifications.addListener('registrationError', (err) => {
          console.error('push registration failed', err);
        }),
        PushNotifications.addListener('pushNotificationActionPerformed', (action: ActionPerformed) => {
          const data = (action.notification.data ?? {}) as { type?: string };
          navigate(data.type === 'message' ? '/admin/messages' : '/admin/enquiries');
        }),
      ]);
      listeners.push(...handles);

      // Registration fires only after the listeners above are attached.
      PushNotifications.register();
    };

    void register();

    return () => {
      for (const l of listeners) l.remove();
    };
  }, [user, isAdmin, roleLoading, navigate]);

  return null;
}
