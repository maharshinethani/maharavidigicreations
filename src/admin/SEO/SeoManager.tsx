import { useEffect, useState } from 'react';
import { Plus, Trash2, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { PageHeader, Modal, Field, AdminTable } from '@/admin/components/ui';
import { sb } from '@/lib/dataClient';
import type { SeoSetting } from '@/types';

type FormState = {
  page_key: string; title: string; description: string; primary_keyword: string;
  supporting_keywords: string; canonical_url: string; social_image: string; robots: string;
};

const EMPTY: FormState = { page_key: '', title: '', description: '', primary_keyword: '', supporting_keywords: '', canonical_url: '', social_image: '', robots: 'index,follow' };

function completeness(s: FormState): { ok: boolean; missing: string[] } {
  const missing: string[] = [];
  if (!s.title) missing.push('Title');
  if (!s.description) missing.push('Meta description');
  if (!s.primary_keyword) missing.push('Primary keyword');
  if (!s.canonical_url) missing.push('Canonical URL');
  return { ok: missing.length === 0, missing };
}

export default function SeoManager() {
  const [items, setItems] = useState<SeoSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<SeoSetting | 'new' | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    sb().from('seo_settings').select('*').order('page_key').then(({ data }) => {
      setItems((data as SeoSetting[]) ?? []);
      setLoading(false);
    });
  };
  useEffect(load, []);

  const openEdit = (s: SeoSetting | 'new') => {
    setEditing(s);
    setError('');
    if (s === 'new') { setForm(EMPTY); return; }
    setForm({
      page_key: s.page_key, title: s.title ?? '', description: s.description ?? '',
      primary_keyword: s.primary_keyword ?? '', supporting_keywords: (s.supporting_keywords ?? []).join(', '),
      canonical_url: s.canonical_url ?? '', social_image: s.social_image ?? '', robots: s.robots,
    });
  };

  const save = async () => {
    setSaving(true);
    setError('');
    const row = {
      page_key: form.page_key.trim(), title: form.title, description: form.description,
      primary_keyword: form.primary_keyword,
      supporting_keywords: form.supporting_keywords.split(',').map((k) => k.trim()).filter(Boolean),
      canonical_url: form.canonical_url || null, social_image: form.social_image || null, robots: form.robots,
    };
    const { error: err } = editing === 'new'
      ? await sb().from('seo_settings').insert(row)
      : await sb().from('seo_settings').update(row).eq('id', (editing as SeoSetting).id);
    setSaving(false);
    if (err) { setError(err.message); return; }
    setEditing(null);
    load();
  };

  const remove = async (s: SeoSetting) => {
    if (!window.confirm(`Delete SEO entry for "${s.page_key}"?`)) return;
    await sb().from('seo_settings').delete().eq('id', s.id);
    load();
  };

  const set = (k: keyof FormState) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <>
      <PageHeader
        title="SEO Manager"
        subtitle="Global and per-page SEO metadata with completeness checks."
        action={<button onClick={() => openEdit('new')} className="btn-primary text-sm"><Plus size={16} /> Add Page SEO</button>}
      />

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="animate-spin text-cyan-accent" size={28} /></div>
      ) : (
        <AdminTable headers={['Page', 'Title', 'Completeness', 'Robots', 'Actions']}>
          {items.map((s) => {
            const c = completeness({ ...EMPTY, ...{
              title: s.title ?? '', description: s.description ?? '', primary_keyword: s.primary_keyword ?? '', canonical_url: s.canonical_url ?? '',
            } });
            return (
              <tr key={s.id} className="hover:bg-white/5">
                <td className="px-5 py-4 font-mono text-xs text-cyan-accent">{s.page_key}</td>
                <td className="px-5 py-4 max-w-sm text-coolwhite">{s.title ?? '—'}</td>
                <td className="px-5 py-4">
                  {c.ok ? (
                    <span className="inline-flex items-center gap-1.5 text-xs text-emerald-300"><CheckCircle2 size={14} /> Complete</span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs text-amber-300" title={c.missing.join(', ')}><AlertCircle size={14} /> Missing: {c.missing.join(', ')}</span>
                  )}
                </td>
                <td className="px-5 py-4 font-mono text-xs text-muted-text">{s.robots}</td>
                <td className="px-5 py-4">
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(s)} aria-label={`Edit SEO for ${s.page_key}`} className="rounded-lg p-2 text-muted-text hover:text-cyan-accent hover:bg-white/10 text-xs font-medium">Edit</button>
                    {s.page_key !== 'global' && (
                      <button onClick={() => remove(s)} aria-label={`Delete SEO for ${s.page_key}`} className="rounded-lg p-2 text-muted-text hover:text-red-400 hover:bg-red-500/10"><Trash2 size={15} /></button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </AdminTable>
      )}

      {editing && (
        <Modal title={editing === 'new' ? 'Add Page SEO' : 'Edit Page SEO'} onClose={() => setEditing(null)} wide>
          <div className="space-y-4">
            {error && <p className="rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-300">{error}</p>}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Page key (e.g. home, /about)"><input className="input-field" value={form.page_key} onChange={set('page_key')} disabled={editing !== 'new'} /></Field>
              <Field label="Robots directive">
                <select className="input-field" value={form.robots} onChange={set('robots')}>
                  <option value="index,follow">index,follow</option>
                  <option value="noindex,follow">noindex,follow</option>
                  <option value="noindex,nofollow">noindex,nofollow</option>
                </select>
              </Field>
            </div>
            <Field label="SEO title"><input className="input-field" value={form.title} onChange={set('title')} /></Field>
            <Field label="Meta description"><textarea className="input-field" rows={3} value={form.description} onChange={set('description')} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Primary keyword"><input className="input-field" value={form.primary_keyword} onChange={set('primary_keyword')} /></Field>
              <Field label="Supporting keywords (comma separated)"><input className="input-field" value={form.supporting_keywords} onChange={set('supporting_keywords')} /></Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Canonical URL path"><input className="input-field" value={form.canonical_url} onChange={set('canonical_url')} placeholder="/about" /></Field>
              <Field label="Social sharing image URL"><input className="input-field" value={form.social_image} onChange={set('social_image')} /></Field>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button onClick={() => setEditing(null)} className="btn-secondary text-sm">Cancel</button>
              <button onClick={save} disabled={saving} className="btn-primary text-sm disabled:opacity-50">{saving ? 'Saving…' : 'Save'}</button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
