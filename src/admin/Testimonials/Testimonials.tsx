import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Loader2 } from 'lucide-react';
import { PageHeader, Modal, Field, AdminTable, StatusBadge } from '@/admin/components/ui';
import { sb } from '@/lib/dataClient';
import type { Testimonial } from '@/types';

const EMPTY: { name: string; role: string; company: string; quote: string; avatar_image: string; rating: number; status: 'draft' | 'published'; sort_order: number } =
  { name: '', role: '', company: '', quote: '', avatar_image: '', rating: 5, status: 'draft', sort_order: 0 };
type FormState = typeof EMPTY;

export default function Testimonials() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Testimonial | 'new' | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    sb().from('testimonials').select('*').order('sort_order').then(({ data }) => {
      setItems((data as Testimonial[]) ?? []);
      setLoading(false);
    });
  };
  useEffect(load, []);

  const openEdit = (t: Testimonial | 'new') => {
    setEditing(t);
    setError('');
    if (t === 'new') { setForm(EMPTY); return; }
    setForm({
      name: t.name, role: t.role ?? '', company: t.company ?? '', quote: t.quote,
      avatar_image: t.avatar_image ?? '', rating: t.rating, status: t.status, sort_order: t.sort_order,
    });
  };

  const save = async () => {
    setSaving(true);
    setError('');
    const row = {
      name: form.name.trim(), role: form.role || null, company: form.company || null,
      quote: form.quote.trim(), avatar_image: form.avatar_image || null,
      rating: Number(form.rating), status: form.status, sort_order: Number(form.sort_order) || 0,
    };
    const { error: err } = editing === 'new'
      ? await sb().from('testimonials').insert(row)
      : await sb().from('testimonials').update(row).eq('id', (editing as Testimonial).id);
    setSaving(false);
    if (err) { setError(err.message); return; }
    setEditing(null);
    load();
  };

  const remove = async (t: Testimonial) => {
    if (!window.confirm(`Delete testimonial from "${t.name}"?`)) return;
    await sb().from('testimonials').delete().eq('id', t.id);
    load();
  };

  const set = (k: keyof FormState) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <>
      <PageHeader
        title="Testimonials"
        subtitle="Manage client testimonials. Only add real, verified feedback."
        action={<button onClick={() => openEdit('new')} className="btn-primary text-sm"><Plus size={16} /> Add Testimonial</button>}
      />

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="animate-spin text-cyan-accent" size={28} /></div>
      ) : items.length === 0 ? (
        <p className="text-muted-text">No testimonials yet.</p>
      ) : (
        <AdminTable headers={['Name', 'Company', 'Rating', 'Status', 'Actions']}>
          {items.map((t) => (
            <tr key={t.id} className="hover:bg-white/5">
              <td className="px-5 py-4 font-medium text-coolwhite">{t.name}<span className="block text-xs text-muted-text">{t.role}</span></td>
              <td className="px-5 py-4 text-muted-text">{t.company ?? '—'}</td>
              <td className="px-5 py-4 text-amber-400">{'★'.repeat(t.rating)}</td>
              <td className="px-5 py-4"><StatusBadge status={t.status} /></td>
              <td className="px-5 py-4">
                <div className="flex gap-2">
                  <button onClick={() => openEdit(t)} aria-label={`Edit ${t.name}`} className="rounded-lg p-2 text-muted-text hover:text-cyan-accent hover:bg-white/10"><Pencil size={15} /></button>
                  <button onClick={() => remove(t)} aria-label={`Delete ${t.name}`} className="rounded-lg p-2 text-muted-text hover:text-red-400 hover:bg-red-500/10"><Trash2 size={15} /></button>
                </div>
              </td>
            </tr>
          ))}
        </AdminTable>
      )}

      {editing && (
        <Modal title={editing === 'new' ? 'Add Testimonial' : 'Edit Testimonial'} onClose={() => setEditing(null)}>
          <div className="space-y-4">
            {error && <p className="rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-300">{error}</p>}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name"><input className="input-field" value={form.name} onChange={set('name')} /></Field>
              <Field label="Role / Title"><input className="input-field" value={form.role} onChange={set('role')} /></Field>
              <Field label="Company"><input className="input-field" value={form.company} onChange={set('company')} /></Field>
              <Field label="Rating (1–5)"><input type="number" min={1} max={5} className="input-field" value={form.rating} onChange={set('rating')} /></Field>
            </div>
            <Field label="Quote"><textarea className="input-field" rows={4} value={form.quote} onChange={set('quote')} /></Field>
            <Field label="Avatar image URL"><input className="input-field" value={form.avatar_image} onChange={set('avatar_image')} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Status">
                <select className="input-field" value={form.status} onChange={set('status')}>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </Field>
              <Field label="Sort order"><input type="number" className="input-field" value={form.sort_order} onChange={set('sort_order')} /></Field>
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
