import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, AlertCircle, Wrench, ChevronDown } from 'lucide-react';
import { Reveal, SectionHeading } from '@/components/common/Reveal';
import { Skeleton } from '@/components/common/Skeleton';
import { useSeo, serviceSchema, breadcrumbSchema, faqSchema } from '@/lib/seo';
import { sb } from '@/lib/dataClient';
import { trackEvent } from '@/lib/analytics';
import NotFound from './NotFound';
import type { Service, Project, Faq } from '@/types';

export default function ServiceDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [service, setService] = useState<Service | null>(null);
  const [related, setRelated] = useState<Project[]>([]);
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [allServices, setAllServices] = useState<Service[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(false);
    (async () => {
      const [svc, proj, fq, all] = await Promise.all([
        sb().from('services').select('*').eq('slug', slug).eq('status', 'published').maybeSingle(),
        slug ? sb().from('projects').select('*, project_categories(name, slug)').eq('status', 'published').limit(3) : Promise.resolve({ data: [] as Project[] }),
        sb().from('faqs').select('*').eq('status', 'published').in('scope', [slug ?? '', 'home']).order('sort_order').limit(6),
        sb().from('services').select('id, slug, title, category').eq('status', 'published').order('sort_order'),
      ]);
      setService((svc.data as Service) ?? null);
      if (svc.data) trackEvent('service_page_view', { service_slug: slug });
      setRelated((proj.data as Project[]) ?? []);
      setFaqs((fq.data as Faq[]) ?? []);
      setAllServices((all.data as Service[]) ?? []);
      setLoaded(true);
    })();
  }, [slug]);

  useSeo({
    title: service?.seo_title || service?.title || 'Digital Services | Maharavi Digi Solutions',
    description: service?.seo_description || service?.short_description || 'Explore website development, branding, SEO and AI services from Maharavi Digi Solutions.',
    canonical: `/services/${slug}`,
    ogImage: service?.cover_image || undefined,
    schema: service ? [
      serviceSchema(service.title, service.short_description ?? ''),
      breadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Services', path: '/services' },
        { name: service.title, path: `/services/${service.slug}` },
      ]),
      ...(faqs.length ? [faqSchema(faqs)] : []),
    ] : undefined,
  });

  if (!loaded) {
    return (
      <div className="pt-24">
        <div className="container-pro max-w-4xl" role="status" aria-label="Loading service">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="mt-7 h-12 w-2/3" />
          <Skeleton className="mt-5 h-5 w-full max-w-2xl" />
          <Skeleton className="mt-2 h-5 w-5/6 max-w-2xl" />
          <Skeleton className="mt-8 h-12 w-48" />
        </div>
      </div>
    );
  }
  if (!service) return <NotFound />;

  const others = allServices.filter((s) => s.id !== service.id).slice(0, 4);

  return (
    <div className="overflow-x-clip pt-16">
      <section className="public-hero-surface relative overflow-hidden border-b border-white/[0.08] py-12 md:py-16">
        <div className="container-pro">
          <Reveal>
            <nav aria-label="Breadcrumb" className="text-xs text-muted-text">
              <Link to="/" className="hover:text-cyan-accent">Home</Link> / <Link to="/services" className="hover:text-cyan-accent">Services</Link> / <span className="text-coolwhite">{service.title}</span>
            </nav>
            <h1 className="mt-6 max-w-3xl text-4xl md:text-5xl font-semibold text-coolwhite">{service.title}</h1>
            <p className="mt-5 max-w-2xl text-lg text-muted-text leading-relaxed">{service.short_description}</p>
            <Link to="/contact" onClick={() => trackEvent('cta_click', { location: 'service_detail', label: 'enquire_service', service_slug: service.slug })} className="btn-primary mt-8">
              Enquire About This Service <ArrowRight size={17} />
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="py-14">
        <div className="container-pro grid gap-10 lg:grid-cols-5">
          <Reveal className="lg:col-span-3">
            <h2 className="text-2xl font-semibold text-coolwhite">Service Overview</h2>
            <p className="mt-4 text-muted-text leading-relaxed">{service.description}</p>

            <h2 className="mt-12 text-2xl font-semibold text-coolwhite">Problems We Solve</h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {(service.problems_solved as string[]).map((p) => (
                <li key={p} className="flex items-start gap-2.5 text-sm text-muted-text">
                  <AlertCircle size={17} className="mt-0.5 shrink-0 text-lavender-soft" /> {p}
                </li>
              ))}
            </ul>

            <h2 className="mt-12 text-2xl font-semibold text-coolwhite">What You Get</h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {(service.features as string[]).map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-muted-text">
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-cyan-accent" /> {f}
                </li>
              ))}
            </ul>

            <h2 className="mt-12 text-2xl font-semibold text-coolwhite">Benefits</h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {(service.benefits as string[]).map((b) => (
                <li key={b} className="flex items-start gap-2.5 text-sm text-muted-text">
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-cyan-accent" /> {b}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-2 space-y-6">
            <div className="card-surface p-6">
              <h3 className="flex items-center gap-2 font-semibold text-coolwhite">
                <Wrench size={17} className="text-cyan-accent" /> Tools & Technologies
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {(service.tools as string[]).map((t) => (
                  <span key={t} className="rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs text-muted-text">{t}</span>
                ))}
              </div>
            </div>
            <div className="card-surface p-6">
              <h3 className="font-semibold text-coolwhite">Working Process</h3>
              <ol className="mt-4 space-y-4">
                {(service.process as { step: string; detail: string }[]).map((p, i) => (
                  <li key={p.step} className="flex gap-3.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-royal text-xs font-bold text-cyan-accent">{i + 1}</span>
                    <div>
                      <p className="text-sm font-medium text-coolwhite">{p.step}</p>
                      <p className="mt-0.5 text-xs text-muted-text">{p.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>
        </div>
      </section>

      {related.length > 0 && (
        <section className="py-14 bg-midnight-deep/60">
          <div className="container-pro">
            <SectionHeading title="Relevant Projects" />
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {related.map((p) => (
                <Reveal key={p.id}>
                  <Link to={`/portfolio/${p.slug}`} className="card-surface block overflow-hidden">
                    <div className="aspect-[16/10] bg-surface">
                      {p.cover_image && <img src={p.cover_image} alt={p.title} loading="lazy" className="h-full w-full object-cover" />}
                    </div>
                    <div className="p-5">
                      <h3 className="font-semibold text-coolwhite">{p.title}</h3>
                      <p className="mt-1 text-sm text-muted-text line-clamp-2">{p.summary}</p>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {faqs.length > 0 && (
        <section className="py-16">
          <div className="container-pro max-w-3xl">
            <SectionHeading title="FAQs" />
            <div className="mt-10 space-y-3">
              {faqs.map((f) => (
                <details key={f.id} className="card-surface group px-6 py-5">
                  <summary className="flex cursor-pointer items-center justify-between gap-4 font-medium text-coolwhite list-none [&::-webkit-details-marker]:hidden">
                    {f.question}
                    <ChevronDown size={18} className="shrink-0 text-cyan-accent transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="mt-3 text-sm text-muted-text leading-relaxed">{f.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {others.length > 0 && (
        <section className="py-14">
          <div className="container-pro">
            <SectionHeading title="Related Services" />
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {others.map((s) => (
                <Reveal key={s.id}>
                  <Link to={`/services/${s.slug}`} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-5 py-4 text-sm font-medium text-coolwhite transition-colors hover:border-cyan-accent/50 hover:text-cyan-accent">
                    {s.title} <ArrowRight size={15} />
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="py-20">
        <div className="container-pro">
          <Reveal>
            <div className="public-cta-surface rounded-3xl border border-white/10 p-10 text-center">
              <h2 className="font-display text-3xl font-semibold text-coolwhite">Interested in {service.title}?</h2>
              <Link to="/contact" className="btn-primary mt-7">
                Start a Project <ArrowRight size={17} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
