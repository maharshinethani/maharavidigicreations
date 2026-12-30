import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, ChevronDown } from 'lucide-react';
import { Reveal, SectionHeading } from '@/components/common/Reveal';
import { CardGridSkeleton } from '@/components/common/Skeleton';
import { useSeo, faqSchema } from '@/lib/seo';
import { sb } from '@/lib/dataClient';
import type { Service, Project, Faq } from '@/types';

export default function Services() {
  const [services, setServices] = useState<Service[]>([]);
  const [featured, setFeatured] = useState<Project[]>([]);
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [loading, setLoading] = useState(true);

  useSeo({
    title: 'Digital & AI Services | Maharavi Digi Solutions',
    description: 'Website development, logo designing, brand identity, print design, SEO and AI video, calling and working agents — all services by Maharavi Digi Solutions.',
    canonical: '/services',
    schema: faqSchema(faqs.filter((f) => f.scope === 'services' || f.scope === 'home')),
  });

  useEffect(() => {
    (async () => {
      const [svc, proj, fq] = await Promise.all([
        sb().from('services').select('*').eq('status', 'published').order('sort_order'),
        sb().from('projects').select('*, project_categories(name, slug)').eq('status', 'published').eq('featured', true).limit(3),
        sb().from('faqs').select('*').eq('status', 'published').in('scope', ['home', 'services']).order('sort_order'),
      ]);
      if (svc.data) setServices(svc.data);
      if (proj.data) setFeatured(proj.data);
      if (fq.data) setFaqs(fq.data);
      setLoading(false);
    })();
  }, []);

  const digital = services.filter((s) => s.category === 'digital');
  const ai = services.filter((s) => s.category === 'ai');

  const process = [
    { t: 'Discovery', d: 'Goals, audience and scope defined together.' },
    { t: 'Proposal', d: 'Detailed plan, timeline and transparent quote.' },
    { t: 'Build', d: 'Design and development with regular check-ins.' },
    { t: 'Launch & Support', d: 'Deployment, handover and ongoing support.' },
  ];

  return (
    <div className="overflow-x-clip pt-16">
      <section className="public-hero-surface relative overflow-hidden border-b border-white/[0.08] py-12 md:py-16">
        <div className="container-pro text-center">
         <Reveal>
            <span className="section-eyebrow">Our Services</span>

            <h1 className="mx-auto max-w-3xl text-2xl font-semibold text-coolwhite md:text-5xl">
              Everything your business needs to win online.
            </h1>
          </Reveal>
        </div>
      </section>

      {loading ? (
        <div className="container-pro py-14"><CardGridSkeleton count={6} /></div>
      ) : [
        { label: 'Digital Solutions', intro: 'Websites, brands and search visibility — the foundation of your online presence.', items: digital },
        { label: 'AI Solutions', intro: 'Intelligent video, voice and workflow agents that automate and scale your business.', items: ai },
      ].map((group) => (
        <section key={group.label} className="py-14" aria-label={group.label}>
          <div className="container-pro">
            <SectionHeading title={group.label} subtitle={group.intro} />
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {group.items.map((s, i) => (
                <Reveal key={s.id} delay={i * 0.05}>
                  <Link to={`/services/${s.slug}`} className="card-surface group block h-full p-7 hover:-translate-y-1.5">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-royal to-surface text-cyan-accent transition-all duration-300 group-hover:from-cyan-accent group-hover:to-violet group-hover:text-midnight-deep">
                      {s.category === 'ai' ? <Sparkles size={20} /> : <ArrowRight size={20} className="rotate-45" />}
                    </span>
                    <h3 className="mt-5 font-display text-lg font-semibold text-coolwhite">{s.title}</h3>
                    <p className="mt-2 text-sm text-muted-text leading-relaxed">{s.short_description}</p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-cyan-accent">
                      Learn More <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ))}

      <section className="py-16 bg-midnight-deep/60">
        <div className="container-pro">
          <SectionHeading eyebrow="How We Work" title="Our Working Process" />
          <div className="mt-12 grid gap-5 md:grid-cols-4">
            {process.map((p, i) => (
              <Reveal key={p.t} delay={i * 0.07}>
                <div className="card-surface h-full p-6">
                  <span className="font-display text-3xl font-bold text-cyan-accent/40">0{i + 1}</span>
                  <h3 className="mt-3 font-semibold text-coolwhite">{p.t}</h3>
                  <p className="mt-2 text-sm text-muted-text">{p.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="py-16">
          <div className="container-pro">
            <SectionHeading eyebrow="Proof" title="Featured Projects" />
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {featured.map((p) => (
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
            <SectionHeading title="Common Questions" />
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

      <section className="py-20">
        <div className="container-pro">
          <Reveal>
            <div className="public-cta-surface rounded-3xl border border-white/10 p-10 text-center md:p-14">
              <h2 className="font-display text-3xl md:text-4xl font-semibold text-coolwhite">Ready to start your project?</h2>
              <Link to="/contact" className="btn-primary mt-8">
                Get a Free Quote <ArrowRight size={17} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
