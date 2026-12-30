import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Loader2 } from 'lucide-react';
import { PageHeader, Modal, Field, AdminTable, StatusBadge } from '@/admin/components/ui';
import { sb } from '@/lib/dataClient';
import type { Faq } from '@/types';

const SCOPES = ['home', 'services', 'contact', 'website-development', 'logo-designing', 'brand-identity', 'cards-menu-invitations', 'seo-optimization', 'ai-video-generation', 'ai-calling-agents', 'ai-working-agents'];

const EMPTY: { question: string; answer: string; scope: string; sort_order: number; status: 'draft' | 'published' } =
  { question: '', answer: '', scope: 'home', sort_order: 0, status: 'published' };
type FormState = typeof EMPTY;

export default function Faqs() {
  const [items, setItems] = useState<Faq[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Faq | 'new' | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    sb().from('faqs').select('*').order('sort_order').then(({ data }) => {
      setItems((data as Faq[]) ?? []);
      setLoading(false);
    });
  };
  useEffect(load, []);

  const openEdit = (f: Faq | 'new') => {
    setEditing(f);
    setError('');
    if (f === 'new') { setForm(EMPTY); return; }
    setForm({ question: f.question, answer: f.answer, scope: f.scope, sort_order: f.sort_order, status: f.status });
  };

  const save = async () => {
    setSaving(true);
    setError('');
    const row = { question: form.question.trim(), answer: form.answer.trim(), scope: form.scope, sort_order: Number(form.sort_order) || 0, status: form.status };
    const { error: err } = editing === 'new'
      ? await sb().from('faqs').insert(row)
      : await sb().from('faqs').update(row).eq('id', (editing as Faq).id);
    setSaving(false);
    if (err) { setError(err.message); return; }
    setEditing(null);
    load();
  };

  const remove = async (f: Faq) => {
    if (!window.confirm('Delete this FAQ?')) return;
    await sb().from('faqs').delete().eq('id', f.id);
    load();
  };

  const set = (k: keyof FormState) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <>
      <PageHeader
        title="FAQs"
        subtitle="Manage FAQ entries and where each one appears."
        action={<button onClick={() => openEdit('new')} className="btn-primary text-sm"><Plus size={16} /> Add FAQ</button>}
      />

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="animate-spin text-cyan-accent" size={28} /></div>
      ) : (
        <AdminTable headers={['Question', 'Appears on', 'Status', 'Actions']}>
          {items.map((f) => (
            <tr key={f.id} className="hover:bg-white/5">
              <td className="px-5 py-4 font-medium text-coolwhite max-w-md">{f.question}</td>
              <td className="px-5 py-4 text-muted-text">{f.scope}</td>
              <td className="px-5 py-4"><StatusBadge status={f.status} /></td>
              <td className="px-5 py-4">
                <div className="flex gap-2">
                  <button onClick={() => openEdit(f)} aria-label="Edit FAQ" className="rounded-lg p-2 text-muted-text hover:text-cyan-accent hover:bg-white/10"><Pencil size={15} /></button>
                  <button onClick={() => remove(f)} aria-label="Delete FAQ" className="rounded-lg p-2 text-muted-text hover:text-red-400 hover:bg-red-500/10"><Trash2 size={15} /></button>
                </div>
              </td>
            </tr>
          ))}
        </AdminTable>
      )}

      {editing && (
        <Modal title={editing === 'new' ? 'Add FAQ' : 'Edit FAQ'} onClose={() => setEditing(null)}>
          <div className="space-y-4">
            {error && <p className="rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-300">{error}</p>}
            <Field label="Question"><input className="input-field" value={form.question} onChange={set('question')} /></Field>
            <Field label="Answer"><textarea className="input-field" rows={4} value={form.answer} onChange={set('answer')} /></Field>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Appears on">
                <select className="input-field" value={form.scope} onChange={set('scope')}>
                  {SCOPES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="Sort order"><input type="number" className="input-field" value={form.sort_order} onChange={set('sort_order')} /></Field>
              <Field label="Status">
                <select className="input-field" value={form.status} onChange={set('status')}>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </Field>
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
