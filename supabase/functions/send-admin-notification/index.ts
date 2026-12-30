import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

function json(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

// Signs a service-account JWT (RS256) and exchanges it for an OAuth2 access token
// for FCM HTTP v1. Requires the FIREBASE_SERVICE_ACCOUNT secret to hold the full
// Firebase service-account JSON (private_key, client_email, project_id).
async function getAccessToken(): Promise<{ token: string; projectId: string }> {
  const raw = Deno.env.get('FIREBASE_SERVICE_ACCOUNT');
  if (!raw) throw new Error('Firebase credentials are not configured.');

  let svc: { private_key: string; client_email: string; project_id: string };
  try {
    svc = JSON.parse(raw);
  } catch {
    // Tolerate single-quoted / escaped JSON pasted into the secrets UI.
    svc = JSON.parse(raw.replace(/^'|'$/g, '').replace(/\\"/g, '"').replace(/\\n/g, '\n'));
  }
  if (!svc.private_key || !svc.client_email || !svc.project_id) {
    throw new Error('Firebase service account JSON is missing required fields.');
  }

  const now = Math.floor(Date.now() / 1000);
  const header = { alg: 'RS256', typ: 'JWT' };
  const claimSet = {
    iss: svc.client_email,
    scope: 'https://www.googleapis.com/auth/firebase.messaging',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  };
  const b64 = (obj: unknown) =>
    btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unsigned = `${b64(header)}.${b64(claimSet)}`;

  const key = await crypto.subtle.importKey(
    'pkcs8',
    strToPkcs8(svc.private_key),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(unsigned));
  const signature = btoa(String.fromCharCode(...new Uint8Array(sig)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${unsigned}.${signature}`,
    }),
  });
  if (!res.ok) {
    throw new Error(`Google token exchange failed (${res.status}).`);
  }
  const data = await res.json();
  return { token: data.access_token as string, projectId: svc.project_id };
}

// Extracts the PKCS#8 key bytes from a PEM private key string.
function strToPkcs8(pem: string): Uint8Array {
  const b64 = pem
    .replace(/-----BEGIN PRIVATE KEY-----/g, '')
    .replace(/-----END PRIVATE KEY-----/g, '')
    .replace(/\\n/g, '\n')
    .replace(/\s+/g, '');
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

interface NotificationPayload {
  type?: 'enquiry' | 'message';
  title?: string;
  body?: string;
  [key: string]: unknown;
}

// Database Webhook body shape: { type, table, schema, record, old_record }
interface DbWebhookBody {
  type?: string;
  table?: string;
  schema?: string;
  record?: Record<string, unknown>;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    if (req.method !== 'POST') {
      return json({ error: 'Method not allowed.' }, 405);
    }

    let payload: NotificationPayload;
    // Server-side triggers (Supabase Database Webhooks) must present the
    // shared secret header configured on the webhook itself. Requests are
    // NEVER accepted merely for looking like a webhook — a call without the
    // secret is treated as a client call and must pass Supabase Auth + the
    // admin role check below.
    const authHeaderRaw = req.headers.get('Authorization') ?? '';
    const webhookSecret = Deno.env.get('ENQUIRY_WEBHOOK_SECRET');
    const suppliedSecret = req.headers.get('x-webhook-secret');
    const isWebhook = Boolean(webhookSecret) && suppliedSecret !== null && suppliedSecret === webhookSecret;

    if (isWebhook) {
      // Triggered by a Supabase Database Webhook on enquiries / contact_messages INSERT.
      const hook = (await req.json()) as DbWebhookBody;
      if (hook.type !== 'INSERT' || hook.schema !== 'public') {
        return json({ skipped: true, reason: 'Not an INSERT event.' }, 200);
      }
      const rec = hook.record ?? {};
      const name = typeof rec.name === 'string' ? rec.name : 'Someone';
      if (hook.table === 'enquiries') {
        payload = {
          type: 'enquiry',
          title: 'New project enquiry',
          body: `${name} sent a project enquiry. Open the app to view and respond.`,
        };
      } else if (hook.table === 'contact_messages') {
        const subject = typeof rec.subject === 'string' && rec.subject ? ` — ${rec.subject}` : '';
        payload = {
          type: 'message',
          title: 'New contact message',
          body: `${name} sent a message${subject}. Open the app to read it.`,
        };
      } else {
        return json({ skipped: true, reason: 'Untracked table.' }, 200);
      }
    } else {
      payload = (await req.json()) as NotificationPayload;
    }

    const type = payload.type === 'message' ? 'message' : 'enquiry';
    const title =
      typeof payload.title === 'string' && payload.title.trim()
        ? payload.title.trim().slice(0, 120)
        : type === 'enquiry'
          ? 'New project enquiry'
          : 'New contact message';
    const body =
      typeof payload.body === 'string' && payload.body.trim()
        ? payload.body.trim().slice(0, 300)
        : 'Open the Maharavi Admin app to view it.';

    // Identify the caller from Supabase Auth — never from a request parameter.
    // (Webhook calls above already authenticated via the shared secret.)
    const authHeader = isWebhook ? '' : authHeaderRaw;
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      { auth: { autoRefreshToken: false, persistSession: false } },
    );

    if (!isWebhook) {
      const jwt = authHeader.replace(/^Bearer\s+/i, '');
      if (!jwt) return json({ error: 'Not authorized.' }, 401);

      const authUser = await supabase.auth.getUser(jwt);
      if (authUser.error || !authUser.data?.user) return json({ error: 'Not authorized.' }, 401);

      // Only admins may trigger a fan-out.
      const { data: profile, error: profileErr } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', authUser.data.user.id)
        .maybeSingle();
      if (profileErr || profile?.role !== 'admin') {
        return json({ error: 'Not authorized.' }, 403);
      }
    }

    // Fan out to every registered admin device token.
    const { data: tokens, error: tokenErr } = await supabase
      .from('device_tokens')
      .select('fcm_token')
      .order('created_at', { ascending: false });
    if (tokenErr) return json({ error: 'Could not load device tokens.' }, 500);
    if (!tokens || tokens.length === 0) {
      return json({ sent: 0, failed: 0, message: 'No registered admin devices.' }, 200);
    }

    const { token: accessToken, projectId } = await getAccessToken();

    let sent = 0;
    let failed = 0;
    const invalidTokens: string[] = [];

    for (const row of tokens) {
      const fcmRes = await fetch(`https://fcm.googleapis.com/v1/projects/${projectId}/messages:send`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: {
            token: row.fcm_token,
            notification: { title, body },
            data: { type },
            android: { priority: 'HIGH' },
          },
        }),
      });

      if (fcmRes.ok) {
        sent++;
      } else if (fcmRes.status === 404 || fcmRes.status === 410) {
        // Token no longer valid (app uninstalled / token rotated) — clean up.
        invalidTokens.push(row.fcm_token);
        failed++;
      } else {
        failed++;
      }
    }

    if (invalidTokens.length > 0) {
      await supabase.from('device_tokens').delete().in('fcm_token', invalidTokens);
    }

    return json({ sent, failed }, 200);
  } catch {
    return json({ error: 'Failed to send notification.' }, 500);
  }
});
