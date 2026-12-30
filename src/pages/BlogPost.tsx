import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { CalendarDays } from 'lucide-react';
import { Reveal } from '@/components/common/Reveal';
import { Skeleton } from '@/components/common/Skeleton';
import { useSeo, breadcrumbSchema } from '@/lib/seo';
import { sb } from '@/lib/dataClient';
import NotFound from './NotFound';
import type { BlogPost } from '@/types';

export default function BlogPost() {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loaded, setLoaded] = useState(false);

  useSeo({
    title: post?.seo_title || post?.title || 'Insights & Blog | Maharavi Digi Solutions',
    description: post?.seo_description || post?.excerpt || 'Practical insights on website development, branding, SEO and AI solutions from Maharavi Digi Solutions.',
    robots: post?.status === 'published' ? 'index,follow' : 'noindex,nofollow',
    canonical: `/blog/${slug}`,
    ogImage: post?.cover_image || undefined,
    ogType: 'article',
    schema: post ? [{
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.seo_description || post.excerpt || '',
      mainEntityOfPage: `https://maharavidigicreations.netlify.app/blog/${post.slug}`,
      datePublished: post.published_at,
      ...(post.cover_image ? { image: post.cover_image } : {}),
      author: { '@id': 'https://maharavidigicreations.netlify.app/#organization' },
      publisher: { '@id': 'https://maharavidigicreations.netlify.app/#organization' },
      inLanguage: 'en',
    }, breadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Blog', path: '/blog' },
      { name: post.title, path: `/blog/${post.slug}` },
    ])] : undefined,
  });

  useEffect(() => {
    setLoaded(false);
    sb().from('blog_posts').select('*, blog_categories(name, slug)').eq('slug', slug).eq('status', 'published').maybeSingle()
      .then(({ data }) => {
        setPost((data as BlogPost) ?? null);
        setLoaded(true);
      });
  }, [slug]);

  if (!loaded) {
    return (
      <div className="pt-24">
        <div className="container-pro max-w-3xl" role="status" aria-label="Loading article">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="mt-7 h-12 w-full" />
          <Skeleton className="mt-3 h-12 w-4/5" />
          <Skeleton className="mt-8 aspect-video w-full" />
          <Skeleton className="mt-8 h-4 w-full" />
          <Skeleton className="mt-3 h-4 w-11/12" />
        </div>
      </div>
    );
  }
  if (!post) return <NotFound />;

  return (
    <div className="overflow-x-clip pt-16">
      <article className="container-pro max-w-3xl py-16">
        <Reveal>
          <nav aria-label="Breadcrumb" className="text-xs text-muted-text">
            <Link to="/" className="hover:text-cyan-accent">Home</Link> / <Link to="/blog" className="hover:text-cyan-accent">Blog</Link> / <span className="text-coolwhite">{post.title}</span>
          </nav>
          {post.blog_categories && <span className="section-eyebrow mt-6">{post.blog_categories.name}</span>}
          <h1 className="text-3xl md:text-5xl font-semibold text-coolwhite">{post.title}</h1>
          {post.published_at && (
            <p className="mt-4 flex items-center gap-2 text-xs text-muted-text">
              <CalendarDays size={14} />
              {new Date(post.published_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          )}
        </Reveal>
        {post.cover_image && (
          <Reveal delay={0.1}>
            <img src={post.cover_image} alt={post.title} width={1280} height={720} className="mt-8 w-full rounded-2xl aspect-video object-cover" />
          </Reveal>
        )}
        <Reveal delay={0.15}>
          <div className="mt-10 space-y-5 text-muted-text leading-relaxed [&_h2]:text-coolwhite [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:font-semibold [&_a]:text-cyan-accent">
            {(post.content ?? '').split('\n\n').map((para, i) => <p key={i}>{para}</p>)}
          </div>
        </Reveal>
        {post.tags?.length > 0 && (
          <div className="mt-10 flex flex-wrap gap-2">
            {post.tags.map((t) => <span key={t} className="rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs text-lavender-soft">{t}</span>)}
          </div>
        )}
      </article>

      <section className="py-16">
        <div className="container-pro">
          <div className="public-cta-surface rounded-3xl border border-white/10 p-10 text-center md:p-14">
            <h2 className="font-display text-3xl font-semibold text-coolwhite">Ready to turn an idea into something useful?</h2>
            <Link to="/contact" className="btn-primary mt-7">Start a Conversation</Link>
            <div className="mt-6"><Link to="/blog" className="btn-secondary">Back to all articles</Link></div>
          </div>
        </div>
      </section>
    </div>
  );
}
