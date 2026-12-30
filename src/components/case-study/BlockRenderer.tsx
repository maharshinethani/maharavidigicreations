import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import DOMPurify from 'dompurify';
import CoinViewer from './CoinViewer';
import BookViewer from './BookViewer';
import HubDiagram from './HubDiagram';
import MapEmbed from './MapEmbed';
import {
  getStyle, textCss, sectionCss, contentWidthCss, imageCss, alignCss, responsiveStyleTag,
} from './blockStyle';
import type { CaseStudyBlock } from '@/types';

function sanitizeHtml(html: string): string {
  if (typeof window === 'undefined') return '';
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['p', 'br', 'b', 'strong', 'i', 'em', 'u', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'a', 'blockquote', 'span', 'hr'],
    ALLOWED_ATTR: ['href', 'target', 'rel'],
  });
}

interface BlockRendererProps {
  block: CaseStudyBlock;
}

// Lightbox for images with d.lightbox enabled.
function LightboxImage({ src, alt, style, className }: { src: string; alt: string; style?: CSSProperties; className?: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <>
      <img
        src={src} alt={alt} loading="lazy" style={style} className={`${className ?? ''} cursor-zoom-in`}
        onClick={() => setOpen(true)} role="button" tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && setOpen(true)}
        aria-label={alt ? `Enlarge image: ${alt}` : 'Enlarge image'}
      />
      {open && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/90 p-4 cursor-zoom-out"
          onClick={() => setOpen(false)} role="dialog" aria-modal="true" aria-label="Enlarged image view"
        >
          <img src={src} alt={alt} className="max-h-full max-w-full rounded-xl object-contain" />
        </div>
      )}
    </>
  );
}

function Figure({ src, alt, s, idAttr, children }: { src: string; alt: string; s: ReturnType<typeof getStyle>; idAttr?: string; children?: ReactNode }) {
  return (
    <figure style={alignCss(s)}>
      <div id={idAttr}>
        {s.lightbox ? (
          <LightboxImage src={src} alt={alt} style={imageCss(s)} className="w-full" />
        ) : (
          <img src={src} alt={alt} loading="lazy" style={imageCss(s)} className="w-full" />
        )}
      </div>
      {s.caption ? (
        <figcaption className="mt-2 text-xs text-muted-text" style={s.textAlign ? { textAlign: s.textAlign } : undefined}>
          {s.caption}
        </figcaption>
      ) : null}
      {children}
    </figure>
  );
}

