import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Loader2 } from 'lucide-react';
import { PageHeader, Modal, Field, AdminTable, StatusBadge } from '@/admin/components/ui';
import { sb } from '@/lib/dataClient';
import type { Service } from '@/types';

const EMPTY = {
  slug: '', title: '', category: 'digital' as 'digital' | 'ai', short_description: '',
  description: '', features: '', problems_solved: '', benefits: '', process: '', tools: '',
  sort_order: 0, status: 'draft' as 'draft' | 'published', seo_title: '', seo_description: '', seo_keywords: '',
};

type FormState = typeof EMPTY;

function toForm(s: Service): FormState {
  return {
    slug: s.slug, title: s.title, category: s.category,
    short_description: s.short_description ?? '', description: s.description ?? '',
    features: (s.features ?? []).join('\n'), problems_solved: (s.problems_solved ?? []).join('\n'),
    benefits: (s.benefits ?? []).join('\n'),
    process: (s.process ?? []).map((p) => `${p.step} | ${p.detail}`).join('\n'),
    tools: (s.tools ?? []).join(', '),
    sort_order: s.sort_order, status: s.status,
    seo_title: s.seo_title ?? '', seo_description: s.seo_description ?? '', seo_keywords: s.seo_keywords ?? '',
  };
}

function parseLines(v: string): string[] {
  return v.split('\n').map((l) => l.trim()).filter(Boolean);
}

function toRow(f: FormState): Partial<Service> {
  return {
    slug: f.slug.trim(), title: f.title.trim(), category: f.category,
    short_description: f.short_description, description: f.description,
    features: parseLines(f.features), problems_solved: parseLines(f.problems_solved),
    benefits: parseLines(f.benefits),
    process: parseLines(f.process).map((line) => {
      const [step, ...rest] = line.split('|');
      return { step: step.trim(), detail: rest.join('|').trim() };
    }),
    tools: f.tools.split(',').map((t) => t.trim()).filter(Boolean),
    sort_order: Number(f.sort_order) || 0, status: f.status,
    seo_title: f.seo_title, seo_description: f.seo_description, seo_keywords: f.seo_keywords,
  };
}

export default function Services() {
  const [items, setItems] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Service | 'new' | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    sb().from('services').select('*').order('sort_order').then(({ data }) => {
      setItems((data as Service[]) ?? []);
      setLoading(false);
    });
  };
  useEffect(load, []);

  const openEdit = (s: Service | 'new') => {
    setEditing(s);
    setForm(s === 'new' ? EMPTY : toForm(s));
    setError('');
  };

  const save = async () => {
    setSaving(true);
    setError('');
    const row = toRow(form);
    const { error: err } = editing === 'new'
      ? await sb().from('services').insert(row)
      : await sb().from('services').update(row).eq('id', (editing as Service).id);
    setSaving(false);
    if (err) { setError(err.message); return; }
    setEditing(null);
    load();
  };

  const remove = async (s: Service) => {
    if (!window.confirm(`Delete service "${s.title}"? This cannot be undone.`)) return;
    await sb().from('services').delete().eq('id', s.id);
    load();
  };

  const set = (k: keyof FormState) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <>
      <PageHeader
        title="Services"
        subtitle="Manage the eight services shown across the website."
        action={<button onClick={() => openEdit('new')} className="btn-primary text-sm"><Plus size={16} /> Add Service</button>}
      />

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="animate-spin text-cyan-accent" size={28} /></div>
      ) : (
        <AdminTable headers={['Title', 'Category', 'Status', 'Order', 'Actions']}>
          {items.map((s) => (
            <tr key={s.id} className="hover:bg-white/5">
              <td className="px-5 py-4 text-coolwhite font-medium">{s.title}<span className="block text-xs text-muted-text">/{s.slug}</span></td>
              <td className="px-5 py-4 text-muted-text capitalize">{s.category}</td>
              <td className="px-5 py-4"><StatusBadge status={s.status} /></td>
              <td className="px-5 py-4 text-muted-text">{s.sort_order}</td>
              <td className="px-5 py-4">
                <div className="flex gap-2">
                  <button onClick={() => openEdit(s)} aria-label={`Edit ${s.title}`} className="rounded-lg p-2 text-muted-text hover:text-cyan-accent hover:bg-white/10"><Pencil size={15} /></button>
                  <button onClick={() => remove(s)} aria-label={`Delete ${s.title}`} className="rounded-lg p-2 text-muted-text hover:text-red-400 hover:bg-red-500/10"><Trash2 size={15} /></button>
                </div>
              </td>
            </tr>
          ))}
        </AdminTable>
      )}

      {editing && (
        <Modal title={editing === 'new' ? 'Add Service' : 'Edit Service'} onClose={() => setEditing(null)} wide>
          <div className="space-y-4">
            {error && <p className="rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-300">{error}</p>}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Title"><input className="input-field" value={form.title} onChange={set('title')} /></Field>
              <Field label="Slug"><input className="input-field" value={form.slug} onChange={set('slug')} placeholder="url-slug" /></Field>
              <Field label="Category">
                <select className="input-field" value={form.category} onChange={set('category')}>
                  <option value="digital">Digital</option>
                  <option value="ai">AI</option>
                </select>
              </Field>
              <Field label="Sort order"><input type="number" className="input-field" value={form.sort_order} onChange={set('sort_order')} /></Field>
            </div>
            <Field label="Short description"><textarea className="input-field" rows={2} value={form.short_description} onChange={set('short_description')} /></Field>
            <Field label="Full description"><textarea className="input-field" rows={4} value={form.description} onChange={set('description')} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Features (one per line)"><textarea className="input-field" rows={5} value={form.features} onChange={set('features')} /></Field>
              <Field label="Problems solved (one per line)"><textarea className="input-field" rows={5} value={form.problems_solved} onChange={set('problems_solved')} /></Field>
              <Field label="Benefits (one per line)"><textarea className="input-field" rows={5} value={form.benefits} onChange={set('benefits')} /></Field>
              <Field label="Process (one per line: Step | Detail)"><textarea className="input-field" rows={5} value={form.process} onChange={set('process')} /></Field>
            </div>
            <Field label="Tools (comma separated)"><input className="input-field" value={form.tools} onChange={set('tools')} /></Field>
            <Field label="Status">
              <select className="input-field" value={form.status} onChange={set('status')}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </Field>
            <details className="rounded-xl border border-white/10 p-4">
              <summary className="cursor-pointer text-sm font-medium text-coolwhite">SEO settings</summary>
              <div className="mt-4 space-y-4">
                <Field label="SEO title"><input className="input-field" value={form.seo_title} onChange={set('seo_title')} /></Field>
                <Field label="Meta description"><textarea className="input-field" rows={2} value={form.seo_description} onChange={set('seo_description')} /></Field>
                <Field label="Keywords (comma separated)"><input className="input-field" value={form.seo_keywords} onChange={set('seo_keywords')} /></Field>
              </div>
            </details>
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
