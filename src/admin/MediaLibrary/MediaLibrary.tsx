import { useEffect, useRef, useState } from 'react';
import { Upload, Trash2, Search, Loader2, FileText, Play } from 'lucide-react';
import { PageHeader } from '@/admin/components/ui';
import { sb } from '@/lib/dataClient';
import type { MediaAsset } from '@/types';

const MAX_SIZE = 50 * 1024 * 1024; // 50MB
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif', 'video/mp4', 'video/webm', 'application/pdf'];

export default function MediaLibrary() {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const load = () => {
    setLoading(true);
    sb().from('media_assets').select('*').order('created_at', { ascending: false }).then(({ data }) => {
      setAssets((data as MediaAsset[]) ?? []);
      setLoading(false);
    });
  };
  useEffect(load, []);

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    setError('');
    for (const file of Array.from(files)) {
      if (!ALLOWED.includes(file.type)) { setError(`"${file.name}" has an unsupported file type.`); continue; }
      if (file.size > MAX_SIZE) { setError(`"${file.name}" exceeds the 50MB limit.`); continue; }
      const path = `uploads/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const { error: upErr } = await sb().storage.from('media').upload(path, file);
      if (upErr) { setError(upErr.message); continue; }
      const { data: url } = sb().storage.from('media').getPublicUrl(path);
      await sb().from('media_assets').insert({
        file_name: file.name, storage_path: path, mime_type: file.type, size_bytes: file.size,
        alt_text: file.name.replace(/\.[^.]+$/, ''),
      });
      void url;
    }
    setUploading(false);
    if (fileRef.current) fileRef.current.value = '';
    load();
  };

  const remove = async (a: MediaAsset) => {
    if (!window.confirm(`Delete "${a.file_name}"? Check nothing references it first.`)) return;
    await sb().storage.from('media').remove([a.storage_path]);
    await sb().from('media_assets').delete().eq('id', a.id);
    load();
  };

  const updateMeta = async (a: MediaAsset, field: 'alt_text' | 'caption', value: string) => {
    await sb().from('media_assets').update({ [field]: value }).eq('id', a.id);
  };

  const publicUrl = (a: MediaAsset) => sb().storage.from('media').getPublicUrl(a.storage_path).data.publicUrl;

  const filtered = assets.filter((a) => a.file_name.toLowerCase().includes(query.toLowerCase()));

  return (
    <>
      <PageHeader
        title="Media Library"
        subtitle="Upload and manage images, videos and PDFs used across the website."
        action={
          <label className="btn-primary text-sm cursor-pointer">
            {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
            {uploading ? 'Uploading…' : 'Upload Files'}
            <input ref={fileRef} type="file" multiple accept="image/*,video/mp4,video/webm,application/pdf" className="hidden" onChange={(e) => upload(e.target.files)} />
          </label>
        }
      />

      {error && <p className="mb-5 rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-300">{error}</p>}

      <div className="relative mb-6 max-w-sm">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-text" />
        <input className="input-field pl-10" placeholder="Search files…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search media" />
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="animate-spin text-cyan-accent" size={28} /></div>
      ) : filtered.length === 0 ? (
        <p className="text-muted-text">No files yet. Upload your first asset.</p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((a) => {
            const url = publicUrl(a);
            const isImage = a.mime_type.startsWith('image/');
            const isVideo = a.mime_type.startsWith('video/');
            return (
              <div key={a.id} className="card-surface overflow-hidden">
                <div className="aspect-video bg-midnight-deep flex items-center justify-center">
                  {isImage ? (
                    <img src={url} alt={a.alt_text ?? ''} loading="lazy" className="h-full w-full object-cover" />
                  ) : isVideo ? (
                    <video src={url} className="h-full w-full object-cover" preload="metadata" />
                  ) : (
                    <FileText size={32} className="text-muted-text" />
                  )}
                  {isVideo && <Play size={28} className="absolute text-white/80" />}
                </div>
                <div className="p-4 space-y-2.5">
                  <p className="truncate text-sm font-medium text-coolwhite" title={a.file_name}>{a.file_name}</p>
                  <p className="text-[11px] text-muted-text">{(a.size_bytes / 1024 / 1024).toFixed(2)} MB</p>
                  <input
                    className="input-field text-xs" placeholder="Alt text" defaultValue={a.alt_text ?? ''}
                    onBlur={(e) => updateMeta(a, 'alt_text', e.target.value)} aria-label={`Alt text for ${a.file_name}`}
                  />
                  <input
                    className="input-field text-xs" placeholder="Caption" defaultValue={a.caption ?? ''}
                    onBlur={(e) => updateMeta(a, 'caption', e.target.value)} aria-label={`Caption for ${a.file_name}`}
                  />
                  <div className="flex justify-between items-center pt-1">
                    <a href={url} target="_blank" rel="noopener noreferrer" className="text-xs text-cyan-accent hover:underline">{url.slice(0, 32)}…</a>
                    <button onClick={() => remove(a)} aria-label={`Delete ${a.file_name}`} className="rounded-lg p-1.5 text-muted-text hover:text-red-400 hover:bg-red-500/10"><Trash2 size={14} /></button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
