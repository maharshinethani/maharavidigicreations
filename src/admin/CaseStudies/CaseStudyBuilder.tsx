import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  DndContext, closestCenter, PointerSensor, useSensor, useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext, verticalListSortingStrategy, useSortable, arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  GripVertical, Trash2, Copy, Eye, Save, Rocket, Type, Image as ImageIcon,
  Images, GalleryHorizontal, LayoutGrid, Play, FileText, Coins, BookOpen,
  Network, BarChart3, Code2, MoveVertical, Minus, Undo2, Redo2, ArrowLeft, MapPin,
} from 'lucide-react';
import { PageHeader, Field, StatusBadge } from '@/admin/components/ui';
import { sb } from '@/lib/dataClient';
import BlockRenderer from '@/components/case-study/BlockRenderer';
import type { BlockStyle } from '@/components/case-study/blockStyle';
import type { CaseStudy, CaseStudyBlock, BlockType } from '@/types';
import { DEFAULT_HUB_NODES } from '@/components/case-study/hubNodes';

const BLOCK_LIBRARY: { type: BlockType; label: string; icon: typeof Type }[] = [
  { type: 'rich-text', label: 'Rich Text', icon: Type },
  { type: 'single-image', label: 'Single Image', icon: ImageIcon },
  { type: 'multiple-images', label: 'Multiple Images', icon: Images },
  { type: 'image-gallery', label: 'Image Gallery', icon: GalleryHorizontal },
  { type: 'masonry-gallery', label: 'Masonry Gallery', icon: LayoutGrid },
  { type: 'image-slider', label: 'Image Slider', icon: GalleryHorizontal },
  { type: 'video-player', label: 'Video Player', icon: Play },
  { type: 'pdf-viewer', label: 'PDF Viewer', icon: FileText },
  { type: 'coin-viewer', label: '3D Coin Viewer', icon: Coins },
  { type: 'book-viewer', label: '3D Book Viewer', icon: BookOpen },
  { type: 'hub-diagram', label: 'Project Hub Diagram', icon: Network },
  { type: 'google-map', label: 'Google Map', icon: MapPin },
  { type: 'statistics', label: 'Statistics', icon: BarChart3 },
  { type: 'html-embed', label: 'HTML Embed', icon: Code2 },
  { type: 'spacer', label: 'Spacer', icon: MoveVertical },
  { type: 'divider', label: 'Divider', icon: Minus },
];

const IMAGE_BLOCKS = new Set<BlockType>([
  'single-image', 'multiple-images', 'image-gallery', 'masonry-gallery', 'image-slider', 'video-player',
]);

function defaultData(type: BlockType): Record<string, unknown> {
  switch (type) {
    case 'rich-text': return { html: '<p>Write your story here…</p>' };
    case 'single-image': return { src: '', alt: '' };
    case 'multiple-images': case 'image-gallery': case 'masonry-gallery': case 'image-slider': return { images: [] };
    case 'video-player': return { src: '' };
    case 'pdf-viewer': return { src: '' };
    case 'coin-viewer': return { images: ['', ''] };
    case 'book-viewer': return { images: ['', '', '', '', ''] };
    case 'hub-diagram': return { centerLabel: 'Your project', nodes: [...DEFAULT_HUB_NODES], theme: 'light' };
    case 'google-map': return { query: '', zoom: 14, height: 420 };
    case 'statistics': return { items: [{ label: 'Metric', value: '10+' }] };
    case 'html-embed': return { html: '', height: 320 };
    case 'spacer': return { height: 48 };
    case 'divider': return { margin: 24 };
    default: return {};
  }
}

