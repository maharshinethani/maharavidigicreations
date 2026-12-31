import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import BlockRenderer from '@/components/case-study/BlockRenderer';
import { Reveal } from '@/components/common/Reveal';
import { Skeleton } from '@/components/common/Skeleton';
import { useSeo, breadcrumbSchema } from '@/lib/seo';
import { sb } from '@/lib/dataClient';
import { trackEvent } from '@/lib/analytics';
import NotFound from './NotFound';
import type { Project, CaseStudy } from '@/types';

export default function CaseStudy() {
  const { slug } = useParams<{ slug: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [study, setStudy] = useState<CaseStudy | null>(null);
  const [loaded, setLoaded] = useState(false);

  useSeo({
    title: project?.seo_title || project?.title || 'Portfolio Case Studies | Maharavi Digi Solutions',
    description: project?.seo_description || project?.summary || 'Explore selected digital projects and case studies from Maharavi Digi Solutions.',
    robots: study?.status === 'published' ? 'index,follow' : 'noindex,nofollow',
    canonical: `/portfolio/${slug}`,
    ogImage: project?.cover_image || undefined,
    schema: project ? breadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Portfolio', path: '/portfolio' },
      { name: project.title, path: `/portfolio/${project.slug}` },
    ]) : undefined,
  });

  useEffect(() => {
    (async () => {
      const pr = await sb().from('projects').select('*, project_categories(name, slug)').eq('slug', slug).eq('status', 'published').maybeSingle();
      if (!pr.data) { setLoaded(true); return; }
      setProject(pr.data as Project);
      trackEvent('portfolio_project_view', { project_slug: slug });
      const cs = await sb().from('case_studies').select('*').eq('project_id', (pr.data as Project).id).eq('status', 'published').maybeSingle();
      setStudy(cs.data as CaseStudy | null);
      setLoaded(true);
    })();
  }, [slug]);

  if (!loaded) {
    return (
      <div className="pt-24">
        <div className="container-pro max-w-5xl" role="status" aria-label="Loading case study">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="mt-7 h-12 w-2/3" />
          <Skeleton className="mt-5 h-5 w-full max-w-2xl" />
          <Skeleton className="mt-8 aspect-video w-full" />
        </div>
      </div>
    );
  }
  if (!project) return <NotFound />;

  return (
    <div className="overflow-x-clip pt-16">
      <section className="public-hero-surface relative py-10 md:py-12">
        <div className="container-pro">
          <Reveal>
            <nav aria-label="Breadcrumb" className="text-xs text-muted-text">
              <Link to="/" className="hover:text-cyan-accent">Home</Link> / <Link to="/portfolio" className="hover:text-cyan-accent">Portfolio</Link> / <span className="text-coolwhite">{project.title}</span>
            </nav>
            {project.project_categories && (
              <span className="section-eyebrow mt-4">{project.project_categories.name}</span>
            )}
            <h1 className="max-w-3xl text-2xl md:text-3xl font-semibold text-coolwhite">{project.title}</h1>
            {project.summary && <p className="mt-3 max-w-2xl text-sm md:text-base text-muted-text leading-relaxed">{project.summary}</p>}
            {project.tags?.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {project.tags.map((t) => (
                  <span key={t} className="rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs text-lavender-soft">{t}</span>
                ))}
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {project.cover_image && (
        <div className="container-pro">
          <Reveal>
            <img src={project.cover_image} alt={`${project.title} cover`} width={1280} height={720} className="w-full rounded-3xl aspect-video object-cover" />
          </Reveal>
        </div>
      )}

      <div className="container-pro max-w-4xl py-12">
        {study?.blocks?.length ? (
          study.blocks.map((b) => <BlockRenderer key={b.id} block={b} />)
        ) : (
          <p className="text-center text-muted-text py-16">Detailed case study coming soon.</p>
        )}
      </div>

      <section className="py-20">
        <div className="container-pro">
          <Reveal>
            <div className="public-cta-surface rounded-3xl border border-white/10 p-10 text-center">
              <h2 className="font-display text-3xl font-semibold text-coolwhite">Like what you see?</h2>
              <p className="mt-3 text-muted-text">We can build something similar for your business.</p>
              <Link to="/contact" onClick={() => trackEvent('cta_click', { location: 'case_study', label: 'start_project', project_slug: project.slug })} className="btn-primary mt-7">
                Start a Project <ArrowRight size={17} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
