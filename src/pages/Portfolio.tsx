import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Reveal } from '@/components/common/Reveal';
import { ImageCardGridSkeleton } from '@/components/common/Skeleton';
import { useSeo } from '@/lib/seo';
import { sb } from '@/lib/dataClient';
import { trackEvent } from '@/lib/analytics';
import type { Project, ProjectCategory } from '@/types';

const PAGE_SIZE = 6;

export default function Portfolio() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [categories, setCategories] = useState<ProjectCategory[]>([]);
  const [active, setActive] = useState<string>('all');
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [loading, setLoading] = useState(true);

  useSeo({
    title: 'Portfolio | Web, Branding & AI Projects - Maharavi Digi Solutions',
    description: 'Explore our portfolio of website development, branding, graphic design and AI projects delivered for businesses in India and Dubai.',
    canonical: '/portfolio',
  });

  useEffect(() => {
    (async () => {
      const [proj, cats] = await Promise.all([
        sb().from('projects').select('*, project_categories(name, slug)').eq('status', 'published').order('sort_order'),
        sb().from('project_categories').select('*').order('sort_order'),
      ]);
      if (proj.data) setProjects(proj.data);
      if (cats.data) setCategories(cats.data);
      setLoading(false);
    })();
  }, []);

  const filtered = active === 'all' ? projects : projects.filter((p) => p.project_categories?.slug === active);

  return (
    <div className="overflow-x-clip pt-16">
      <section className="public-hero-surface relative overflow-hidden border-b border-white/[0.08] py-12 md:py-16">
        <div className="container-pro relative z-10 text-center">
          <Reveal>
            <span className="section-eyebrow">Our Work</span>

            <h1 className="mx-auto max-w-3xl text-2xl font-semibold text-coolwhite md:text-5xl">
              Work that speaks for itself.
            </h1>
          </Reveal>
        </div>
      </section>

      <section className="py-16">
        <div className="container-pro">
          <div className="flex flex-wrap justify-center gap-2.5" role="tablist" aria-label="Filter projects by category">
            <button
              onClick={() => { setActive('all'); setVisible(PAGE_SIZE); }}
              className={`rounded-full px-5 py-2 text-sm font-medium transition-colors ${active === 'all' ? 'bg-cyan-accent text-midnight-deep' : 'border border-white/10 bg-white/5 text-muted-text hover:text-coolwhite'}`}
              role="tab" aria-selected={active === 'all'}
            >
              All
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => { setActive(c.slug); setVisible(PAGE_SIZE); }}
                className={`rounded-full px-5 py-2 text-sm font-medium transition-colors ${active === c.slug ? 'bg-cyan-accent text-midnight-deep' : 'border border-white/10 bg-white/5 text-muted-text hover:text-coolwhite'}`}
                role="tab" aria-selected={active === c.slug}
              >
                {c.name}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="mt-12"><ImageCardGridSkeleton /></div>
          ) : filtered.length === 0 ? (
            <p className="mt-16 text-center text-muted-text">No projects in this category yet — check back soon.</p>
          ) : (
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.slice(0, visible).map((p, i) => (
                <Reveal key={p.id} delay={(i % PAGE_SIZE) * 0.05}>
                  <Link to={`/portfolio/${p.slug}`} onClick={() => trackEvent('portfolio_project_click', { project_slug: p.slug })} className="card-surface group block overflow-hidden">
                    <div className="relative aspect-[4/3] overflow-hidden bg-surface">
                      {p.cover_image ? (
                        <img src={p.cover_image} alt={`${p.title} project cover`} loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-gradient-to-br from-royal/50 to-surface text-muted-text">
                          {p.title.charAt(0)}
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-midnight-deep/90 via-transparent opacity-80" />
                      {p.project_categories && (
                        <span className="absolute bottom-3 left-4 rounded-full bg-midnight-deep/80 px-3 py-1 text-[11px] text-cyan-accent">
                          {p.project_categories.name}
                        </span>
                      )}
                    </div>
                    <div className="p-6">
                      <h3 className="font-display text-lg font-semibold text-coolwhite">{p.title}</h3>
                      <p className="mt-2 text-sm text-muted-text line-clamp-2">{p.summary}</p>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-cyan-accent">
                        View Case Study <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}

          {visible < filtered.length && (
            <div className="mt-10 text-center">
              <button onClick={() => setVisible((v) => v + PAGE_SIZE)} className="btn-secondary">
                Load More
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="py-20">
        <div className="container-pro">
          <Reveal>
            <div className="public-cta-surface rounded-3xl border border-white/10 p-10 text-center">
              <h2 className="font-display text-3xl font-semibold text-coolwhite">Want results like these?</h2>
              <Link to="/contact" className="btn-primary mt-7">
                Start Your Project <ArrowRight size={17} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
