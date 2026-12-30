import { useEffect, useState, type FormEvent, type CSSProperties } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mail,
  MessageCircle,
  MapPin,
  Send,
  ChevronDown,
  ShieldCheck,
  Copy,
  Check,
  Zap,
  HeartHandshake,
  Instagram,
  Linkedin,
  Twitter,
  Youtube,
  Facebook,
  User,
  ArrowRight,
} from 'lucide-react';
import { Reveal, SectionHeading } from '@/components/common/Reveal';
import { useSiteSettings } from '@/lib/useSiteSettings';
import { useSeo } from '@/lib/seo';
import { sb } from '@/lib/dataClient';
import { trackEvent } from '@/lib/analytics';
import { openCookiePreferences } from '@/lib/consent';
import type { Service, Faq } from '@/types';

const BUDGETS = ['Under ₹10,000', '₹10,000 – ₹50,000', '₹50,000 – ₹1,00,000', '₹1,00,000+', 'USD / International'];
const TIMELINES = ['ASAP', 'Within 1 month', '1–3 months', 'Flexible'];

const FOOTER_SOCIAL_LINKS = [
  { icon: Instagram, key: 'instagram', label: 'Instagram' },
  { icon: Linkedin, key: 'linkedin', label: 'LinkedIn' },
  { icon: Twitter, key: 'twitter', label: 'Twitter' },
  { icon: Youtube, key: 'youtube', label: 'YouTube' },
  { icon: Facebook, key: 'facebook', label: 'Facebook' },
] as const;

const TAP_CLASS = 'touch-manipulation select-none active:scale-[0.98]';

const PAGE_SURFACE: CSSProperties = {
  backgroundColor: '#020617',
  backgroundImage: [
    'radial-gradient(ellipse 70% 42% at 12% 6%, rgba(30, 80, 160, 0.24), transparent 62%)',
    'radial-gradient(ellipse 65% 45% at 88% 28%, rgba(91, 52, 168, 0.20), transparent 64%)',
    'radial-gradient(ellipse 75% 45% at 50% 88%, rgba(12, 74, 110, 0.16), transparent 68%)',
  ].join(', '),
};

const HERO_SURFACE: CSSProperties = {
  backgroundImage: [
    'radial-gradient(ellipse at 5% 10%, rgba(30, 80, 160, 0.35), transparent 45%)',
    'radial-gradient(ellipse at 95% 45%, rgba(100, 45, 150, 0.32), transparent 45%)',
    'radial-gradient(ellipse at 50% 100%, rgba(0, 90, 130, 0.22), transparent 52%)',
  ].join(', '),
};

const FORM_CARD_SURFACE: CSSProperties = {
  background: [
    'radial-gradient(circle at 8% 8%, rgba(30, 90, 190, 0.30), transparent 48%)',
    'radial-gradient(circle at 92% 88%, rgba(91, 52, 168, 0.24), transparent 52%)',
    'linear-gradient(155deg, rgba(6, 13, 36, 0.94) 0%, rgba(4, 10, 28, 0.96) 55%, rgba(9, 19, 50, 0.95) 100%)',
  ].join(', '),
};

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
}

function validate(fields: { name: string; email: string; phone: string; message: string }): FormErrors {
  const errors: FormErrors = {};
  if (fields.name.length < 2) errors.name = 'Please enter your full name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(fields.email)) errors.email = 'Please enter a valid email address.';
  if (fields.phone && !/^[+()\d][\d\s()-]{6,19}$/.test(fields.phone)) {
    errors.phone = 'Please enter a valid phone number (7–15 digits).';
  }
  if (fields.message.length < 10) errors.message = 'Please describe your project in at least 10 characters.';
  return errors;
}

function makeReferenceId(): string {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let code = '';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  for (let i = 0; i < 6; i++) code += alphabet[bytes[i] % alphabet.length];
  return `MD-${code}`;
}

