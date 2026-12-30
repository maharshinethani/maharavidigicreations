import { lazy, Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, ChevronDown, Newspaper } from 'lucide-react';
import { Reveal, SectionHeading } from '@/components/common/Reveal';
import { useSiteSettings } from '@/lib/useSiteSettings';
import { useSeo, faqSchema } from '@/lib/seo';
import { sb } from '@/lib/dataClient';
import { trackEvent } from '@/lib/analytics';
import { Star } from 'lucide-react';
const HomeHeroSection = lazy(() => import('@/components/home/HeroSection'));
import type { Service, Project, Faq, Testimonial, BlogPost as BlogPostType } from '@/types';

export default function Home() {
  const { settings } = useSiteSettings();
  const [services, setServices] = useState<Service[]>([]);
  const [featured, setFeatured] = useState<Project[]>([]);
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [posts, setPosts] = useState<BlogPostType[]>([]);
  const [openFaq, setOpenFaq] = useState<string | null>(null);

  useSeo({
    title: 'Maharavi Digi Solutions | Digital Agency in India',
    description:
      'Creative digital solutions and intelligent AI experiences. Website development, branding, SEO and AI solutions for businesses in India and Dubai.',
    canonical: '/',
    schema: faqSchema(faqs.filter((f) => f.scope === 'home')),
  });

  useEffect(() => {
    (async () => {
      const [svc, proj, fq, tst, blg] = await Promise.all([
        sb().from('services').select('*').eq('status', 'published').order('sort_order'),
        sb().from('projects').select('*, project_categories(name, slug)').eq('status', 'published').eq('featured', true).order('sort_order').limit(6),
        sb().from('faqs').select('*').eq('status', 'published').eq('scope', 'home').order('sort_order'),
        sb().from('testimonials').select('*').eq('status', 'published').order('sort_order').limit(6),
        sb().from('blog_posts').select('*, blog_categories(name, slug)').eq('status', 'published').order('published_at', { ascending: false, nullsFirst: false }).limit(3),
      ]);
      if (svc.data) setServices(svc.data);
      if (proj.data) setFeatured(proj.data);
      if (fq.data) setFaqs(fq.data);
      if (tst.data) setTestimonials(tst.data);
      if (blg.data) setPosts(blg.data);
    })();
  }, []);

  const digital = services.filter((s) => s.category === 'digital');
  const ai = services.filter((s) => s.category === 'ai');
  return (
    <div className="overflow-x-clip">
      <Suspense fallback={<div className="public-hero-surface min-h-[680px]" aria-hidden="true" />}>
        <HomeHeroSection />
      </Suspense>

      {/* ABOUT PREVIEW */}
      <section className="py-20 bg-midnight-deep/60">
        <div className="container-pro grid gap-12 lg:grid-cols-2 items-center">
           <Reveal className="space-y-6">
            <div>
              <span className="section-eyebrow">Who We Are</span>
              <h2 className="text-3xl md:text-4xl font-semibold text-coolwhite">
                A creative team at the intersection of design, technology and AI.
              </h2>
            </div>

            <div className="overflow-hidden rounded-2xl border border-white/10">
              <img
                src="/image%20copy.png"
                alt="Creative team at the intersection of design, technology and AI"
                className="w-full h-64 md:h-80 object-cover"
                loading="lazy"
              />
            </div>
          </Reveal>
          <Reveal delay={0.1} className="space-y-5">
            {[
              { t: 'Our Vision', d: settings.about.vision },
              { t: 'Our Mission', d: settings.about.mission },
              { t: 'Our Philosophy', d: settings.about.philosophy },
              { t: 'Why Maharavi', d: settings.about.why_maharavi },
            ].filter((x) => x.d).map(({ t, d }) => (
              <div key={t} className="flex gap-4">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-cyan-accent" aria-hidden="true" />
                <p className="text-sm text-muted-text leading-relaxed">
                  <span className="font-semibold text-coolwhite">{t}. </span>{d}
                </p>
              </div>
            ))}
            <Link to="/about" className="btn-secondary mt-2">
              Know More <ArrowRight size={16} />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* SERVICES */}
      <section className="py-24">
        <div className="container-pro">
          <SectionHeading
            eyebrow="What We Do"
            title="Services that cover your entire digital journey"
            subtitle="From foundational digital solutions to intelligent AI systems."
          />
          {[
            { label: 'Digital Solutions', items: digital },
            { label: 'AI Solutions', items: ai },
          ].map((group) => (
            <div key={group.label} className="mt-14">
              <Reveal>
                <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-lavender-soft">{group.label}</h3>
              </Reveal>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {group.items.map((s, i) => (
                  <Reveal key={s.id} delay={i * 0.05}>
                    <Link
                      to={`/services/${s.slug}`}
                      className="card-surface group block h-full p-7 hover:-translate-y-1.5"
                    >
                      <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-royal to-surface text-cyan-accent transition-all duration-300 group-hover:from-cyan-accent group-hover:to-violet group-hover:text-midnight-deep group-hover:scale-110">
                        <Sparkles size={20} />
                      </span>
                      <h4 className="mt-5 text-lg font-semibold text-coolwhite font-display">{s.title}</h4>
                      <p className="mt-2 text-sm text-muted-text leading-relaxed">{s.short_description}</p>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-cyan-accent opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                        Learn More <ArrowRight size={14} />
                      </span>
                    </Link>
                  </Reveal>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED PROJECTS */}
      {featured.length > 0 && (
        <section className="py-24 bg-midnight-deep/60">
          <div className="container-pro">
            <SectionHeading eyebrow="Our Work" title="Featured Projects" />
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featured.map((p, i) => (
                <Reveal key={p.id} delay={i * 0.06}>
                  <Link to={`/portfolio/${p.slug}`} className="card-surface group block overflow-hidden">
                    <div className="relative aspect-[4/3] overflow-hidden bg-surface">
                      {p.cover_image ? (
                        <img
                          src={p.cover_image}
                          alt={p.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-muted-text">
                          <Sparkles size={36} />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-midnight-deep via-transparent opacity-80" />
                    </div>
                    <div className="p-6">
                      {p.project_categories && (
                        <span className="text-xs uppercase tracking-wider text-cyan-accent">{p.project_categories.name}</span>
                      )}
                      <h4 className="mt-1.5 font-display text-lg font-semibold text-coolwhite">{p.title}</h4>
                      <p className="mt-2 text-sm text-muted-text line-clamp-2">{p.summary}</p>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-cyan-accent">
                        View Case Study <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
            <div className="mt-10 text-center">
              <Link to="/portfolio" className="btn-secondary">
                View Full Portfolio <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* BLOB STATEMENT */}
      <section className="relative py-28 md:py-36 overflow-hidden" aria-label="Our promise">
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <motion.div
            className="absolute -left-24 top-4 h-72 w-72 md:h-96 md:w-96 rounded-full opacity-40 blur-3xl"
            style={{ background: 'radial-gradient(circle at 40% 40%, rgba(56,189,248,0.5), transparent 70%)' }}
            animate={{ x: [0, 40, 0], y: [0, -30, 0], scale: [1, 1.15, 1] }}
            transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute -right-24 bottom-0 h-72 w-72 md:h-96 md:w-96 rounded-full opacity-40 blur-3xl"
            style={{ background: 'radial-gradient(circle at 60% 60%, rgba(111,104,216,0.55), transparent 70%)' }}
            animate={{ x: [0, -40, 0], y: [0, 30, 0], scale: [1.1, 1, 1.1] }}
            transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>
        <div className="container-pro relative text-center">
          <Reveal>
            <span className="inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-cyan-accent to-violet text-midnight-deep shadow-lg shadow-cyan-accent/25">
              <Sparkles size={28} />
            </span>
            <h2 className="mx-auto mt-8 max-w-3xl font-display text-3xl md:text-5xl font-semibold leading-tight text-coolwhite">
              Design that speaks.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-accent to-lavender-soft">
                Technology that delivers.
              </span>
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-muted-text leading-relaxed">
              Every brand has a story. We craft the digital experience that tells it beautifully — and works flawlessly.
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-4">
              <Link to="/services" onClick={() => trackEvent('cta_click', { location: 'home_blob', label: 'explore_services' })} className="btn-primary">
                Explore Services <ArrowRight size={17} />
              </Link>
              <Link to="/contact" onClick={() => trackEvent('cta_click', { location: 'home_blob', label: 'start_project' })} className="btn-secondary">
                Get In Touch
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* TESTIMONIALS */}
      {testimonials.length > 0 && (
        <section className="py-24 bg-midnight-deep/60">
          <div className="container-pro">
            <SectionHeading
              eyebrow="Testimonials"
              title="What our clients say"
              subtitle="Real feedback from businesses we have partnered with."
            />
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((t, i) => (
                <Reveal key={t.id} delay={i * 0.06}>
                  <figure className="card-surface flex h-full flex-col p-7">
                    <div className="flex gap-1" aria-label={`Rated ${t.rating} out of 5`}>
                      {Array.from({ length: t.rating }).map((_, si) => (
                        <Star key={si} size={15} className="fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <blockquote className="mt-4 flex-1 text-sm text-muted-text leading-relaxed">
                      “{t.quote}”
                    </blockquote>
                    <figcaption className="mt-6 flex items-center gap-3">
                      {t.avatar_image ? (
                        <img src={t.avatar_image} alt={t.name} loading="lazy" className="h-10 w-10 rounded-full object-cover" />
                      ) : (
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-royal to-surface font-display text-sm font-semibold text-cyan-accent">
                          {t.name.charAt(0).toUpperCase()}
                        </span>
                      )}
                      <span>
                        <span className="block text-sm font-semibold text-coolwhite">{t.name}</span>
                        {(t.role || t.company) && (
                          <span className="block text-xs text-muted-text">{[t.role, t.company].filter(Boolean).join(', ')}</span>
                        )}
                      </span>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* BLOG */}
      {posts.length > 0 && (
        <section className="py-24">
          <div className="container-pro">
            <SectionHeading
              eyebrow="Insights"
              title="From our blog"
              subtitle="Ideas, guides and updates from the Maharavi team."
            />
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((p, i) => (
                <Reveal key={p.id} delay={i * 0.06}>
                  <Link to={`/blog/${p.slug}`} className="card-surface group flex h-full flex-col overflow-hidden">
                    <div className="relative aspect-[16/10] overflow-hidden bg-surface">
                      {p.cover_image ? (
                        <img
                          src={p.cover_image}
                          alt={p.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-muted-text">
                          <Newspaper size={32} />
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      {p.blog_categories && (
                        <span className="text-xs uppercase tracking-wider text-cyan-accent">{p.blog_categories.name}</span>
                      )}
                      <h3 className="mt-1.5 font-display text-lg font-semibold text-coolwhite line-clamp-2">{p.title}</h3>
                      {p.excerpt && <p className="mt-2 flex-1 text-sm text-muted-text leading-relaxed line-clamp-3">{p.excerpt}</p>}
                      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-cyan-accent">
                        Read Article <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
            <div className="mt-10 text-center">
              <Link to="/blog" className="btn-secondary">
                View All Posts <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* FAQS */}
      {faqs.length > 0 && (
        <section className="py-24">
          <div className="container-pro max-w-3xl">
            <SectionHeading eyebrow="Questions" title="Frequently Asked Questions" />
            <div className="mt-12 space-y-3">
              {faqs.map((f, i) => (
                <Reveal key={f.id} delay={i * 0.04}>
                  <div className="card-surface overflow-hidden">
                    <button
                      onClick={() => setOpenFaq(openFaq === f.id ? null : f.id)}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                      aria-expanded={openFaq === f.id}
                    >
                      <span className="font-medium text-coolwhite">{f.question}</span>
                      <ChevronDown
                        size={18}
                        className={`shrink-0 text-cyan-accent transition-transform duration-300 ${openFaq === f.id ? 'rotate-180' : ''}`}
                      />
                    </button>
                    <motion.div
                      initial={false}
                      animate={{ height: openFaq === f.id ? 'auto' : 0, opacity: openFaq === f.id ? 1 : 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <p className="px-6 pb-5 text-sm text-muted-text leading-relaxed">{f.answer}</p>
                    </motion.div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FINAL CTA */}
      <section className="py-24">
        <div className="container-pro">
          <Reveal>
            <div className="public-cta-surface relative overflow-hidden rounded-3xl border border-white/10 p-10 text-center md:p-16"
            >
              <div className="absolute inset-0 pointer-events-none"
                style={{ background: 'radial-gradient(circle at 50% 0%, rgba(56,189,248,0.15), transparent 60%)' }}
              />
              <h2 className="relative font-display text-3xl md:text-5xl font-semibold text-coolwhite">
                Have an Idea? Let&apos;s Build Something Extraordinary.
              </h2>
              <p className="relative mt-4 text-muted-text max-w-xl mx-auto">
                Tell us about your project and get a detailed plan and quote.
              </p>
              <div className="relative mt-8">
                <Link to="/contact" onClick={() => trackEvent('cta_click', { location: 'home_final_cta', label: 'start_project' })} className="btn-primary">
                  Start Your Project <ArrowRight size={17} />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
