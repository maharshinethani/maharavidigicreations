import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Loader2, Star } from 'lucide-react';
import { PageHeader, Modal, Field, AdminTable, StatusBadge } from '@/admin/components/ui';
import { sb } from '@/lib/dataClient';
import type { Project, ProjectCategory } from '@/types';

const EMPTY = {
  slug: '', title: '', category_id: '', client: '', summary: '', cover_image: '',
  tags: '', featured: false, sort_order: 0, status: 'draft' as 'draft' | 'published',
  seo_title: '', seo_description: '',
};

type FormState = typeof EMPTY;

export default function Portfolio() {
  const [items, setItems] = useState<Project[]>([]);
  const [cats, setCats] = useState<ProjectCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Project | 'new' | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([
      sb().from('projects').select('*, project_categories(name, slug)').order('sort_order'),
      sb().from('project_categories').select('*').order('sort_order'),
    ]).then(([proj, c]) => {
      setItems((proj.data as Project[]) ?? []);
      setCats((c.data as ProjectCategory[]) ?? []);
      setLoading(false);
    });
  };
  useEffect(load, []);

  const openEdit = (p: Project | 'new') => {
    setEditing(p);
    setError('');
    if (p === 'new') { setForm(EMPTY); return; }
    setForm({
      slug: p.slug, title: p.title, category_id: p.category_id ?? '', client: p.client ?? '',
      summary: p.summary ?? '', cover_image: p.cover_image ?? '', tags: (p.tags ?? []).join(', '),
      featured: p.featured, sort_order: p.sort_order, status: p.status,
      seo_title: p.seo_title ?? '', seo_description: p.seo_description ?? '',
    });
  };

  const save = async () => {
    setSaving(true);
    setError('');
    const row = {
      slug: form.slug.trim(), title: form.title.trim(),
      category_id: form.category_id || null, client: form.client || null,
      summary: form.summary, cover_image: form.cover_image || null,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      featured: form.featured, sort_order: Number(form.sort_order) || 0, status: form.status,
      seo_title: form.seo_title, seo_description: form.seo_description,
    };
    const { error: err } = editing === 'new'
      ? await sb().from('projects').insert(row)
      : await sb().from('projects').update(row).eq('id', (editing as Project).id);
    setSaving(false);
    if (err) { setError(err.message); return; }
    setEditing(null);
    load();
  };

  const remove = async (p: Project) => {
    if (!window.confirm(`Delete project "${p.title}"? Its case study will also be removed.`)) return;
    await sb().from('projects').delete().eq('id', p.id);
    load();
  };

  const toggleFeatured = async (p: Project) => {
    await sb().from('projects').update({ featured: !p.featured }).eq('id', p.id);
    load();
  };

  const set = (k: keyof FormState, v?: unknown) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [k]: v ?? e.target.value }));

  return (
    <>
      <PageHeader
        title="Portfolio"
        subtitle="Manage projects and portfolio categories. Add categories below."
        action={<button onClick={() => openEdit('new')} className="btn-primary text-sm"><Plus size={16} /> Add Project</button>}
      />

      <div className="mb-8 card-surface p-5">
        <h2 className="mb-3 text-sm font-semibold text-coolwhite">Project Categories</h2>
        <CategoryManager cats={cats} onChange={load} />
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="animate-spin text-cyan-accent" size={28} /></div>
      ) : (
        <AdminTable headers={['Project', 'Category', 'Featured', 'Status', 'Actions']}>
          {items.map((p) => (
            <tr key={p.id} className="hover:bg-white/5">
              <td className="px-5 py-4 font-medium text-coolwhite">{p.title}<span className="block text-xs text-muted-text">/portfolio/{p.slug}</span></td>
              <td className="px-5 py-4 text-muted-text">{p.project_categories?.name ?? '—'}</td>
              <td className="px-5 py-4">
                <button onClick={() => toggleFeatured(p)} aria-label="Toggle featured" className={p.featured ? 'text-amber-400' : 'text-muted-text hover:text-amber-400'}>
                  <Star size={17} fill={p.featured ? 'currentColor' : 'none'} />
                </button>
              </td>
              <td className="px-5 py-4"><StatusBadge status={p.status} /></td>
              <td className="px-5 py-4">
                <div className="flex gap-2">
                  <button onClick={() => openEdit(p)} aria-label={`Edit ${p.title}`} className="rounded-lg p-2 text-muted-text hover:text-cyan-accent hover:bg-white/10"><Pencil size={15} /></button>
                  <button onClick={() => remove(p)} aria-label={`Delete ${p.title}`} className="rounded-lg p-2 text-muted-text hover:text-red-400 hover:bg-red-500/10"><Trash2 size={15} /></button>
                </div>
              </td>
            </tr>
          ))}
        </AdminTable>
      )}

      {editing && (
        <Modal title={editing === 'new' ? 'Add Project' : 'Edit Project'} onClose={() => setEditing(null)} wide>
          <div className="space-y-4">
            {error && <p className="rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-300">{error}</p>}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Title"><input className="input-field" value={form.title} onChange={set('title')} /></Field>
              <Field label="Slug"><input className="input-field" value={form.slug} onChange={set('slug')} /></Field>
              <Field label="Category">
                <select className="input-field" value={form.category_id} onChange={set('category_id')}>
                  <option value="">None</option>
                  {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </Field>
              <Field label="Client"><input className="input-field" value={form.client} onChange={set('client')} /></Field>
            </div>
            <Field label="Summary"><textarea className="input-field" rows={3} value={form.summary} onChange={set('summary')} /></Field>
            <Field label="Cover image URL"><input className="input-field" value={form.cover_image} onChange={set('cover_image')} placeholder="Upload from Media Library and paste the URL" /></Field>
            <Field label="Tags (comma separated)"><input className="input-field" value={form.tags} onChange={set('tags')} /></Field>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Sort order"><input type="number" className="input-field" value={form.sort_order} onChange={set('sort_order')} /></Field>
              <Field label="Status">
                <select className="input-field" value={form.status} onChange={set('status')}>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </Field>
              <Field label="Featured">
                <select className="input-field" value={form.featured ? 'yes' : 'no'} onChange={(e) => setForm((f) => ({ ...f, featured: e.target.value === 'yes' }))}>
                  <option value="no">No</option>
                  <option value="yes">Yes</option>
                </select>
              </Field>
            </div>
            <details className="rounded-xl border border-white/10 p-4">
              <summary className="cursor-pointer text-sm font-medium text-coolwhite">SEO settings</summary>
              <div className="mt-4 space-y-4">
                <Field label="SEO title"><input className="input-field" value={form.seo_title} onChange={set('seo_title')} /></Field>
                <Field label="Meta description"><textarea className="input-field" rows={2} value={form.seo_description} onChange={set('seo_description')} /></Field>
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

function CategoryManager({ cats, onChange }: { cats: ProjectCategory[]; onChange: () => void }) {
  const [name, setName] = useState('');
  const add = async () => {
    if (!name.trim()) return;
    const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    await sb().from('project_categories').insert({ name: name.trim(), slug, sort_order: cats.length + 1 });
    setName('');
    onChange();
  };
  const remove = async (c: ProjectCategory) => {
    if (!window.confirm(`Delete category "${c.name}"?`)) return;
    await sb().from('project_categories').delete().eq('id', c.id);
    onChange();
  };
  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-3">
        {cats.map((c) => (
          <span key={c.id} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs text-coolwhite">
            {c.name}
            <button onClick={() => remove(c)} aria-label={`Remove ${c.name}`} className="text-muted-text hover:text-red-400">×</button>
          </span>
        ))}
      </div>
      <div className="flex gap-2 max-w-sm">
        <input className="input-field" value={name} onChange={(e) => setName(e.target.value)} placeholder="New category name" />
        <button onClick={add} className="btn-secondary text-sm shrink-0"><Plus size={15} /></button>
      </div>
    </div>
  );
}
