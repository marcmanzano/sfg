import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { LOCALES, LOCALE_META, type Locale } from '../../i18n/locales';
import { t } from '../../i18n/ui';
import { getArticles, paths } from '../../lib/content';
import { SITE } from '../../site';

export function getStaticPaths() {
  return LOCALES.map((lang) => ({ params: { lang } }));
}

export async function GET(context: APIContext) {
  const locale = context.params.lang as Locale;
  const ui = t(locale);
  const articles = (await getArticles(locale)).filter((a) => !a.isFallback).slice(0, 50);
  return rss({
    title: `${SITE.name} — ${ui.tagline}`,
    description: ui.metaDescription,
    site: context.site ?? SITE.url,
    customData: `<language>${LOCALE_META[locale].hreflang}</language>`,
    items: articles.map((a) => ({
      title: a.entry.data.title,
      description: a.entry.data.description,
      pubDate: a.entry.data.date,
      link: paths.article(locale, a.slug),
      categories: [ui.nav[a.entry.data.category]],
    })),
  });
}
