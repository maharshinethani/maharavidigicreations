import { readFile, writeFile } from 'node:fs/promises';

const outputPath = new URL('../public/sitemap.xml', import.meta.url);
const siteUrl = 'https://maharavidigicreations.netlify.app';
const today = new Date().toISOString().slice(0, 10);
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const anonKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !anonKey) {
  process.stdout.write('Sitemap generator: using the checked-in sitemap because Supabase build variables are unavailable.\n');
  process.exit(0);
}

const headers = { apikey: anonKey, Authorization: `Bearer ${anonKey}` };
const query = async (table, columns) => {
  const url = `${supabaseUrl}/rest/v1/${table}?select=${encodeURIComponent(columns)}&status=eq.published&order=updated_at.desc`;
  const response = await fetch(url, { headers });
  if (!response.ok) throw new Error(`${table} returned ${response.status}`);
  return response.json();
};

const staticRoutes = [
  ['/', 'weekly', '1.0'],
  ['/about', 'monthly', '0.8'],
  ['/services', 'weekly', '0.9'],
  ['/portfolio', 'weekly', '0.8'],
  ['/contact', 'monthly', '0.8'],
  ['/blog', 'weekly', '0.7'],
  ['/privacy-policy', 'yearly', '0.3'],
  ['/cookie-policy', 'yearly', '0.3'],
  ['/terms-and-conditions', 'yearly', '0.3'],
];

try {
  const [services, projects, posts] = await Promise.all([
    query('services', 'slug,updated_at'),
    query('projects', 'slug,updated_at'),
    query('blog_posts', 'slug,updated_at'),
  ]);

  const urls = staticRoutes.map(([path, changefreq, priority]) => ({ path, lastmod: today, changefreq, priority }));
  services.forEach(({ slug, updated_at }) => urls.push({ path: `/services/${slug}`, lastmod: updated_at?.slice(0, 10) || today, priority: '0.9' }));
  projects.forEach(({ slug, updated_at }) => urls.push({ path: `/portfolio/${slug}`, lastmod: updated_at?.slice(0, 10) || today, priority: '0.8' }));
  posts.forEach(({ slug, updated_at }) => urls.push({ path: `/blog/${slug}`, lastmod: updated_at?.slice(0, 10) || today, priority: '0.7' }));

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map(({ path, lastmod, changefreq, priority }) => `  <url><loc>${siteUrl}${path}</loc><lastmod>${lastmod}</lastmod>${changefreq ? `<changefreq>${changefreq}</changefreq>` : ''}<priority>${priority}</priority></url>`)
    .join('\n')}\n</urlset>\n`;

  await writeFile(outputPath, xml, 'utf8');
  process.stdout.write(`Sitemap generator: wrote ${urls.length} published URLs.\n`);
} catch (error) {
  const fallback = await readFile(outputPath, 'utf8');
  await writeFile(outputPath, fallback, 'utf8');
  process.stdout.write(`Sitemap generator: kept the checked-in sitemap after a content query error (${String(error)}).\n`);
}
