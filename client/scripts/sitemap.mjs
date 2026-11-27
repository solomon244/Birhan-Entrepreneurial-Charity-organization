// Generates public/sitemap.xml and points robots.txt at it. Set SITE_URL (e.g. https://beco.example.org) at build time.
// If VITE_API_URL is also set and reachable, program, news, and startup pages are included. Otherwise only the main pages.
import { writeFileSync, readFileSync } from 'node:fs';
const site = (process.env.SITE_URL || '').replace(/\/$/, '');
if (!site) { console.log('SITE_URL not set: skipping sitemap.xml'); process.exit(0); }
const paths = ['', '/about', '/programs', '/startups', '/events', '/impact', '/resources', '/partnership', '/membership', '/news', '/contact'];
const api = (process.env.VITE_API_URL || '').replace(/\/$/, '');
if (api) {
  for (const [ep, base] of [['programs', '/programs'], ['news', '/news'], ['startups', '/startups']]) {
    try {
      const r = await fetch(`${api}/${ep}?limit=100`, { signal: AbortSignal.timeout(15000) });
      if (r.ok) for (const i of (await r.json()).items ?? []) paths.push(`${base}/${i.slug || i._id}`);
    } catch { console.log(`Could not reach the API for ${ep}; continuing without them`); }
  }
}
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `  <url><loc>${site}${p}</loc></url>`).join('\n')}\n</urlset>\n`;
writeFileSync('public/sitemap.xml', xml);
const robots = readFileSync('public/robots.txt', 'utf8').split('\n').filter((l) => !l.startsWith('Sitemap:')).join('\n').trimEnd();
writeFileSync('public/robots.txt', `${robots}\nSitemap: ${site}/sitemap.xml\n`);
console.log(`Wrote sitemap.xml with ${paths.length} pages for`, site);
