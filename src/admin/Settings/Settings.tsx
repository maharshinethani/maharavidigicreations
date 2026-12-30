import { useEffect, useState } from 'react';
import { Loader2, Save, CheckCircle2 } from 'lucide-react';
import { PageHeader, Field } from '@/admin/components/ui';
import { getSettings, saveSettings } from '@/lib/settings';
import { useAuth } from '@/lib/authContext';
import { useSeo } from '@/lib/seo';
import type { SiteSettings } from '@/types';

export default function Settings() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useSeo({ title: 'Admin Settings', description: 'Website settings.', robots: 'noindex,nofollow' });

  useEffect(() => {
    getSettings().then(setSettings);
  }, []);

  if (!settings) {
    return <div className="flex justify-center py-16"><Loader2 className="animate-spin text-cyan-accent" size={28} /></div>;
  }

  const upd = (k: keyof SiteSettings, v: unknown) => setSettings((s) => s ? { ...s, [k]: v } : s);

  const save = async () => {
    setSaving(true);
    setMessage('');
    const { error } = await saveSettings(settings);
    setSaving(false);
    setMessage(error ? `Failed to save: ${error}` : 'Settings saved successfully.');
    setTimeout(() => setMessage(''), 4000);
  };

  return (
    <>
      <PageHeader
        title="Website Settings"
        subtitle="Contact details, counters and about content. Replace placeholder values with your real business information."
        action={
          <button onClick={save} disabled={saving} className="btn-primary text-sm">
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Save
          </button>
        }
      />

      {message && (
        <p className={`mb-6 rounded-lg px-4 py-3 text-sm ${message.startsWith('Failed') ? 'bg-red-500/10 text-red-300 border border-red-500/30' : 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'}`} role="status">
          {message}
        </p>
      )}

      <div className="space-y-6 max-w-3xl">
        <section className="card-surface p-6 space-y-4">
          <h2 className="font-semibold text-coolwhite">General</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Site name"><input className="input-field" value={settings.site_name} onChange={(e) => upd('site_name', e.target.value)} /></Field>
            <Field label="Tagline"><input className="input-field" value={settings.tagline} onChange={(e) => upd('tagline', e.target.value)} /></Field>
          </div>
        </section>

        <section className="card-surface p-6 space-y-4">
          <h2 className="font-semibold text-coolwhite">Contact Information</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Email"><input className="input-field" value={settings.email} onChange={(e) => upd('email', e.target.value)} /></Field>
            <Field label="Phone"><input className="input-field" value={settings.phone} onChange={(e) => upd('phone', e.target.value)} /></Field>
            <Field label="WhatsApp number (with country code, digits only)"><input className="input-field" value={settings.whatsapp_number} onChange={(e) => upd('whatsapp_number', e.target.value)} /></Field>
            <Field label="WhatsApp prefilled message"><input className="input-field" value={settings.whatsapp_message} onChange={(e) => upd('whatsapp_message', e.target.value)} /></Field>
          </div>
          <Field label="Address / service region"><input className="input-field" value={settings.address} onChange={(e) => upd('address', e.target.value)} /></Field>
          <div>
            <p className="mb-2 text-sm font-medium text-coolwhite">Social links (leave blank to hide)</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {['instagram', 'linkedin', 'twitter', 'youtube', 'facebook'].map((key) => (
                <input
                  key={key}
                  className="input-field"
                  placeholder={`${key} URL`}
                  value={settings.social_links?.[key] ?? ''}
                  onChange={(e) => upd('social_links', { ...settings.social_links, [key]: e.target.value })}
                  aria-label={`${key} URL`}
                />
              ))}
            </div>
          </div>
        </section>

        <section className="card-surface p-6 space-y-4">
          <h2 className="font-semibold text-coolwhite">Achievement Counters</h2>
          <p className="text-xs text-muted-text">Only enter genuine, verified figures — these are shown publicly on the home page.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {([
              ['projects_completed', 'Projects Completed'],
              ['services_offered', 'Services Offered'],
              ['industries_served', 'Industries Served'],
              ['client_satisfaction', 'Client Satisfaction (%)'],
            ] as const).map(([key, label]) => (
              <Field key={key} label={label}>
                <input
                  type="number" min={0} className="input-field"
                  value={settings.counters[key]}
                  onChange={(e) => upd('counters', { ...settings.counters, [key]: Number(e.target.value) })}
                />
              </Field>
            ))}
          </div>
        </section>

        <section className="card-surface p-6 space-y-4">
          <h2 className="font-semibold text-coolwhite">About Content</h2>
          {([
            ['who_we_are', 'Who We Are'],
            ['vision', 'Our Vision'],
            ['mission', 'Our Mission'],
            ['philosophy', 'Our Philosophy'],
            ['why_maharavi', 'Why Maharavi'],
          ] as const).map(([key, label]) => (
            <Field key={key} label={label}>
              <textarea
                className="input-field" rows={3}
                value={settings.about[key]}
                onChange={(e) => upd('about', { ...settings.about, [key]: e.target.value })}
              />
            </Field>
          ))}
        </section>

        <section className="card-surface p-6 space-y-4">
          <h2 className="font-semibold text-coolwhite">Integrations</h2>
          <Field label="Google Analytics 4 Measurement ID (e.g. G-XXXXXXXXXX)">
            <input className="input-field" value={settings.ga4_measurement_id} onChange={(e) => upd('ga4_measurement_id', e.target.value)} placeholder="G-…" />
          </Field>
        </section>

        <ChangePassword />
      </div>
    </>
  );
}

function ChangePassword() {
  const { changePassword } = useAuth();
  const [pw, setPw] = useState('');
  const [msg, setMsg] = useState('');

  const submit = async () => {
    if (pw.length < 8) { setMsg('Password must be at least 8 characters.'); return; }
    const { error } = await changePassword(pw);
    setMsg(error ? `Failed: ${error}` : 'Password updated successfully.');
    if (!error) setPw('');
  };

  return (
    <section className="card-surface p-6 space-y-4">
      <h2 className="font-semibold text-coolwhite">Change Admin Password</h2>
      <p className="text-xs text-muted-text">Managed through Supabase Auth. Passwords are never stored in the website database.</p>
      <div className="flex gap-3 max-w-md">
        <input type="password" className="input-field" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="New password" aria-label="New password" />
        <button onClick={submit} className="btn-secondary text-sm shrink-0">Update</button>
      </div>
      {msg && <p className="flex items-center gap-2 text-xs text-muted-text"><CheckCircle2 size={13} className="text-cyan-accent" /> {msg}</p>}
    </section>
  );
}
