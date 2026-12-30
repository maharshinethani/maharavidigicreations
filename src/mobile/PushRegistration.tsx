
import { useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  PushNotifications,
  type Token,
  type ActionPerformed,
} from '@capacitor/push-notifications';
import { useNavigate } from 'react-router-dom';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase';
import { useAuth } from '@/lib/authContext';
import { setLastFcmToken } from '@/mobile/pushToken';

function isToken(value: unknown): value is Token {
  return (
    !!value &&
    typeof value === 'object' &&
    typeof (value as Token).value === 'string' &&
    (value as Token).value.length > 0
  );
}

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
        {
          user_id: user.id,
          fcm_token: token,
          is_admin: true,
          platform: 'android',
        },
        { onConflict: 'user_id,fcm_token' },
      );

      if (error) {
        console.error('device token save failed', error.message);
      } else {
        console.log('FCM token saved successfully');
      }
    };

    const register = async () => {
      let permStatus = await PushNotifications.checkPermissions();

      if (permStatus.receive === 'prompt') {
        permStatus = await PushNotifications.requestPermissions();
      }

      if (permStatus.receive !== 'granted') return;

      const handles = await Promise.all([
        PushNotifications.addListener('registration', (t: Token) => {
          if (isToken(t)) {
            void saveToken(t.value);
          }
        }),

        PushNotifications.addListener('registrationError', (err) => {
          console.error('push registration failed', err);
        }),

        PushNotifications.addListener(
          'pushNotificationActionPerformed',
          (action: ActionPerformed) => {
            const data = (action.notification.data ?? {}) as {
              type?: string;
            };

            navigate(
              data.type === 'message'
                ? '/admin/messages'
                : '/admin/enquiries',
            );
          },
        ),
      ]);

      listeners.push(...handles);

      await PushNotifications.register();
    };

    void register();

    return () => {
      for (const listener of listeners) {
        void listener.remove();
      }
    };
  }, [user, isAdmin, roleLoading, navigate]);

  return null;
}