function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function SortableBlock({ block, index, selected, onSelect, onDelete, onDuplicate }: {
  block: CaseStudyBlock; index: number; selected: boolean;
  onSelect: () => void; onDelete: () => void; onDuplicate: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: block.id });
  const style = { transform: CSS.Transform.toString(transform), transition };
  const label = BLOCK_LIBRARY.find((b) => b.type === block.type)?.label ?? block.type;

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={onSelect}
      className={`group relative rounded-xl border p-3 cursor-pointer transition-colors ${
        selected ? 'border-cyan-accent bg-cyan-500/5' : 'border-white/10 bg-white/[0.03] hover:border-white/25'
      } ${isDragging ? 'opacity-50' : ''}`}
    >
      <div className="flex items-center gap-3">
        <button {...attributes} {...listeners} aria-label="Drag to reorder" className="cursor-grab active:cursor-grabbing text-muted-text hover:text-coolwhite touch-none">
          <GripVertical size={16} />
        </button>
        <span className="text-xs font-mono text-muted-text">{index + 1}.</span>
        <span className="text-sm font-medium text-coolwhite">{label}</span>
        <span className="ml-auto flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <button onClick={(e) => { e.stopPropagation(); onDuplicate(); }} aria-label="Duplicate block" className="rounded-lg p-1.5 text-muted-text hover:text-cyan-accent hover:bg-white/10"><Copy size={14} /></button>
          <button onClick={(e) => { e.stopPropagation(); onDelete(); }} aria-label="Delete block" className="rounded-lg p-1.5 text-muted-text hover:text-red-400 hover:bg-red-500/10"><Trash2 size={14} /></button>
        </span>
      </div>
    </div>
  );
}

