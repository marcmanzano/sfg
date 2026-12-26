import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const LOCALES = ['ca', 'es', 'en', 'fr', 'de', 'nl-be', 'nl', 'it', 'ar', 'zh', 'ja'];
const HREFLANG = { ca: 'ca', es: 'es', en: 'en', fr: 'fr', de: 'de', 'nl-be': 'nl-BE', nl: 'nl-NL', it: 'it', ar: 'ar', zh: 'zh-Hans', ja: 'ja' };

export default defineConfig({
  site: 'https://ganxons.com',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    sitemap({
      filter: (page) => !page.endsWith('/404/'),
      i18n: {
        defaultLocale: 'ca',
        locales: Object.fromEntries(LOCALES.map((l) => [l, HREFLANG[l]])),
      },
      serialize(item) {
        item.lastmod = new Date().toISOString();
        const path = new URL(item.url).pathname;
        if (/^\/([a-z-]+)\/$/.test(path) || path === '/') {
          item.changefreq = 'daily';
          item.priority = 1.0;
        } else if (path.includes('/a/')) {
          item.changefreq = 'weekly';
          item.priority = 0.8;
        } else if (path.includes('/legal/')) {
          item.changefreq = 'monthly';
          item.priority = 0.3;
        } else if (path.endsWith('/authors/')) {
          item.changefreq = 'monthly';
          item.priority = 0.5;
        } else {
          item.changefreq = 'daily';
          item.priority = 0.85;
        }
        return item;
      },
    }),
  ],
});
