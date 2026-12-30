import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Loader2, ExternalLink } from 'lucide-react';
import { PageHeader, Modal, Field, AdminTable, StatusBadge } from '@/admin/components/ui';
import { sb } from '@/lib/dataClient';
import type { BlogPost, BlogCategory } from '@/types';

const EMPTY = {
  slug: '', title: '', excerpt: '', content: '', cover_image: '', category_id: '',
  tags: '', status: 'draft' as 'draft' | 'published', publish_at: '',
  seo_title: '', seo_description: '',
};

export default function Blog() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [cats, setCats] = useState<BlogCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<BlogPost | 'new' | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [newCat, setNewCat] = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([
      sb().from('blog_posts').select('*, blog_categories(name, slug)').order('created_at', { ascending: false }),
      sb().from('blog_categories').select('*').order('name'),
    ]).then(([p, c]) => {
      setPosts((p.data as BlogPost[]) ?? []);
      setCats((c.data as BlogCategory[]) ?? []);
      setLoading(false);
    });
  };
  useEffect(load, []);

  const openEdit = (p: BlogPost | 'new') => {
    setEditing(p);
    setError('');
    if (p === 'new') { setForm(EMPTY); return; }
    setForm({
      slug: p.slug, title: p.title, excerpt: p.excerpt ?? '', content: p.content ?? '',
      cover_image: p.cover_image ?? '', category_id: p.category_id ?? '',
      tags: (p.tags ?? []).join(', '), status: p.status,
      publish_at: p.publish_at ? p.publish_at.slice(0, 10) : '',
      seo_title: p.seo_title ?? '', seo_description: p.seo_description ?? '',
    });
  };

  const save = async () => {
    setSaving(true);
    setError('');
    const row = {
      slug: form.slug.trim(), title: form.title.trim(), excerpt: form.excerpt,
      content: form.content, cover_image: form.cover_image || null,
      category_id: form.category_id || null,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      status: form.status,
      publish_at: form.publish_at ? new Date(form.publish_at).toISOString() : null,
      ...(form.status === 'published' ? { published_at: new Date().toISOString() } : {}),
      seo_title: form.seo_title, seo_description: form.seo_description,
    };
    const { error: err } = editing === 'new'
      ? await sb().from('blog_posts').insert(row)
      : await sb().from('blog_posts').update(row).eq('id', (editing as BlogPost).id);
    setSaving(false);
    if (err) { setError(err.message); return; }
    setEditing(null);
    load();
  };

  const remove = async (p: BlogPost) => {
    if (!window.confirm(`Delete article "${p.title}"?`)) return;
    await sb().from('blog_posts').delete().eq('id', p.id);
    load();
  };

  const addCategory = async () => {
    if (!newCat.trim()) return;
    const slug = newCat.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    await sb().from('blog_categories').insert({ name: newCat.trim(), slug });
    setNewCat('');
    load();
  };

  const set = (k: keyof typeof EMPTY) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <>
      <PageHeader
        title="Blog"
        subtitle="Write, schedule and publish insight articles."
        action={<button onClick={() => openEdit('new')} className="btn-primary text-sm"><Plus size={16} /> New Article</button>}
      />

      <div className="card-surface mb-8 p-5">
        <h2 className="mb-3 text-sm font-semibold text-coolwhite">Categories</h2>
        <div className="flex flex-wrap gap-2 mb-3">
          {cats.map((c) => <span key={c.id} className="rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs text-coolwhite">{c.name}</span>)}
        </div>
        <div className="flex gap-2 max-w-sm">
          <input className="input-field" value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder="New category" aria-label="New blog category" />
          <button onClick={addCategory} className="btn-secondary text-sm shrink-0"><Plus size={15} /></button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="animate-spin text-cyan-accent" size={28} /></div>
      ) : posts.length === 0 ? (
        <p className="text-muted-text">No articles yet.</p>
      ) : (
        <AdminTable headers={['Article', 'Category', 'Status', 'Published', 'Actions']}>
          {posts.map((p) => (
            <tr key={p.id} className="hover:bg-white/5">
              <td className="px-5 py-4 font-medium text-coolwhite max-w-md">{p.title}<span className="block text-xs text-muted-text">/blog/{p.slug}</span></td>
              <td className="px-5 py-4 text-muted-text">{p.blog_categories?.name ?? '—'}</td>
              <td className="px-5 py-4"><StatusBadge status={p.status} /></td>
              <td className="px-5 py-4 text-xs text-muted-text">{p.published_at ? new Date(p.published_at).toLocaleDateString('en-IN') : '—'}</td>
              <td className="px-5 py-4">
                <div className="flex gap-2">
                  <button onClick={() => openEdit(p)} aria-label={`Edit ${p.title}`} className="rounded-lg p-2 text-muted-text hover:text-cyan-accent hover:bg-white/10"><Pencil size={15} /></button>
                  {p.status === 'published' && (
                    <Link to={`/blog/${p.slug}`} target="_blank" aria-label="View article" className="rounded-lg p-2 text-muted-text hover:text-cyan-accent hover:bg-white/10"><ExternalLink size={15} /></Link>
                  )}
                  <button onClick={() => remove(p)} aria-label={`Delete ${p.title}`} className="rounded-lg p-2 text-muted-text hover:text-red-400 hover:bg-red-500/10"><Trash2 size={15} /></button>
                </div>
              </td>
            </tr>
          ))}
        </AdminTable>
      )}

      {editing && (
        <Modal title={editing === 'new' ? 'New Article' : 'Edit Article'} onClose={() => setEditing(null)} wide>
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
              <Field label="Tags (comma separated)"><input className="input-field" value={form.tags} onChange={set('tags')} /></Field>
            </div>
            <Field label="Excerpt"><textarea className="input-field" rows={2} value={form.excerpt} onChange={set('excerpt')} /></Field>
            <Field label="Content (blank line between paragraphs)"><textarea className="input-field" rows={12} value={form.content} onChange={set('content')} /></Field>
            <Field label="Cover image URL"><input className="input-field" value={form.cover_image} onChange={set('cover_image')} placeholder="Paste a Media Library URL" /></Field>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Status">
                <select className="input-field" value={form.status} onChange={set('status')}>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </Field>
              <Field label="Schedule (publish at)"><input type="date" className="input-field" value={form.publish_at} onChange={set('publish_at')} /></Field>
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
