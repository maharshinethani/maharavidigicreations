import { mkdir, readFile, writeFile } from 'node:fs/promises';

const siteUrl = 'https://maharavidigicreations.netlify.app';
const distUrl = new URL('../dist/', import.meta.url);
const indexUrl = new URL('./index.html', distUrl);

const organization = {
  '@type': 'Organization',
  '@id': `${siteUrl}/#organization`,
  name: 'Maharavi Digi Solutions',
  slogan: 'Innovate. Design. Deliver.',
  url: siteUrl,
  logo: `${siteUrl}/image.png`,
  description: 'Digital agency delivering website development, brand identity design, print and invitation design, SEO, and AI solutions for businesses in India, Dubai and worldwide.',
  areaServed: [
    { '@type': 'Country', name: 'India' },
    { '@type': 'Country', name: 'United Arab Emirates' },
  ],
};

const website = {
  '@type': 'WebSite',
  '@id': `${siteUrl}/#website`,
  name: 'Maharavi Digi Solutions',
  url: siteUrl,
  inLanguage: 'en',
  publisher: { '@id': `${siteUrl}/#organization` },
};

const routes = {
  '/': {
    title: 'Maharavi Digi Solutions | Digital Agency in India',
    description: 'Creative digital solutions and intelligent AI experiences. Website development, branding, SEO and AI solutions for businesses in India and Dubai.',
    changefreq: 'weekly',
  },
  '/about': {
    title: 'About Us | Maharavi Digi Solutions - Creative Digital Agency',
    description: 'Learn about Maharavi Digi Solutions: a creative digital agency delivering premium websites, brand identities and AI solutions from India to the world.',
    changefreq: 'monthly',
  },
  '/services': {
    title: 'Digital & AI Services | Maharavi Digi Solutions',
    description: 'Website development, logo designing, brand identity, print design, SEO and AI video, calling and working agents by Maharavi Digi Solutions.',
    changefreq: 'weekly',
  },
  '/portfolio': {
    title: 'Portfolio | Web, Branding & AI Projects - Maharavi Digi Solutions',
    description: 'Explore website development, branding, graphic design and AI projects delivered by Maharavi Digi Solutions for growing businesses.',
    changefreq: 'weekly',
  },
  '/contact': {
    title: 'Contact Us | Start Your Project - Maharavi Digi Solutions',
    description: 'Contact Maharavi Digi Solutions for website development, branding, SEO and AI solutions. Send a project enquiry and get a detailed quote.',
    changefreq: 'monthly',
  },
  '/blog': {
    title: 'Insights & Blog | Maharavi Digi Solutions',
    description: 'Articles on website development, branding, SEO and AI solutions for growing businesses.',
    changefreq: 'weekly',
  },
  '/privacy-policy': {
    title: 'Privacy Policy | Maharavi Digi Solutions',
    description: 'How Maharavi Digi Solutions collects, uses and protects your information.',
    changefreq: 'yearly',
  },
  '/cookie-policy': {
    title: 'Cookie Policy | Maharavi Digi Solutions',
    description: 'Learn which cookies Maharavi Digi Solutions uses and how to manage your preferences.',
    changefreq: 'yearly',
  },
  '/terms-and-conditions': {
    title: 'Terms and Conditions | Maharavi Digi Solutions',
    description: 'Terms and conditions for using the Maharavi Digi Solutions website and services.',
    changefreq: 'yearly',
  },
  '/thank-you': {
    title: 'Thank You | Maharavi Digi Solutions',
    description: 'Your project enquiry has been received. The Maharavi Digi Solutions team will get back to you shortly.',
    robots: 'noindex,nofollow',
  },
};

function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function upsertMeta(html, attribute, key, content) {
  const tag = `<meta ${attribute}="${escapeHtml(key)}" content="${escapeHtml(content)}" />`;
  const pattern = new RegExp(`<meta\\s+${attribute}="${key.replace(':', '\\:')}"[^>]*\\/?\\s*>`, 'i');
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace('</head>', `    ${tag}\n  </head>`);
}

function upsertLink(html, rel, href) {
  const tag = `<link rel="${rel}" href="${href}" />`;
  const pattern = new RegExp(`<link\\s+rel="${rel}"[^>]*\\/?\\s*>`, 'i');
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace('</head>', `    ${tag}\n  </head>`);
}

function renderHead(template, path, options) {
  const url = `${siteUrl}${path === '/' ? '/' : path}`;
  const robots = options.robots ?? 'index,follow';
  const webpage = {
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: options.title,
    description: options.description,
    isPartOf: { '@id': `${siteUrl}/#website` },
    inLanguage: 'en',
  };
  const schema = { '@context': 'https://schema.org', '@graph': [organization, website, webpage] };
  let html = template
    .replace(/<script[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/i, '')
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(options.title)}</title>`);

  html = upsertMeta(html, 'name', 'description', options.description);
  html = upsertMeta(html, 'name', 'robots', robots);
  html = upsertMeta(html, 'property', 'og:title', options.title);
  html = upsertMeta(html, 'property', 'og:description', options.description);
  html = upsertMeta(html, 'property', 'og:url', url);
  html = upsertMeta(html, 'property', 'og:image:alt', `${options.title} — Maharavi Digi Solutions`);
  html = upsertMeta(html, 'name', 'twitter:title', options.title);
  html = upsertMeta(html, 'name', 'twitter:description', options.description);
  html = upsertMeta(html, 'name', 'twitter:image:alt', `${options.title} — Maharavi Digi Solutions`);
  html = upsertLink(html, 'canonical', url);

  const schemaTag = `    <script id="site-structured-data" type="application/ld+json">${JSON.stringify(schema)}</script>\n  `;
  return html.replace('</head>', `${schemaTag}</head>`);
}

const template = await readFile(indexUrl, 'utf8');
for (const [path, options] of Object.entries(routes)) {
  const routeDirectory = new URL(`.${path === '/' ? '' : path}/`, distUrl);
  await mkdir(routeDirectory, { recursive: true });
  await writeFile(new URL('./index.html', routeDirectory), renderHead(template, path, options), 'utf8');
}

process.stdout.write(`Route SEO shells: wrote ${Object.keys(routes).length} public route heads.\n`);
