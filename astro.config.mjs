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
      i18n: {
        defaultLocale: 'ca',
        locales: Object.fromEntries(LOCALES.map((l) => [l, HREFLANG[l]])),
      },
    }),
  ],
});