function BlockContent({ block }: BlockRendererProps) {
  const d = block.data;
  const s = getStyle(d);
  const widthTag = responsiveStyleTag(`bs-${block.id}`, s);

  const wrap = (content: ReactNode) => {
    if (!widthTag) return content;
    return (
      <>
        <style>{widthTag}</style>
        {content}
      </>
    );
  };

  switch (block.type) {
    case 'rich-text': {
      const raw = String(d.html ?? '').trim();
      const asHtml = raw.includes('<')
        ? raw
        : raw.split(/\n\s*\n/).map((para) => {
            if (para.startsWith('## ')) return `<h2>${para.slice(3).replace(/\n/g, ' ')}</h2>`;
            if (/^[-•] /m.test(para)) {
              const items = para.split('\n').map((line) => line.replace(/^[-•]\s*/, '').trim()).filter(Boolean);
              return `<ul>${items.map((it) => `<li>${it}</li>`).join('')}</ul>`;
            }
            return `<p>${para.replace(/\n/g, '<br />')}</p>`;
          }).join('');
      const styled = {
        ...textCss(s),
      };
      return wrap(
        <div
          className="prose-invert max-w-none text-muted-text leading-relaxed [&_a]:text-cyan-accent [&_h2]:text-coolwhite [&_h3]:text-coolwhite"
          style={styled}
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(asHtml) }}
        />,
      );
    }
    case 'single-image': {
      if (!d.src) return null;
      return wrap(<Figure src={String(d.src)} alt={String(d.alt ?? '')} s={s} idAttr={`bs-${block.id}`} />);
    }
    case 'multiple-images':
    case 'image-gallery':
    case 'masonry-gallery': {
      const images = ((d.images as string[]) ?? []).filter(Boolean);
      if (images.length === 0) return null;
      const gridCls = block.type === 'masonry-gallery' ? 'columns-2 md:columns-3 gap-4' : 'grid grid-cols-2 md:grid-cols-3 gap-4';
      return wrap(
        <div className={gridCls}>
          {images.map((img, i) => (
            <div key={i} className={block.type === 'masonry-gallery' ? 'mb-4 break-inside-avoid' : ''}>
              {s.lightbox ? (
                <LightboxImage src={img} alt={String(d.alt ?? '')} style={imageCss(s)} className="w-full" />
              ) : (
                <img src={img} alt={String(d.alt ?? '')} loading="lazy" style={imageCss(s)} className="w-full" />
              )}
            </div>
          ))}
        </div>,
      );
    }
    case 'image-slider': {
      const images = ((d.images as string[]) ?? []).filter(Boolean);
      if (images.length === 0) return null;
      return wrap(
        <div className="flex gap-3 overflow-x-auto pb-3 snap-x">
          {images.map((img, i) => (
            <div key={i} className="snap-center shrink-0 w-[80%] md:w-[45%]">
              {s.lightbox ? (
                <LightboxImage src={img} alt={String(d.alt ?? '')} style={{ ...imageCss(s), width: '100%' }} className="object-cover aspect-video" />
              ) : (
                <img src={img} alt={String(d.alt ?? '')} loading="lazy" style={{ ...imageCss(s), width: '100%' }} className="object-cover aspect-video" />
              )}
            </div>
          ))}
        </div>,
      );
    }
    case 'video-player':
      return d.src ? (
        <video src={String(d.src)} controls className="w-full rounded-2xl aspect-video bg-black" preload="metadata" style={imageCss(s)} />
      ) : null;
    case 'pdf-viewer':
      return d.src ? (
        <object data={String(d.src)} type="application/pdf" className="w-full rounded-2xl bg-surface" style={{ height: 600 }}>
          <p className="p-6 text-muted-text">PDF preview unavailable. <a href={String(d.src)} className="text-cyan-accent" target="_blank" rel="noopener noreferrer">Download instead.</a></p>
        </object>
      ) : null;
    case 'coin-viewer':
      return <CoinViewer images={(d.images as string[]) ?? []} />;
    case 'book-viewer':
      return <BookViewer images={(d.images as string[]) ?? []} alt={String(d.alt ?? '')} />;
    case 'hub-diagram':
      return (
        <HubDiagram
          centerLabel={String(d.centerLabel ?? 'Your project')}
          nodes={(d.nodes as string[]) ?? undefined}
          theme={d.theme === 'dark' ? 'dark' : 'light'}
        />
      );
    case 'google-map':
      return <MapEmbed query={String(d.query ?? '')} zoom={Number(d.zoom ?? 14)} height={Number(d.height ?? 420)} />;
    case 'statistics':
      return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4" style={textCss(s)}>
          {((d.items as { label: string; value: string }[]) ?? []).map((stat, i) => (
            <div key={i} className="card-surface p-5 text-center">
              <p className="font-display text-2xl font-bold text-cyan-accent">{stat.value}</p>
              <p className="mt-1 text-xs text-muted-text">{stat.label}</p>
            </div>
          ))}
        </div>
      );
    case 'html-embed':
      return (
        <iframe
          title="Embedded content"
          sandbox="allow-scripts"
          srcDoc={`<!DOCTYPE html><html><body style="margin:0;background:transparent;font-family:sans-serif;color:#f1f0ff">${String(d.html ?? '').replace(/<script/g, '&lt;script')}</body></html>`}
          className="w-full rounded-2xl border border-white/10"
          style={{ height: Number(d.height ?? 320) }}
        />
      );
    case 'spacer':
      return <div style={{ height: Number(d.height ?? 48) }} />;
    case 'divider':
      return <hr className="border-white/10" style={{ margin: `${Number(d.margin ?? 24)}px 0` }} />;
    default:
      return null;
  }
}

export default function BlockRenderer({ block }: BlockRendererProps) {
  const s = getStyle(block.data);
  return (
    <section
      className="my-8"
      data-block-type={block.type}
      style={sectionCss(s)}
    >
      <div style={contentWidthCss(s)}>
        <BlockContent block={block} />
      </div>
    </section>
  );
}
