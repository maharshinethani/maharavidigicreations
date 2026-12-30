import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays } from 'lucide-react';
import { Reveal } from '@/components/common/Reveal';
import { ImageCardGridSkeleton } from '@/components/common/Skeleton';
import { useSeo } from '@/lib/seo';
import { sb } from '@/lib/dataClient';
import type { BlogPost } from '@/types';

export default function Blog() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useSeo({
    title: 'Insights & Blog | Maharavi Digi Solutions',
    description: 'Articles on website development, branding, SEO and AI solutions for growing businesses.',
    canonical: '/blog',
  });

  useEffect(() => {
    sb().from('blog_posts').select('*, blog_categories(name, slug)').eq('status', 'published').order('published_at', { ascending: false })
      .then(({ data }) => {
        if (data) setPosts(data as BlogPost[]);
        setLoading(false);
      }, () => setLoading(false));
  }, []);

  return (
    <div className="overflow-x-clip pt-16">
      <section className="public-hero-surface relative py-20 md:py-28">
        <div className="container-pro text-center">
          <Reveal>
            <span className="section-eyebrow">Insights</span>
            <h1 className="mx-auto max-w-3xl text-4xl md:text-5xl font-semibold text-coolwhite">Ideas, guides and perspectives.</h1>
          </Reveal>
        </div>
      </section>

      <section className="pb-24">
        <div className="container-pro">
          {loading ? (
            <ImageCardGridSkeleton count={3} />
          ) : posts.length === 0 ? (
            <p className="text-center text-muted-text">Articles are on the way — check back soon.</p>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((p, i) => (
                <Reveal key={p.id} delay={i * 0.05}>
                  <Link to={`/blog/${p.slug}`} className="card-surface group block h-full overflow-hidden">
                    <div className="aspect-[16/9] bg-surface">
                      {p.cover_image && <img src={p.cover_image} alt={p.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />}
                    </div>
                    <div className="p-6">
                      <div className="flex items-center gap-3 text-xs text-muted-text">
                        {p.blog_categories && <span className="text-cyan-accent">{p.blog_categories.name}</span>}
                        {p.published_at && (
                          <span className="flex items-center gap-1"><CalendarDays size={12} />{new Date(p.published_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                        )}
                      </div>
                      <h2 className="mt-3 font-display text-lg font-semibold text-coolwhite group-hover:text-cyan-accent transition-colors">{p.title}</h2>
                      <p className="mt-2 text-sm text-muted-text line-clamp-2">{p.excerpt}</p>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-cyan-accent">
                        Read Article <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-20">
        <div className="container-pro">
          <div className="public-cta-surface rounded-3xl border border-white/10 p-10 text-center md:p-14">
            <h2 className="font-display text-3xl font-semibold text-coolwhite md:text-4xl">Have a project in mind?</h2>
            <p className="mx-auto mt-3 max-w-xl text-muted-text">Turn your next idea into a clear, useful digital experience.</p>
            <Link to="/contact" className="btn-primary mt-7">Start a Conversation <ArrowRight size={17} /></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
