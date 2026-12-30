import { useEffect, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Eye,
  Target,
  HeartHandshake,
  Compass,
  Sparkles,
  Code2,
  Palette,
  ShieldCheck,
  Search,
  Lock,
  Headphones,
  Rocket,
  Layers,
  Cpu,
  Globe,
  Wrench,
} from 'lucide-react';

import { Reveal, SectionHeading } from '@/components/common/Reveal';
import { useSiteSettings } from '@/lib/useSiteSettings';
import { useSeo, organizationSchema } from '@/lib/seo';
import { sb } from '@/lib/dataClient';
import type { Service } from '@/types';

const PAGE_SURFACE: CSSProperties = {
  backgroundColor: '#020617',
  backgroundImage: [
    'radial-gradient(ellipse 70% 42% at 12% 6%, rgba(30, 80, 160, 0.24), transparent 62%)',
    'radial-gradient(ellipse 65% 45% at 88% 28%, rgba(91, 52, 168, 0.20), transparent 64%)',
    'radial-gradient(ellipse 75% 45% at 50% 88%, rgba(12, 74, 110, 0.16), transparent 68%)',
  ].join(', '),
  backgroundAttachment: 'fixed',
};

const HERO_SURFACE: CSSProperties = {
  backgroundImage: [
    'radial-gradient(ellipse at 5% 10%, rgba(30, 80, 160, 0.35), transparent 45%)',
    'radial-gradient(ellipse at 95% 45%, rgba(100, 45, 150, 0.32), transparent 45%)',
    'radial-gradient(ellipse at 50% 100%, rgba(0, 90, 130, 0.22), transparent 52%)',
  ].join(', '),
};

const STORY_IMAGE_URL =
  '/image copy.png';

const HUB_NODES = [
  {
    id: 'uiux',
    label: 'UI/UX design',
    note: 'Wireframes, design systems, and responsive user flows.',
    Icon: Palette,
    angle: -90,
  },
  {
    id: 'dev',
    label: 'Development',
    note: 'Clean frontend, backend APIs, and CMS integration.',
    Icon: Code2,
    angle: -30,
  },
  {
    id: 'qa',
    label: 'Testing & QA',
    note: 'Cross-device checks, speed audits, and bug fixes.',
    Icon: ShieldCheck,
    angle: 30,
  },
  {
    id: 'seo',
    label: 'SEO setup',
    note: 'Metadata, schema markup, and search indexing.',
    Icon: Search,
    angle: 90,
  },
  {
    id: 'ssl',
    label: 'Hosting & SSL',
    note: 'Reliable deployment, DNS setup, and HTTPS security.',
    Icon: Lock,
    angle: 150,
  },
  {
    id: 'support',
    label: 'Support',
    note: 'Post-launch updates, monitoring, and iterations.',
    Icon: Headphones,
    angle: 210,
  },
];

const EXPERTISE_FALLBACK = [
  {
    title: 'Web & Application Engineering',
    description: 'Fast, SEO-ready marketing sites, SaaS interfaces, and custom web apps.',
    Icon: Globe,
  },
  {
    title: 'Brand Identity & UI/UX Systems',
    description: 'Cohesive visual systems, design tokens, and conversion-focused user journeys.',
    Icon: Palette,
  },
  {
    title: 'AI Workflows & Automation',
    description: 'Practical LLM integrations, internal copilots, and automated operations.',
    Icon: Cpu,
  },
  {
    title: 'Performance, Security & Growth',
    description: 'Technical SEO, Core Web Vitals tuning, SSL/hosting hardening, and ongoing care.',
    Icon: Layers,
  },
];

const TOOLKIT_GROUPS = [
  {
    category: 'Frontend & UI',
    tools: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'Framer Motion'],
  },
  {
    category: 'Backend & Data',
    tools: ['Node.js', 'Supabase', 'PostgreSQL', 'REST / GraphQL', 'Edge Functions'],
  },
  {
    category: 'AI & Automation',
    tools: ['LLM APIs', 'RAG Pipelines', 'Workflow Automation', 'Analytics Events'],
  },
  {
    category: 'Design, QA & Ops',
    tools: ['Figma', 'Git / CI-CD', 'Cloud Hosting & SSL', 'Lighthouse / Playwright'],
  },
];

