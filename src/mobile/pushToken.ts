import { Capacitor } from '@capacitor/core';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase';

// The most recent FCM token this device registered in this app session.
// Kept here so the logout handler can delete the row before signOut.
let lastToken: string | null = null;

export function setLastFcmToken(token: string): void {
  lastToken = token;
}

// Deletes the device's FCM token row(s). Called by the logout handler BEFORE
// signOut so RLS still has a valid session to authorize the delete. RLS scopes
// the delete to the signed-in user's own rows; the cached token narrows it to
// this device when known — after an app restart it is null, so the admin's own
// rows are removed instead (with a single admin account that is exactly
// "no notifications after logout").
export async function deleteDeviceToken(): Promise<void> {
  if (!isSupabaseConfigured()) return;
  if (!Capacitor.isNativePlatform()) return;
  try {
    const { error } = lastToken
      ? await getSupabase().from('device_tokens').delete().eq('fcm_token', lastToken)
      : await getSupabase().from('device_tokens').delete().neq('fcm_token', '');
    if (error) console.error('device token delete failed', error.message);
    lastToken = null;
  } catch (err) {
    console.error('device token delete failed', err);
  }
}