export default function Contact() {
  const { settings } = useSiteSettings();
  const navigate = useNavigate();
  const [services, setServices] = useState<Service[]>([]);
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useSeo({
    title: 'Contact Us | Start Your Project - Maharavi Digi Solutions',
    description:
      'Contact Maharavi Digi Solutions for website development, branding, SEO and AI solutions. Send a project enquiry and get a detailed quote.',
    canonical: '/contact',
  });

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    (async () => {
      const [svc, fq] = await Promise.all([
        sb().from('services').select('title').eq('status', 'published').order('sort_order'),
        sb().from('faqs').select('*').eq('status', 'published').eq('scope', 'contact').order('sort_order'),
      ]);
      if (svc.data) setServices(svc.data as Service[]);
      if (fq.data) setFaqs(fq.data);
    })();
  }, []);

  const copyValue = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'sending') return;

    const form = e.currentTarget;
    const fd = new FormData(form);
    const fields = {
      name: String(fd.get('name') ?? '').trim(),
      email: String(fd.get('email') ?? '').trim(),
      phone: String(fd.get('phone') ?? '').trim(),
      message: String(fd.get('message') ?? '').trim(),
    };

    if (String(fd.get('website') ?? '') !== '') {
      navigate('/thank-you');
      return;
    }

    const fieldErrors = validate(fields);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) {
      setStatus('error');
      setErrorMsg('Please fix the highlighted fields and try again.');
      return;
    }

    setStatus('sending');
    setErrorMsg('');

    const reference_id = makeReferenceId();
    const { error } = await sb().from('enquiries').insert({
      name: fields.name,
      email: fields.email,
      phone: fields.phone || null,
      company: String(fd.get('company') ?? '').trim() || null,
      service: String(fd.get('service') ?? '') || null,
      budget: String(fd.get('budget') ?? '') || null,
      timeline: String(fd.get('timeline') ?? '') || null,
      message: fields.message,
      reference_id,
    });

    if (error) {
      setStatus('error');
      setErrorMsg('Something went wrong while sending your enquiry. Please try again or reach us by email.');
      return;
    }

    trackEvent('contact_form_submit', { service: String(fd.get('service') ?? '') || 'unspecified' });
    form.reset();
    navigate(`/thank-you?id=${encodeURIComponent(reference_id)}`);
  };

  const fieldClass = (hasError: boolean, withIcon = false) =>
    `w-full min-w-0 touch-manipulation rounded-xl border bg-[#03081c]/95 py-3 text-base sm:text-sm text-coolwhite placeholder:text-slate-400/80 outline-none transition-colors ${
      withIcon ? 'pl-11 pr-4' : 'px-4'
    } ${
      hasError
        ? 'border-red-400/75 focus:border-red-400 focus:ring-2 focus:ring-red-400/20'
        : 'border-white/[0.09] focus:border-cyan-300/55 focus:ring-2 focus:ring-cyan-400/15'
    }`;

  const selectClass = (hasError = false) => `${fieldClass(hasError)} cursor-pointer appearance-none pr-10`;

  const cleanWa = (settings.whatsapp_number ?? '').replace(/[^\d]/g, '');
  const whatsappUrl = cleanWa
    ? `https://wa.me/${cleanWa}?text=${encodeURIComponent(settings.whatsapp_message ?? '')}`
    : undefined;
  const whatsappDisplay = cleanWa ? `+${cleanWa}` : '';

  const contactItems = [
    {
      key: 'email',
      label: 'EMAIL',
      value: settings.email,
      icon: Mail,
      iconClass: 'border-cyan-400/20 bg-cyan-500/10 text-cyan-300',
      href: `mailto:${settings.email}`,
      copyable: settings.email,
    },
    ...(cleanWa
      ? [
          {
            key: 'whatsapp',
            label: 'WHATSAPP / PHONE',
            value: whatsappDisplay,
            icon: MessageCircle,
            iconClass: 'border-emerald-400/20 bg-emerald-500/10 text-emerald-300',
            href: whatsappUrl,
            copyable: whatsappDisplay,
          },
        ]
      : []),
    ...(settings.address
      ? [
          {
            key: 'location',
            label: 'LOCATION',
            value: settings.address,
            icon: MapPin,
            iconClass: 'border-violet-400/20 bg-violet-500/10 text-violet-200',
            href: undefined as string | undefined,
            copyable: settings.address,
          },
        ]
      : []),
  ];

  const process = [
    { t: 'Discovery', d: 'Goals, audience and scope defined together.' },
    { t: 'Proposal', d: 'Detailed plan, timeline and transparent quote.' },
    { t: 'Build', d: 'Design and development with regular check-ins.' },
    { t: 'Launch & Support', d: 'Deployment, handover and ongoing support.' },
  ];

  const hasAnySocial = FOOTER_SOCIAL_LINKS.some(({ key }) => Boolean(settings.social_links?.[key]));

  return (
    <div
      className="relative overflow-x-clip pt-16 text-coolwhite"
      style={{ ...PAGE_SURFACE, WebkitTapHighlightColor: 'transparent' }}
    >
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-white/[0.08] py-12 md:py-16" style={HERO_SURFACE}>
        <div className="container-pro relative z-10 text-center">
          <Reveal>
            <span className="section-eyebrow">Contact</span>
            <h1 className="mx-auto max-w-3xl text-2xl font-semibold text-coolwhite md:text-5xl">
              Let&apos;s discuss your project.
            </h1>
          </Reveal>
        </div>
      </section>

      {/* FORM & CONTACT DETAILS */}
      <section className="border-b border-white/[0.06] py-16">
        <div className="container-pro grid w-full min-w-0 items-start gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-12">
          {/* LEFT COLUMN */}
          <Reveal className="min-w-0 space-y-5 sm:space-y-6 lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-500/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-cyan-300">
              <Send size={12} />
              Get in Touch
            </div>

            <div className="space-y-1">
              <h2 className="font-display text-3xl font-bold tracking-tight text-coolwhite sm:text-4xl md:text-5xl">
                Let&apos;s Work
              </h2>
              <div className="flex items-center gap-2.5 font-display text-3xl font-bold tracking-tight sm:gap-3 sm:text-4xl md:text-5xl">
                <span className="bg-gradient-to-r from-cyan-300 via-sky-400 to-violet-300 bg-clip-text text-transparent">
                  Together
                </span>
                <span aria-hidden="true" className="text-2xl sm:text-3xl md:text-4xl">
                  🤝
                </span>
              </div>
            </div>

            <p className="max-w-md text-sm leading-relaxed text-muted-text sm:text-base">
              Websites, brands, search visibility, and intelligent AI agents — built to scale your business.
            </p>

            {/* Stacked Contact Cards */}
            <div className="space-y-3 pt-1">
              {contactItems.map(({ key, label, value, icon: Icon, iconClass, href, copyable }) => (
                <div
                  key={key}
                  className="card-surface group flex min-w-0 items-center justify-between gap-2.5 rounded-2xl border border-white/[0.08] bg-[#060d24]/85 px-3.5 py-3 sm:px-4 sm:py-3.5 transition-colors hover:border-cyan-300/35 hover:bg-[#091332]/95"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span className={`flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl border ${iconClass}`}>
                      <Icon size={18} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">{label}</p>
                      {href ? (
                        <a
                          href={href}
                          target={href.startsWith('http') ? '_blank' : undefined}
                          rel="noopener noreferrer"
                          className={`${TAP_CLASS} mt-0.5 block truncate text-sm font-medium text-coolwhite transition-colors hover:text-cyan-300`}
                        >
                          {value}
                        </a>
                      ) : (
                        <p className="mt-0.5 truncate text-sm font-medium text-coolwhite">{value}</p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => copyValue(key, copyable)}
                    aria-label={`Copy ${label.toLowerCase()}`}
                    title={copiedKey === key ? 'Copied' : `Copy ${label.toLowerCase()}`}
                    className={`${TAP_CLASS} flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/[0.07] hover:text-cyan-300`}
                  >
                    {copiedKey === key ? <Check size={15} className="text-emerald-400" /> : <Copy size={15} />}
                  </button>
                </div>
              ))}
            </div>

            {hasAnySocial && (
              <div className="space-y-3 pt-1">
                <p className="text-xs font-medium text-slate-400">Connect with us</p>
                <div className="flex flex-wrap gap-3">
                  {FOOTER_SOCIAL_LINKS.map(({ icon: Icon, key, label }) => {
                    const url = settings.social_links?.[key];
                    if (!url) return null;
                    return (
                      <a
                        key={key}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={label}
                        className={`${TAP_CLASS} flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-muted-text transition-colors hover:border-cyan-300/40 hover:text-cyan-300`}
                      >
                        <Icon size={16} />
                      </a>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="pt-1">
              <div className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-emerald-400/20 bg-emerald-950/30 px-4 py-2 text-xs font-medium text-emerald-300">
                <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
                <span className="truncate">Available for freelance &amp; project enquiries</span>
              </div>
            </div>
          </Reveal>

          {/* RIGHT COLUMN: SEND A MESSAGE CARD */}
          <Reveal delay={0.1} className="min-w-0 lg:col-span-7">
            <form
              onSubmit={onSubmit}
              noValidate
              aria-busy={status === 'sending'}
              style={FORM_CARD_SURFACE}
              className="w-full min-w-0 space-y-4 sm:space-y-5 rounded-2xl sm:rounded-3xl border border-white/[0.1] p-4 sm:p-7 md:p-9 shadow-[0_24px_80px_rgba(2,6,23,0.75)]"
              aria-label="Project enquiry form"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-500/10 text-cyan-300">
                    <Mail size={16} />
                  </span>
                  <h2 className="font-display text-xl sm:text-2xl md:text-[26px] font-bold text-coolwhite">
                    Send a Message
                  </h2>
                </div>
                <p className="pl-12 text-xs text-muted-text sm:text-sm">We usually reply within 24 hours.</p>
              </div>

              {status === 'error' && errorMsg && (
                <p className="rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-sm text-red-300" role="alert">
                  {errorMsg}
                </p>
              )}

              <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

              <div className="space-y-3.5 sm:space-y-4">
                <div>
                  <label htmlFor="name" className="sr-only">Name *</label>
                  <div className="relative">
                    <User size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      id="name"
                      name="name"
                      required
                      maxLength={120}
                      className={fieldClass(!!errors.name, true)}
                      placeholder="Your Name"
                      aria-invalid={!!errors.name}
                      aria-describedby={errors.name ? 'name-error' : undefined}
                    />
                  </div>
                  {errors.name && <p id="name-error" className="mt-1.5 text-xs text-red-300">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="email" className="sr-only">Email *</label>
                  <div className="relative">
                    <Mail size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      maxLength={200}
                      className={fieldClass(!!errors.email, true)}
                      placeholder="Your Email"
                      aria-invalid={!!errors.email}
                      aria-describedby={errors.email ? 'email-error' : undefined}
                    />
                  </div>
                  {errors.email && <p id="email-error" className="mt-1.5 text-xs text-red-300">{errors.email}</p>}
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
                  <div className="min-w-0">
                    <label htmlFor="phone" className="sr-only">Phone</label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      maxLength={30}
                      className={fieldClass(!!errors.phone)}
                      placeholder="Phone (optional)"
                      aria-invalid={!!errors.phone}
                      aria-describedby={errors.phone ? 'phone-error' : undefined}
                    />
                    {errors.phone && <p id="phone-error" className="mt-1.5 text-xs text-red-300">{errors.phone}</p>}
                  </div>

                  <div className="min-w-0">
                    <label htmlFor="company" className="sr-only">Company (optional)</label>
                    <input
                      id="company"
                      name="company"
                      maxLength={150}
                      className={fieldClass(false)}
                      placeholder="Company (optional)"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3 sm:gap-4">
                  {[
                    { id: 'service', name: 'service', label: 'Service interested in', placeholder: 'Service', options: services.map((s) => s.title) },
                    { id: 'budget', name: 'budget', label: 'Budget range', placeholder: 'Budget', options: BUDGETS },
                    { id: 'timeline', name: 'timeline', label: 'Project timeline', placeholder: 'Timeline', options: TIMELINES },
                  ].map((sel) => (
                    <div key={sel.id} className="relative min-w-0">
                      <label htmlFor={sel.id} className="sr-only">{sel.label}</label>
                      <select id={sel.id} name={sel.name} className={selectClass(false)} defaultValue="">
                        <option value="" className="bg-[#060d24] text-slate-400">{sel.placeholder}</option>
                        {sel.options.map((opt) => (
                          <option key={opt} value={opt} className="bg-[#060d24] text-coolwhite">
                            {opt}
                          </option>
                        ))}
                      </select>
                      <ChevronDown size={16} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    </div>
                  ))}
                </div>

                <div>
                  <label htmlFor="message" className="sr-only">Project description *</label>
                  <div className="relative">
                    <MessageCircle size={16} className="pointer-events-none absolute left-4 top-4 text-slate-400" />
                    <textarea
                      id="message"
                      name="message"
                      required
                      rows={5}
                      maxLength={5000}
                      className={`${fieldClass(!!errors.message, true)} resize-y`}
                      placeholder="Your Message"
                      aria-invalid={!!errors.message}
                      aria-describedby={errors.message ? 'message-error' : undefined}
                    />
                  </div>
                  {errors.message && <p id="message-error" className="mt-1.5 text-xs text-red-300">{errors.message}</p>}
                </div>
              </div>

              <button
                type="submit"
                disabled={status === 'sending'}
                className={`${TAP_CLASS} btn-primary flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold !text-white transition-opacity hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50`}
              >
                {status === 'sending' ? (
                  <>
                    Sending… <Send size={16} className="animate-pulse" />
                  </>
                ) : (
                  <>
                    <Send size={16} /> Send Message
                  </>
                )}
              </button>

              <p className="flex flex-wrap items-center justify-center gap-1.5 text-center text-xs text-slate-400">
                <ShieldCheck size={13} className="shrink-0 text-slate-400" />
                <span>Your information is safe with us. No spam.</span>
                <span className="mx-1 text-slate-600">•</span>
                <button
                  type="button"
                  onClick={openCookiePreferences}
                  className={`${TAP_CLASS} underline decoration-slate-600 underline-offset-2 transition-colors hover:text-cyan-300`}
                >
                  Cookie preferences
                </button>
              </p>

              {/* Bottom 3-column Trust Strip */}
              <div className="grid grid-cols-1 gap-3.5 border-t border-white/[0.08] pt-5 sm:grid-cols-3 sm:gap-4 sm:pt-6">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-cyan-400/20 bg-cyan-500/10 text-cyan-300">
                    <Zap size={15} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-coolwhite">Fast Response</p>
                    <p className="truncate text-[11px] text-slate-400">Within 24 hrs</p>
                  </div>
                </div>
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-500/10 text-emerald-300">
                    <ShieldCheck size={15} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-coolwhite">100% Secure</p>
                    <p className="truncate text-[11px] text-slate-400">Your data is safe</p>
                  </div>
                </div>
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-violet-400/20 bg-violet-500/10 text-violet-200">
                    <HeartHandshake size={15} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-coolwhite">Quality Service</p>
                    <p className="truncate text-[11px] text-slate-400">Satisfaction First</p>
                  </div>
                </div>
              </div>
            </form>
          </Reveal>
        </div>
      </section>

      {/* WORKING PROCESS */}
      <section className="border-b border-white/[0.06] bg-[#03081c]/70 py-16">
        <div className="container-pro">
          <SectionHeading eyebrow="How We Work" title="Our Working Process" />

          <div className="mt-12 grid gap-5 md:grid-cols-4">
            {process.map((p, i) => (
              <Reveal key={p.t} delay={i * 0.07}>
                <div className="card-surface h-full rounded-2xl border border-white/[0.08] bg-[#070f29]/85 p-6 transition-colors hover:border-cyan-300/25">
                  <span className="font-display text-2xl font-semibold tracking-tight text-cyan-300/65">
                    0{i + 1}
                  </span>
                  <h3 className="mt-3 font-semibold text-coolwhite">{p.t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-text">{p.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      {faqs.length > 0 && (
        <section className="py-16">
          <div className="container-pro max-w-3xl">
            <SectionHeading title="Common Questions" />
            <div className="mt-10 space-y-3">
              {faqs.map((f) => (
                <details
                  key={f.id}
                  className="card-surface group rounded-2xl border border-white/[0.08] bg-[#060d24]/85 px-6 py-5 transition-colors open:border-cyan-300/25"
                >
                  <summary
                    className={`${TAP_CLASS} flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-coolwhite [&::-webkit-details-marker]:hidden`}
                  >
                    {f.question}
                    <ChevronDown
                      size={18}
                      className="shrink-0 text-cyan-300/80 transition-transform duration-200 group-open:rotate-180"
                    />
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-muted-text">{f.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA SECTION */}
      <section className="pb-24 pt-10">
        <div className="container-pro">
          <Reveal>
            <div
              className="relative overflow-hidden rounded-3xl border border-white/[0.12] bg-cover bg-center p-10 text-center md:p-14"
              style={{
                backgroundImage: `
                  linear-gradient(
                    135deg,
                    rgba(2, 6, 23, 0.84),
                    rgba(15, 23, 42, 0.72),
                    rgba(30, 58, 138, 0.42)
                  ),
                  url('https://ufsyeptkkrmeevlhcqmp.supabase.co/storage/v1/object/public/media/uploads/1798020459342-about.png')
                `,
              }}
            >
              <h2 className="font-display text-3xl font-semibold tracking-tight text-white md:text-4xl">
                Prefer to explore our services first?
              </h2>

              <Link
                to="/services"
                className={`${TAP_CLASS} btn-primary mt-8 inline-flex items-center gap-2 !text-white`}
              >
                Explore All Services
                <ArrowRight size={17} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}