function polarToCart(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + Math.cos(rad) * r,
    y: cy + Math.sin(rad) * r,
  };
}

function ProjectHubDark() {
  const VB = 600;
  const CX = VB / 2;
  const CY = VB / 2;

  const OUTER_R = 204;
  const HUB_R = 60;

  const SPOKE_START = HUB_R + 6;
  const SPOKE_END = OUTER_R - 48;

  return (
    <div
      className="relative mx-auto w-full max-w-[440px] overflow-hidden rounded-2xl border border-white/[0.09] bg-[#040a1f]/85 p-3 backdrop-blur-xl sm:p-4"
      style={{
        backgroundImage: [
          'radial-gradient(circle at 50% 50%, rgba(99, 102, 241, 0.16), transparent 60%)',
          'radial-gradient(circle at 15% 20%, rgba(34, 211, 238, 0.10), transparent 45%)',
          'radial-gradient(circle at 85% 80%, rgba(139, 92, 246, 0.14), transparent 48%)',
          'linear-gradient(to right, rgba(148, 163, 184, 0.06) 1px, transparent 1px)',
          'linear-gradient(to bottom, rgba(148, 163, 184, 0.06) 1px, transparent 1px)',
        ].join(', '),
        backgroundSize:
          '100% 100%, 100% 100%, 100% 100%, 28px 28px, 28px 28px',
      }}
    >
      <div className="relative mx-auto aspect-square w-full max-w-[408px]">
        <svg
          viewBox={`0 0 ${VB} ${VB}`}
          className="absolute inset-0 z-10 h-full w-full"
          aria-hidden="true"
        >
          <circle
            cx={CX}
            cy={CY}
            r={OUTER_R}
            fill="none"
            stroke="#818cf8"
            strokeOpacity="0.35"
            strokeWidth="1.8"
            strokeDasharray="7 10"
          >
            <animateTransform
              attributeName="transform"
              type="rotate"
              from={`0 ${CX} ${CY}`}
              to={`360 ${CX} ${CY}`}
              dur="48s"
              repeatCount="indefinite"
            />
          </circle>

          <circle
            cx={CX}
            cy={CY}
            r={HUB_R + 20}
            fill="none"
            stroke="#6366f1"
            strokeOpacity="0.3"
            strokeWidth="1.8"
          />
          <circle
            cx={CX}
            cy={CY}
            r={HUB_R + 44}
            fill="none"
            stroke="#22d3ee"
            strokeOpacity="0.2"
            strokeWidth="1.4"
          />

          {HUB_NODES.map((node, i) => {
            const p1 = polarToCart(CX, CY, SPOKE_START, node.angle);
            const p2 = polarToCart(CX, CY, SPOKE_END, node.angle);
            const begin = `${i * 0.35}s`;

            return (
              <g key={node.id}>
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke="#22d3ee"
                  strokeWidth="6"
                  strokeLinecap="round"
                  opacity="0.12"
                />
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke="#38bdf8"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  opacity="0.95"
                />
                <circle
                  r="3.8"
                  fill="#a5f3fc"
                  style={{ filter: 'drop-shadow(0 0 4px #22d3ee)' }}
                >
                  <animateMotion
                    dur="2.6s"
                    begin={begin}
                    repeatCount="indefinite"
                    path={`M ${p1.x} ${p1.y} L ${p2.x} ${p2.y}`}
                  />
                </circle>
                <circle
                  cx={p2.x}
                  cy={p2.y}
                  r="3"
                  fill="#22d3ee"
                  opacity="0.9"
                />
              </g>
            );
          })}
        </svg>

        <div
          style={{
            left: `${(CX / VB) * 100}%`,
            top: `${(CY / VB) * 100}%`,
          }}
          className="absolute z-30 flex h-[20%] w-[20%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-indigo-200/35 bg-gradient-to-br from-[#6366f1] via-[#5b46f6] to-[#0891b2] text-white shadow-[0_0_32px_rgba(99,102,241,0.45)] ring-4 ring-indigo-500/15"
        >
          <Rocket className="h-[24%] w-[24%] stroke-[2]" />
          <span className="mt-0.5 text-[9px] font-semibold tracking-tight sm:text-[11px]">
            Your project
          </span>
        </div>

        {HUB_NODES.map(({ id, label, Icon, angle }) => {
          const pt = polarToCart(CX, CY, OUTER_R, angle);
          const leftPct = (pt.x / VB) * 100;
          const topPct = (pt.y / VB) * 100;

          return (
            <div
              key={id}
              style={{ left: `${leftPct}%`, top: `${topPct}%` }}
              className="group absolute z-20 flex w-[24%] min-w-[74px] max-w-[116px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-xl border border-white/[0.11] bg-[#07102b]/95 px-1.5 py-2 text-center shadow-[0_10px_24px_rgba(2,6,23,0.75)] backdrop-blur-md transition-all duration-300 hover:scale-105 hover:border-cyan-300/45"
            >
              <div className="mb-1 flex h-6 w-6 items-center justify-center rounded-lg border border-cyan-400/25 bg-indigo-500/20 text-cyan-300 sm:h-7 sm:w-7">
                <Icon className="h-3.5 w-3.5 stroke-[2]" />
              </div>
              <span className="text-[9px] font-semibold leading-tight text-coolwhite sm:text-[11px]">
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function About() {
  const { settings } = useSiteSettings();
  const [services, setServices] = useState<Service[]>([]);

  useSeo({
    title: 'About Us | Maharavi Digi Solutions - Creative Digital Agency',
    description:
      'Learn about Maharavi Digi Solutions: a creative digital agency delivering premium websites, brand identities and AI solutions from India to the world.',
    canonical: '/about',
    schema: organizationSchema('Maharavi Digi Solutions'),
  });

  useEffect(() => {
    sb()
      .from('services')
      .select('*')
      .eq('status', 'published')
      .order('sort_order')
      .then(({ data }) => {
        if (data) setServices(data);
      });
  }, []);

  const pillars = [
    { icon: Eye, t: 'Our Vision', d: settings.about.vision },
    { icon: Target, t: 'Our Mission', d: settings.about.mission },
    { icon: Compass, t: 'Our Philosophy', d: settings.about.philosophy },
  ].filter((x) => x.d);

  const values = [
    {
      icon: HeartHandshake,
      t: 'Honesty',
      d: 'Clear communication, realistic timelines and no hidden costs.',
    },
    {
      icon: Compass,
      t: 'Craft',
      d: 'Every pixel and every line of code is intentional.',
    },
    {
      icon: Sparkles,
      t: 'Innovation',
      d: 'We bring modern AI and web technology to real business problems.',
    },
    {
      icon: Target,
      t: 'Results',
      d: 'Design that performs: faster sites, stronger brands, better leads.',
    },
  ];

  return (
    <div
      className="relative overflow-x-clip pt-16 text-coolwhite"
      style={PAGE_SURFACE}
    >
      {/* 1. HERO SECTION */}
      <section
        className="relative overflow-hidden border-b border-white/[0.08] py-12 md:py-16"
        style={HERO_SURFACE}
      >
        <div className="container-pro relative z-10 text-center">
          <Reveal>
            <span className="section-eyebrow">About Maharavi</span>
            <h1 className="mx-auto max-w-3xl text-2xl font-semibold text-coolwhite md:text-4xl lg:text-5xl">
              Turning Creative Ideas Into Digital Excellence.
            </h1>
          </Reveal>
        </div>
      </section>

      {/* 2. OUR STORY — Image Left, Text Right */}
      <section className="border-b border-white/[0.06] py-16">
        <div className="container-pro grid items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <div className="overflow-hidden   ">
              <img
                src={STORY_IMAGE_URL}
                alt="Maharavi Digi Solutions creative team and studio visual"
                className="aspect-[4/3] w-full object-cover object-center"
                loading="lazy"
              />
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <span className="section-eyebrow">Who We Are</span>
            <h2 className="mt-2 text-3xl font-semibold text-coolwhite">
              Our Story
            </h2>
            <p className="mt-4 leading-relaxed text-muted-text">
              {settings.about.who_we_are}
            </p>
            <p className="mt-4 leading-relaxed text-muted-text">
              What started as a focused build studio for high-craft interfaces
              has grown into a partner for founders and teams who want design
              and engineering under one roof — without handoff gaps or bloated
              agency layers.
            </p>
            <p className="mt-4 leading-relaxed text-muted-text">
              Based in {settings.address}, we work with clients across India,
              Andhra Pradesh, Vijayawada, Hyderabad, Dubai and international
              markets — delivering digital products that look premium and
              convert reliably.
            </p>
          </Reveal>
        </div>
      </section>

      {/* 3. VISION, MISSION & PHILOSOPHY */}
      {pillars.length > 0 && (
        <section className="border-b border-white/[0.06] bg-[#03081c]/70 py-16">
          <div className="container-pro">
            <SectionHeading
              eyebrow="Direction & Purpose"
              title="Vision, Mission & Philosophy"
            />
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {pillars.map(({ icon: Icon, t, d }, i) => (
                <Reveal key={t} delay={i * 0.08}>
                  <div className="card-surface flex h-full flex-col gap-4 rounded-2xl border border-white/[0.08] bg-[#060d24]/80 p-6 backdrop-blur-md transition-colors hover:border-cyan-300/25">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-500/10 text-cyan-300">
                      <Icon size={20} />
                    </span>
                    <div>
                      <h3 className="text-lg font-semibold text-coolwhite">
                        {t}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-text">
                        {d}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. OUR CORE VALUES */}
      <section className="border-b border-white/[0.06] py-16">
        <div className="container-pro">
          <SectionHeading
            eyebrow="Principles That Define Our Work"
            title="Our Core Values"
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map(({ icon: Icon, t, d }, i) => (
              <Reveal key={t} delay={i * 0.06}>
                <div className="card-surface h-full rounded-2xl border border-white/[0.08] bg-[#070f29]/80 p-6 backdrop-blur-md transition-colors hover:border-cyan-300/25">
                  <Icon size={22} className="text-cyan-300" />
                  <h3 className="mt-4 font-semibold text-coolwhite">{t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-text">
                    {d}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. OUR EXPERTISE */}
     

      {/* 6. OUR TOOLKIT & TECHNOLOGIES */}
      <section className="border-b border-white/[0.06] py-16">
        <div className="container-pro">
          <SectionHeading
            eyebrow="Stack & Craft"
            title="Our Toolkit & Technologies"
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {TOOLKIT_GROUPS.map(({ category, tools }, i) => (
              <Reveal key={category} delay={i * 0.06}>
                <div className="card-surface h-full rounded-2xl border border-white/[0.08] bg-[#060d24]/80 p-6 backdrop-blur-md">
                  <div className="flex items-center gap-2 text-cyan-300">
                    <Wrench size={18} />
                    <h3 className="font-semibold text-coolwhite">{category}</h3>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {tools.map((tool) => (
                      <span
                        key={tool}
                        className="rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-muted-text"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 7. HOW WE DELIVER YOUR PROJECT — Points Left, Compact Hub Right */}
      <section className="border-b border-white/[0.06] bg-[#03081c]/70 py-14">
        <div className="container-pro">
          <SectionHeading
            eyebrow="End-to-End Execution"
            title="How We Deliver Your Project"
          />
          <div className="mt-10 grid items-center gap-8 lg:grid-cols-12">
            <Reveal className="lg:col-span-7">
              <ul className="grid gap-3 sm:grid-cols-2">
                {HUB_NODES.map(({ id, label, note, Icon }, idx) => (
                  <li
                    key={id}
                    className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-[#060d24]/80 p-3.5"
                  >
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-cyan-400/25 bg-indigo-500/15 text-cyan-300">
                      <Icon size={15} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-coolwhite">
                        {idx + 1}. {label}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted-text">
                        {note}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={0.08} className="lg:col-span-5">
              <ProjectHubDark />
            </Reveal>
          </div>
        </div>
      </section>

      {/* 8. CALL TO ACTION (CTA) */}
      <section className="pb-24 pt-10">
        <div className="container-pro">
          <Reveal>
            <div
              className="relative overflow-hidden rounded-3xl border border-white/[0.12] bg-cover bg-center bg-no-repeat p-8 text-center sm:p-10 md:p-14"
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
              <div className="relative z-10 mx-auto max-w-2xl">
                <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl md:text-4xl">
                  Let&apos;s Create Something Extraordinary.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-gray-200 sm:text-base">
                  {settings.about.why_maharavi}
                </p>
                <Link
                  to="/contact"
                  className="btn-primary mt-8 inline-flex items-center gap-2 !text-white"
                >
                  Work With Us <ArrowRight size={17} />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}