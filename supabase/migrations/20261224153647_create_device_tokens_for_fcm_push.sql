/*
# Create device_tokens table for FCM push notifications

1. Purpose
- Stores Firebase Cloud Messaging (FCM) device tokens for the Maharavi Admin Android app so push notifications about new enquiries and contact messages can be delivered to authenticated admin devices only.

2. New Tables
- `device_tokens`
  - `id` (uuid, primary key, auto-generated)
  - `user_id` (uuid, not null, references auth.users, ON DELETE CASCADE, defaults to the signed-in user via auth.uid())
  - `fcm_token` (text, not null, unique — one row per device token)
  - `platform` (text, not null, default 'android')
  - `created_at` / `updated_at` (timestamps)
3. Modified Tables
- None. No existing table, column or row is touched.

4. Security
- Row Level Security ENABLED on `device_tokens`.
- Four separate owner-scoped policies, all `TO authenticated` and all keyed on `auth.uid() = user_id`:
  - SELECT: a signed-in user can read only their own device tokens.
  - INSERT: a signed-in user can register only a token owned by themselves (WITH CHECK).
  - UPDATE: a signed-in user can update only their own token rows.
  - DELETE: a signed-in user can remove only their own token rows (used on logout).
- No `anon` policy: unauthenticated visitors can never read or write device tokens.
- Grants: SELECT/INSERT/UPDATE/DELETE to `authenticated`; SELECT to `service_role` so the send-admin-notification Edge Function can read tokens server-side (service_role bypasses RLS but still needs explicit grants). SELECT grant on `profiles` to `service_role` so the Edge Function can identify admin users.

5. Important Notes
- The `user_id` column defaults to `auth.uid()`, so the app registers a token with `.upsert({ fcm_token })` and the database fills in the owner from the session — the client cannot register a token for somebody else.
- Logging out deletes the admin's token rows, so no notifications are sent to signed-out devices.
*/

CREATE TABLE IF NOT EXISTS device_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  fcm_token text NOT NULL UNIQUE,
  platform text NOT NULL DEFAULT 'android',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE device_tokens ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "device_tokens_select_own" ON device_tokens;
CREATE POLICY "device_tokens_select_own" ON device_tokens
FOR SELECT TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "device_tokens_insert_own" ON device_tokens;
CREATE POLICY "device_tokens_insert_own" ON device_tokens
FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "device_tokens_update_own" ON device_tokens;
CREATE POLICY "device_tokens_update_own" ON device_tokens
FOR UPDATE TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "device_tokens_delete_own" ON device_tokens;
CREATE POLICY "device_tokens_delete_own" ON device_tokens
FOR DELETE TO authenticated
USING (auth.uid() = user_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON device_tokens TO authenticated;
GRANT SELECT ON device_tokens TO service_role;
GRANT SELECT ON profiles TO service_role;
