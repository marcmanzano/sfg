import type { APIRoute } from 'astro';
import { SITE } from '../site';

// Classic /sitemap.xml endpoint pointing to @astrojs/sitemap's generated sitemap-0.xml,
// so crawlers checking either /sitemap.xml or /sitemap-index.xml get HTTP 200 valid XML.
export const GET: APIRoute = () => {
  const lastmod = new Date().toISOString();
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${SITE.url}/sitemap-0.xml</loc>
    <lastmod>${lastmod}</lastmod>
  </sitemap>
</sitemapindex>
`;
  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
