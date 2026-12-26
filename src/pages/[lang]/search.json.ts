import type { APIContext } from 'astro';
import { LOCALES, type Locale } from '../../i18n/locales';
import { t } from '../../i18n/ui';
import { formatDate, getArticles, imageUrl, paths } from '../../lib/content';

export function getStaticPaths() {
  return LOCALES.map((lang) => ({ params: { lang } }));
}

function stripMarkdown(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_~>|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function GET(context: APIContext) {
  const locale = context.params.lang as Locale;
  const ui = t(locale);
  const articles = await getArticles(locale);

  const items = articles.map((a) => ({
    url: paths.article(locale, a.slug),
    title: a.entry.data.title,
    description: a.entry.data.description,
    category: a.entry.data.category,
    categoryLabel: ui.nav[a.entry.data.category],
    date: formatDate(a.entry.data.date, locale),
    image: imageUrl(a.entry.data.image),
    tags: a.entry.data.tags ?? [],
    text: stripMarkdown(a.entry.body ?? '').slice(0, 1400),
  }));

  return new Response(JSON.stringify(items), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
