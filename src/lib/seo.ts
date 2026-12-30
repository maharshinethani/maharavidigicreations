import { useEffect } from 'react';

const SITE_URL = 'https://maharavidigicreations.netlify.app';
export const SITE_URL_VALUE = SITE_URL;
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`;

interface SeoOptions {
  title: string;
  description: string;
  canonical?: string;
  robots?: string;
  ogImage?: string;
  ogType?: 'website' | 'article';
  keywords?: string[];
  schema?: Record<string, unknown> | Record<string, unknown>[];
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function removeMeta(attr: 'name' | 'property', key: string) {
  document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)?.remove();
}

function normalizePath(path: string): string {
  const pathWithoutTrailingSlash = path.replace(/\/+$/, '');
  return pathWithoutTrailingSlash || '/';
}

export function useSeo({ title, description, canonical, robots = 'index,follow', ogImage, ogType = 'website', keywords, schema }: SeoOptions) {
  useEffect(() => {
    const image = ogImage || DEFAULT_OG_IMAGE;
    const pagePath = normalizePath(window.location.pathname);
    const canonicalPath = normalizePath(canonical ?? pagePath);
    const canonicalUrl = `${SITE_URL}${canonicalPath === '/' ? '/' : canonicalPath}`;

    document.title = title;
    setMeta('name', 'description', description);
    setMeta('name', 'robots', robots);
    if (keywords?.length) setMeta('name', 'keywords', keywords.join(', '));
    else removeMeta('name', 'keywords');

    // Open Graph
    setMeta('property', 'og:site_name', 'Maharavi Digi Solutions');
    setMeta('property', 'og:locale', 'en_IN');
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:type', ogType);
    setMeta('property', 'og:url', canonicalUrl);
    setMeta('property', 'og:image', image);
    setMeta('property', 'og:image:width', '1200');
    setMeta('property', 'og:image:height', '630');
    setMeta('property', 'og:image:type', 'image/png');
    setMeta('property', 'og:image:alt', `${title} — Maharavi Digi Solutions`);

    // Twitter Card
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', image);
    setMeta('name', 'twitter:image:alt', `${title} — Maharavi Digi Solutions`);

    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = canonicalUrl;

    const siteSchemaId = 'site-structured-data';
    document.getElementById(siteSchemaId)?.remove();
    const siteScript = document.createElement('script');
    siteScript.id = siteSchemaId;
    siteScript.type = 'application/ld+json';
    siteScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        organizationSchema('Maharavi Digi Solutions'),
        websiteSchema('Maharavi Digi Solutions'),
        {
          '@type': 'WebPage',
          '@id': `${canonicalUrl}#webpage`,
          url: canonicalUrl,
          name: title,
          description,
          isPartOf: { '@id': WEBSITE_ID },
          inLanguage: 'en',
        },
      ],
    });
    document.head.appendChild(siteScript);

    const schemaId = 'page-structured-data';
    const existing = document.getElementById(schemaId);
    if (existing) existing.remove();
    if (schema) {
      const script = document.createElement('script');
      script.id = schemaId;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(schema);
      document.head.appendChild(script);
    }
  }, [title, description, canonical, robots, ogImage, ogType, keywords, schema]);
}

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export function organizationSchema(name: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name,
    slogan: 'Innovate. Design. Deliver.',
    url: SITE_URL,
    logo: `${SITE_URL}/image.png`,
    description: 'Digital agency delivering website development, brand identity design, print and invitation design, SEO, and AI solutions for businesses in India, Dubai and worldwide.',
    areaServed: [
      { '@type': 'Country', name: 'India' },
      { '@type': 'Country', name: 'United Arab Emirates' },
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      email: 'hello@maharavidigisolutions.com',
      availableLanguage: ['en'],
    },
  };
}

export function websiteSchema(name: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name,
    url: SITE_URL,
    inLanguage: 'en',
    publisher: { '@id': ORGANIZATION_ID },
  };
}

export function faqSchema(faqs: { question: string; answer: string }[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };
}

export function serviceSchema(name: string, description: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name,
    description,
    provider: { '@id': ORGANIZATION_ID },
    areaServed: [
      { '@type': 'Country', name: 'India' },
      { '@type': 'Country', name: 'United Arab Emirates' },
    ],
  };
}

export function articleSchema(opts: {
  headline: string;
  description: string;
  datePublished?: string | null;
  path: string;
  image?: string | null;
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: opts.headline,
    description: opts.description,
    ...(opts.datePublished ? { datePublished: opts.datePublished } : {}),
    ...(opts.image ? { image: opts.image } : {}),
    mainEntityOfPage: `${SITE_URL}${opts.path}`,
    author: { '@id': ORGANIZATION_ID },
    publisher: { '@id': ORGANIZATION_ID },
    inLanguage: 'en',
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}