export default function CaseStudyBuilder() {
  const { id } = useParams<{ id: string }>();
  const [study, setStudy] = useState<CaseStudy | null>(null);
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState<'draft' | 'published'>('draft');
  const [blocks, setBlocks] = useState<CaseStudyBlock[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [saveError, setSaveError] = useState('');
  const [preview, setPreview] = useState(false);
  const history = useRef<{ blocks: CaseStudyBlock[]; title: string }[]>([]);
  const hIndex = useRef(-1);
  const skipHistory = useRef(false);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  useEffect(() => {
    sb().from('case_studies').select('*, projects(slug, title)').eq('id', id).maybeSingle().then(({ data }) => {
      if (data) {
        const cs = data as CaseStudy;
        setStudy(cs);
        setTitle(cs.title);
        setStatus(cs.status);
        setBlocks(cs.blocks ?? []);
        history.current = [{ blocks: cs.blocks ?? [], title: cs.title }];
        hIndex.current = 0;
      }
    });
  }, [id]);

  const pushHistory = useCallback((next: { blocks: CaseStudyBlock[]; title: string }) => {
    if (skipHistory.current) { skipHistory.current = false; return; }
    history.current = history.current.slice(0, hIndex.current + 1);
    history.current.push(next);
    if (history.current.length > 50) history.current.shift();
    hIndex.current = history.current.length - 1;
  }, []);

  const apply = (updater: (prev: { blocks: CaseStudyBlock[]; title: string }) => { blocks: CaseStudyBlock[]; title: string }) => {
    setBlocks((prevBlocks) => {
      const prev = { blocks: prevBlocks, title };
      const next = updater(prev);
      pushHistory(next);
      return next.blocks;
    });
  };

  // Data-only edits (properties panel) also join history so Undo restores them.
  const updateData = (bid: string, data: Record<string, unknown>) => {
    apply((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) => (b.id === bid ? { ...b, data: { ...b.data, ...data } } : b)),
    }));
  };

  const undo = () => {
    if (hIndex.current > 0) {
      hIndex.current -= 1;
      const state = history.current[hIndex.current];
      skipHistory.current = true;
      setBlocks(state.blocks);
      setTitle(state.title);
    }
  };
  const redo = () => {
    if (hIndex.current < history.current.length - 1) {
      hIndex.current += 1;
      const state = history.current[hIndex.current];
      skipHistory.current = true;
      setBlocks(state.blocks);
      setTitle(state.title);
    }
  };

  // Autosave (debounced)
  useEffect(() => {
    if (!study) return;
    const t = setTimeout(async () => {
      setSaveState('saving');
      const { error } = await sb().from('case_studies').update({
        title, blocks, status, block_version: (study.block_version ?? 1),
        updated_at: new Date().toISOString(),
      }).eq('id', id);
      if (error) { setSaveState('error'); setSaveError(error.message); }
      else setSaveState('saved');
    }, 1200);
    return () => clearTimeout(t);
  }, [blocks, title, status, study, id]);

  const addBlock = (type: BlockType) => {
    const block: CaseStudyBlock = { id: uid(), type, data: defaultData(type) };
    apply((prev) => ({ ...prev, blocks: [...prev.blocks, block] }));
    setSelectedId(block.id);
  };

  const deleteBlock = (bid: string) => {
    apply((prev) => ({ ...prev, blocks: prev.blocks.filter((b) => b.id !== bid) }));
    if (selectedId === bid) setSelectedId(null);
  };

  const duplicateBlock = (bid: string) => {
    apply((prev) => {
      const idx = prev.blocks.findIndex((b) => b.id === bid);
      if (idx < 0) return prev;
      const copy = { ...prev.blocks[idx], id: uid() };
      const next = [...prev.blocks];
      next.splice(idx + 1, 0, copy);
      return { ...prev, blocks: next };
    });
  };

  const onDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    if (over && active.id !== over.id) {
      apply((prev) => {
        const oldIdx = prev.blocks.findIndex((b) => b.id === active.id);
        const newIdx = prev.blocks.findIndex((b) => b.id === over.id);
        return { ...prev, blocks: arrayMove(prev.blocks, oldIdx, newIdx) };
      });
    }
  };


  const uploadFile = async (bid: string, key: string, file: File, index?: number) => {
    const path = `case-studies/${id}/${uid()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const { error } = await sb().storage.from('media').upload(path, file);
    if (error) {
      setSaveState('error');
      setSaveError(`Upload failed: ${error.message}`);
      return;
    }
    const { data: urlData } = sb().storage.from('media').getPublicUrl(path);
    // Read the latest blocks via the functional updater (not the render closure)
    // so concurrent/multi-file uploads never overwrite each other.
    setBlocks((prev) => prev.map((b) => {
      if (b.id !== bid) return b;
      if (typeof index === 'number') {
        const arr = [...((b.data[key] as string[]) ?? [])];
        arr[index] = urlData.publicUrl;
        return { ...b, data: { ...b.data, [key]: arr } };
      }
      return { ...b, data: { ...b.data, [key]: urlData.publicUrl } };
    }));
  };

  const setPublishStatus = async (next: 'draft' | 'published') => {
    setStatus(next);
    const { error } = await sb().from('case_studies').update({ status: next, updated_at: new Date().toISOString() }).eq('id', id);
    if (error) {
      setSaveState('error');
      setSaveError(`Status change failed: ${error.message}`);
    }
  };

  const onTitleChange = (v: string) => {
    setTitle(v);
    pushHistory({ blocks, title: v });
  };

  const selected = useMemo(() => blocks.find((b) => b.id === selectedId) ?? null, [blocks, selectedId]);

  if (!study) return <div className="flex justify-center py-16"><div className="h-8 w-8 rounded-full border-2 border-cyan-accent border-t-transparent animate-spin" /></div>;

  return (
    <>
      <PageHeader
        title={title || 'Case Study'}
        subtitle={saveState === 'saving' ? 'Saving…' : saveState === 'saved' ? 'All changes saved' : saveState === 'error' ? saveError : ' '}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Link to="/admin/case-studies" className="btn-secondary text-sm"><ArrowLeft size={15} /> Back</Link>
            <button onClick={undo} disabled={hIndex.current <= 0} aria-label="Undo" className="btn-secondary text-sm px-3"><Undo2 size={15} /></button>
            <button onClick={redo} disabled={hIndex.current >= history.current.length - 1} aria-label="Redo" className="btn-secondary text-sm px-3"><Redo2 size={15} /></button>
            <button onClick={() => setPreview((p) => !p)} className={`btn-secondary text-sm ${preview ? 'border-cyan-accent text-cyan-accent' : ''}`}>
              <Eye size={15} /> {preview ? 'Edit' : 'Preview'}
            </button>
            {status === 'draft' ? (
              <button onClick={() => setPublishStatus('published')} className="btn-primary text-sm"><Rocket size={15} /> Publish</button>
            ) : (
              <button onClick={() => setPublishStatus('draft')} className="btn-primary text-sm"><Save size={15} /> Unpublish</button>
            )}
          </div>
        }
      />

      <div className="mb-5 flex flex-wrap gap-3 items-center">
        <input value={title} onChange={(e) => onTitleChange(e.target.value)} className="input-field max-w-md" placeholder="Case study title" aria-label="Case study title" />
        <StatusBadge status={status} />
      </div>

      {preview ? (
        <div className="card-surface p-8">
          {blocks.length === 0 ? <p className="text-muted-text">Nothing to preview yet.</p> : blocks.map((b) => <BlockRenderer key={b.id} block={b} />)}
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[240px_1fr_300px]">
          {/* LEFT: library */}
          <aside className="card-surface h-fit p-4 lg:sticky lg:top-6" aria-label="Block library">
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-text">Blocks</h2>
            <div className="grid grid-cols-1 gap-1.5">
              {BLOCK_LIBRARY.map(({ type, label, icon: Icon }) => (
                <button key={type} onClick={() => addBlock(type)} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-muted-text transition-colors hover:bg-white/5 hover:text-coolwhite">
                  <Icon size={15} className="text-cyan-accent" /> {label}
                </button>
              ))}
            </div>
          </aside>

          {/* CENTER: canvas */}
          <main className="min-h-[400px]">
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
              <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-2.5">
                  {blocks.length === 0 && (
                    <div className="card-surface flex flex-col items-center justify-center gap-3 p-14 text-center border-dashed">
                      <p className="text-sm text-muted-text">Add blocks from the left panel to build this case study.</p>
                    </div>
                  )}
                  {blocks.map((b, i) => (
                    <SortableBlock
                      key={b.id} block={b} index={i}
                      selected={b.id === selectedId}
                      onSelect={() => setSelectedId(b.id)}
                      onDelete={() => deleteBlock(b.id)}
                      onDuplicate={() => duplicateBlock(b.id)}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          </main>

          {/* RIGHT: settings */}
          <aside className="card-surface h-fit p-5 lg:sticky lg:top-6" aria-label="Block settings">
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted-text">Block Settings</h2>
            {!selected ? (
              <p className="text-sm text-muted-text">Select a block to edit its content.</p>
            ) : (
              <BlockSettings block={selected} onChange={(d) => updateData(selected.id, d)} onUpload={(key, file, idx) => uploadFile(selected.id, key, file, idx)} />
            )}
          </aside>
        </div>
      )}
    </>
  );
}

// Reusable style controls, shown under the per-type fields in the settings
// panel. Values live in block.data.style so they persist like any other data.
function StyleControls({ s, onStyle, isImage }: { s: BlockStyle; onStyle: (patch: Partial<BlockStyle>) => void; isImage: boolean }) {
  const label = 'text-[11px] font-medium uppercase tracking-wider text-muted-text';
  const input = 'input-field text-xs py-1.5';

  return (
    <div className="space-y-4 border-t border-white/10 pt-4">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-cyan-accent">Style</p>

      {/* Text */}
      <div className="space-y-2">
        <p className={label}>Text</p>
        <div className="grid grid-cols-2 gap-2">
          <select className={input} value={s.fontFamily ?? 'default'} onChange={(e) => onStyle({ fontFamily: e.target.value as BlockStyle['fontFamily'] })} aria-label="Font family">
            <option value="default">Font: Default</option>
            <option value="serif">Font: Serif (Georgia)</option>
            <option value="sans">Font: Sans (Helvetica)</option>
            <option value="mono">Font: Mono (code)</option>
            <option value="display">Font: Playfair Display</option>
            <option value="inter">Font: Inter</option>
            <option value="elegant">Font: Cormorant Garamond</option>
            <option value="modern">Font: Montserrat</option>
            <option value="clean">Font: Source Sans 3</option>
            <option value="editorial">Font: DM Serif Display</option>
          </select>
          <select className={input} value={s.fontWeight ?? 'regular'} onChange={(e) => onStyle({ fontWeight: e.target.value as BlockStyle['fontWeight'] })} aria-label="Font weight">
            <option value="regular">Weight: Regular</option>
            <option value="bold">Weight: Bold</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <span className={label}>Size desktop (px)</span>
            <input type="number" min={8} max={120} className={input} value={s.fontSize ?? ''} onChange={(e) => onStyle({ fontSize: e.target.value ? Number(e.target.value) : undefined })} />
          </label>
          <label className="space-y-1">
            <span className={label}>Letter spacing</span>
            <input type="number" step={0.5} className={input} value={s.letterSpacing ?? ''} onChange={(e) => onStyle({ letterSpacing: e.target.value ? Number(e.target.value) : undefined })} />
          </label>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <span className={label}>Size tablet (px)</span>
            <input type="number" min={8} max={120} className={input} value={s.fontSizeTablet ?? ''} onChange={(e) => onStyle({ fontSizeTablet: e.target.value ? Number(e.target.value) : undefined })} />
          </label>
          <label className="space-y-1">
            <span className={label}>Size mobile (px)</span>
            <input type="number" min={8} max={120} className={input} value={s.fontSizeMobile ?? ''} onChange={(e) => onStyle({ fontSizeMobile: e.target.value ? Number(e.target.value) : undefined })} />
          </label>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <span className={label}>Color</span>
            <input type="color" className="input-field h-9 p-1" value={s.textColor ?? '#f1f0ff'} onChange={(e) => onStyle({ textColor: e.target.value })} />
          </label>
          <div className="flex items-end gap-3 pb-1">
            <label className="flex items-center gap-1.5 text-xs text-muted-text">
              <input type="checkbox" checked={!!s.italic} onChange={(e) => onStyle({ italic: e.target.checked })} /> Italic
            </label>
            <label className="flex items-center gap-1.5 text-xs text-muted-text">
              <input type="checkbox" checked={!!s.underline} onChange={(e) => onStyle({ underline: e.target.checked })} /> Underline
            </label>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <select className={input} value={s.textAlign ?? 'left'} onChange={(e) => onStyle({ textAlign: e.target.value as BlockStyle['textAlign'] })} aria-label="Text alignment">
            <option value="left">Align: Left</option>
            <option value="center">Align: Center</option>
            <option value="right">Align: Right</option>
          </select>
          <label className="flex items-center gap-2 pb-1.5 text-xs text-muted-text">
            <input type="checkbox" checked={!!s.responsiveFontSize} onChange={(e) => onStyle({ responsiveFontSize: e.target.checked })} />
            Responsive size
          </label>
        </div>
      </div>

      {/* Image — shown for image-bearing blocks only */}
      {isImage && (
        <div className="space-y-2">
          <p className={label}>Image</p>
          <div className="grid grid-cols-3 gap-2">
            <label className="space-y-1">
              <span className={label}>Width %</span>
              <input type="number" min={5} max={100} className={input} value={s.width ?? ''} onChange={(e) => onStyle({ width: e.target.value ? Number(e.target.value) : undefined })} />
            </label>
            <label className="space-y-1">
              <span className={label}>Tablet %</span>
              <input type="number" min={5} max={100} className={input} value={s.tabletWidth ?? ''} onChange={(e) => onStyle({ tabletWidth: e.target.value ? Number(e.target.value) : undefined })} />
            </label>
            <label className="space-y-1">
              <span className={label}>Mobile %</span>
              <input type="number" min={5} max={100} className={input} value={s.mobileWidth ?? ''} onChange={(e) => onStyle({ mobileWidth: e.target.value ? Number(e.target.value) : undefined })} />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className={label}>Aspect ratio</span>
              <input type="text" placeholder="16:9" className={input} value={s.aspectRatio ?? ''} onChange={(e) => onStyle({ aspectRatio: e.target.value })} />
            </label>
            <label className="space-y-1">
              <span className={label}>Height (px)</span>
              <input type="number" min={40} className={input} value={s.height ?? ''} onChange={(e) => onStyle({ height: e.target.value ? Number(e.target.value) : undefined })} />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className={label}>Alignment</span>
              <select className={input} value={s.align ?? 'center'} onChange={(e) => onStyle({ align: e.target.value as BlockStyle['align'] })}>
                <option value="left">Left</option>
                <option value="center">Center</option>
                <option value="right">Right</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className={label}>Object fit</span>
              <select className={input} value={s.objectFit ?? 'cover'} onChange={(e) => onStyle({ objectFit: e.target.value as BlockStyle['objectFit'] })}>
                <option value="cover">Cover</option>
                <option value="contain">Contain</option>
              </select>
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className={label}>Radius (px)</span>
              <input type="number" min={0} className={input} value={s.borderRadius ?? ''} onChange={(e) => onStyle({ borderRadius: e.target.value ? Number(e.target.value) : undefined })} />
            </label>
            <label className="space-y-1">
              <span className={label}>Opacity (%)</span>
              <input type="number" min={10} max={100} className={input} value={s.opacity ?? ''} onChange={(e) => onStyle({ opacity: e.target.value ? Number(e.target.value) : undefined })} />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className={label}>Shadow</span>
              <select className={input} value={s.shadow ?? 'none'} onChange={(e) => onStyle({ shadow: e.target.value as BlockStyle['shadow'] })}>
                <option value="none">None</option>
                <option value="sm">Small</option>
                <option value="md">Medium</option>
                <option value="lg">Large</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className={label}>Border (px)</span>
              <input type="number" min={0} max={10} className={input} value={s.borderWidth ?? ''} onChange={(e) => onStyle({ borderWidth: e.target.value ? Number(e.target.value) : undefined })} />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className={label}>Border color</span>
              <input type="color" className="input-field h-9 p-1" value={s.borderColor ?? '#ffffff33'} onChange={(e) => onStyle({ borderColor: e.target.value })} />
            </label>
            <label className="space-y-1">
              <span className={label}>Caption</span>
              <input type="text" className={input} value={s.caption ?? ''} onChange={(e) => onStyle({ caption: e.target.value })} />
            </label>
          </div>
          <label className="flex items-center gap-2 text-xs text-muted-text">
            <input type="checkbox" checked={!!s.lightbox} onChange={(e) => onStyle({ lightbox: e.target.checked })} />
            Enable lightbox (click to enlarge)
          </label>
        </div>
      )}

      {/* Section */}
      <div className="space-y-2">
        <p className={label}>Section</p>
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <span className={label}>Background</span>
            <input type="color" className="input-field h-9 p-1" value={s.bgColor ?? '#0a0e1a'} onChange={(e) => onStyle({ bgColor: e.target.value })} />
          </label>
          <label className="space-y-1">
            <span className={label}>Padding Y (px)</span>
            <input type="number" min={0} max={200} className={input} value={s.paddingY ?? ''} onChange={(e) => onStyle({ paddingY: e.target.value ? Number(e.target.value) : undefined })} />
          </label>
        </div>
        <label className="space-y-1 block">
          <span className={label}>Content width</span>
          <select className={input} value={s.contentWidth ?? 'default'} onChange={(e) => onStyle({ contentWidth: e.target.value as BlockStyle['contentWidth'] })}>
            <option value="default">Default</option>
            <option value="narrow">Narrow (640px)</option>
            <option value="normal">Normal (800px)</option>
            <option value="wide">Wide (1024px)</option>
            <option value="full">Full bleed</option>
          </select>
        </label>
      </div>

      <button
        onClick={() => onStyle({ __reset: true } as Partial<BlockStyle>)}
        className="text-xs text-muted-text hover:text-red-400 underline"
      >
        Reset all styles
      </button>
    </div>
  );
}

function BlockSettings({ block, onChange, onUpload }: {
  block: CaseStudyBlock;
  onChange: (data: Record<string, unknown>) => void;
  onUpload: (key: string, file: File, index?: number) => void;
}) {
  const d = block.data;
  const set = (k: string, v: unknown) => onChange({ [k]: v });
  const styleObj = (d.style && typeof d.style === 'object' ? d.style : {}) as BlockStyle;
  const setStyle = (patch: Partial<BlockStyle>) => {
    if ('__reset' in patch) { set('style', {}); return; }
    const next = { ...styleObj, ...patch };
    // Drop empty keys so old blocks stay byte-identical unless edited.
    for (const k of Object.keys(next) as (keyof BlockStyle)[]) {
      if (next[k] === undefined || next[k] === '' || next[k] === false) delete next[k];
    }
    set('style', next);
  };

  switch (block.type) {
    case 'rich-text':
      return (
        <div className="space-y-4">
          <Field label="Paragraph text (plain text, blank line = new paragraph)">
            <textarea className="input-field" rows={8} value={String(d.html ?? '')} onChange={(e) => set('html', e.target.value)} />
          </Field>
          <p className="text-xs text-muted-text">HTML is sanitized on render; scripts are stripped.</p>
          <StyleControls s={styleObj} onStyle={setStyle} isImage={IMAGE_BLOCKS.has(block.type)} />
        </div>
      );
    case 'single-image':
      return (
        <div className="space-y-4">
          <Field label="Upload image">
            <input type="file" accept="image/*" className="input-field" onChange={(e) => e.target.files?.[0] && onUpload('src', e.target.files[0])} />
          </Field>
          {d.src ? <img src={String(d.src)} alt="" className="rounded-lg w-full" /> : null}
          <Field label="Alt text"><input className="input-field" value={String(d.alt ?? '')} onChange={(e) => set('alt', e.target.value)} /></Field>
          <StyleControls s={styleObj} onStyle={setStyle} isImage={IMAGE_BLOCKS.has(block.type)} />
        </div>
      );
    case 'multiple-images': case 'image-gallery': case 'masonry-gallery': case 'image-slider': {
      const imgs = (d.images as string[]) ?? [];
      return (
        <div className="space-y-3">
          {imgs.map((img, i) => (
            <div key={i} className="flex items-center gap-2">
              <img src={img} alt="" className="h-10 w-14 rounded object-cover shrink-0" />
              <input type="file" accept="image/*" aria-label={`Replace image ${i + 1}`} className="input-field text-xs" onChange={(e) => e.target.files?.[0] && onUpload('images', e.target.files[0], i)} />
              <button onClick={() => set('images', imgs.filter((_, j) => j !== i))} aria-label="Remove image" className="shrink-0 rounded p-1.5 text-muted-text hover:text-red-400"><Trash2 size={14} /></button>
            </div>
          ))}
          <input type="file" accept="image/*" multiple aria-label="Add images" className="input-field text-xs" onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            if (!files.length) return;
            const base = imgs.length;
            files.forEach((f, k) => onUpload('images', f, base + k));
          }} />
          <StyleControls s={styleObj} onStyle={setStyle} isImage={IMAGE_BLOCKS.has(block.type)} />
        </div>
      );
    }
    case 'video-player':
      return (
        <div className="space-y-4">
          <Field label="Upload video">
            <input type="file" accept="video/*" className="input-field" onChange={(e) => e.target.files?.[0] && onUpload('src', e.target.files[0])} />
          </Field>
          {d.src ? <video src={String(d.src)} controls className="rounded-lg w-full" /> : null}
          <StyleControls s={styleObj} onStyle={setStyle} isImage={IMAGE_BLOCKS.has(block.type)} />
        </div>
      );
    case 'pdf-viewer':
      return (
        <div className="space-y-4">
          <Field label="Upload PDF">
            <input type="file" accept="application/pdf" className="input-field" onChange={(e) => e.target.files?.[0] && onUpload('src', e.target.files[0])} />
          </Field>
          <StyleControls s={styleObj} onStyle={setStyle} isImage={IMAGE_BLOCKS.has(block.type)} />
        </div>
      );
    case 'coin-viewer': {
      const imgs = (d.images as string[]) ?? [];
      return (
        <div className="space-y-3">
          <p className="text-xs text-muted-text">Exactly 2 images: front and back of the coin.</p>
          {imgs.map((img, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="text-xs text-muted-text w-14">{i === 0 ? 'Front' : 'Back'}</span>
              <input type="file" accept="image/*" aria-label={`Coin ${i === 0 ? 'front' : 'back'} image`} className="input-field text-xs" onChange={(e) => e.target.files?.[0] && onUpload('images', e.target.files[0], i)} />
            </div>
          ))}
        </div>
      );
    }
    case 'book-viewer': {
      const imgs = (d.images as string[]) ?? [];
      return (
        <div className="space-y-3">
          <p className="text-xs text-muted-text">Exactly 5 images, in page order.</p>
          {imgs.map((img, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="text-xs text-muted-text w-14">Image {i + 1}</span>
              <input type="file" accept="image/*" aria-label={`Book image ${i + 1}`} className="input-field text-xs" onChange={(e) => e.target.files?.[0] && onUpload('images', e.target.files[0], i)} />
            </div>
          ))}
        </div>
      );
    }
    case 'hub-diagram':
      return (
        <div className="space-y-4">
          <Field label="Center label"><input className="input-field" value={String(d.centerLabel ?? 'Your project')} onChange={(e) => set('centerLabel', e.target.value)} /></Field>
          {(['Node 1', 'Node 2', 'Node 3', 'Node 4', 'Node 5', 'Node 6'] as const).map((label, i) => (
            <Field key={i} label={label}>
              <input
                className="input-field" placeholder={DEFAULT_HUB_NODES[i]}
                value={((d.nodes as string[]) ?? [])[i] ?? ''}
                onChange={(e) => { const next = [...((d.nodes as string[]) ?? [])]; next[i] = e.target.value; set('nodes', next); }}
              />
            </Field>
          ))}
          <label className="flex items-center gap-2 text-xs text-muted-text">
            <input type="checkbox" checked={d.theme === 'dark'} onChange={(e) => set('theme', e.target.checked ? 'dark' : 'light')} />
            Dark cinematic theme
          </label>
          <StyleControls s={styleObj} onStyle={setStyle} isImage={false} />
        </div>
      );
    case 'google-map':
      return (
        <div className="space-y-4">
          <Field label="Location (address or place name)">
            <input className="input-field" placeholder="e.g. Hyderabad, India" value={String(d.query ?? '')} onChange={(e) => set('query', e.target.value)} />
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="text-xs text-muted-text">Zoom (3-21)</span>
              <input type="number" min={3} max={21} className="input-field" value={Number(d.zoom ?? 14)} onChange={(e) => set('zoom', Number(e.target.value))} />
            </label>
            <label className="space-y-1">
              <span className="text-xs text-muted-text">Height (px)</span>
              <input type="number" min={200} className="input-field" value={Number(d.height ?? 420)} onChange={(e) => set('height', Number(e.target.value))} />
            </label>
          </div>
          <StyleControls s={styleObj} onStyle={setStyle} isImage={false} />
        </div>
      );
    case 'statistics': {
      const items = (d.items as { label: string; value: string }[]) ?? [];
      return (
        <div className="space-y-3">
          {items.map((s, i) => (
            <div key={i} className="rounded-lg border border-white/10 p-3 space-y-2">
              <input className="input-field text-xs" placeholder="Label" value={s.label} onChange={(e) => { const next = [...items]; next[i] = { ...next[i], label: e.target.value }; set('items', next); }} />
              <input className="input-field text-xs" placeholder="Value" value={s.value} onChange={(e) => { const next = [...items]; next[i] = { ...next[i], value: e.target.value }; set('items', next); }} />
              <button onClick={() => set('items', items.filter((_, j) => j !== i))} className="text-xs text-red-400 hover:underline">Remove</button>
            </div>
          ))}
          <button onClick={() => set('items', [...items, { label: '', value: '' }])} className="btn-secondary w-full justify-center text-xs">Add stat</button>
          <StyleControls s={styleObj} onStyle={setStyle} isImage={IMAGE_BLOCKS.has(block.type)} />
        </div>
      );
    }
    case 'html-embed':
      return (
        <div className="space-y-4">
          <Field label="HTML embed (sandboxed, scripts removed)">
            <textarea className="input-field font-mono text-xs" rows={8} value={String(d.html ?? '')} onChange={(e) => set('html', e.target.value)} />
          </Field>
          <Field label="Height (px)"><input type="number" className="input-field" value={Number(d.height ?? 320)} onChange={(e) => set('height', Number(e.target.value))} /></Field>
          <StyleControls s={styleObj} onStyle={setStyle} isImage={IMAGE_BLOCKS.has(block.type)} />
        </div>
      );
    case 'spacer':
      return (
        <div className="space-y-4">
          <Field label="Height (px)"><input type="number" className="input-field" value={Number(d.height ?? 48)} onChange={(e) => set('height', Number(e.target.value))} /></Field>
          <StyleControls s={styleObj} onStyle={setStyle} isImage={IMAGE_BLOCKS.has(block.type)} />
        </div>
      );
    case 'divider':
      return (
        <div className="space-y-4">
          <Field label="Vertical margin (px)"><input type="number" className="input-field" value={Number(d.margin ?? 24)} onChange={(e) => set('margin', Number(e.target.value))} /></Field>
          <StyleControls s={styleObj} onStyle={setStyle} isImage={IMAGE_BLOCKS.has(block.type)} />
        </div>
      );
    default:
      return null;
  }
}
