import { getCollection, type CollectionEntry } from 'astro:content';
import { LOCALES, LOCALE_META, type Locale } from '../i18n/locales';
import type { Category } from '../i18n/ui';

export type ArticleEntry = CollectionEntry<'articles'>;
export type PageEntry = CollectionEntry<'pages'>;

export interface LocalizedArticle {
  slug: string;
  /** Locale of the content actually shown. */
  lang: Locale;
  /** True when the requested locale has no translation yet. */
  isFallback: boolean;
  entry: ArticleEntry;
}

/** Order in which we fall back when a translation is missing. */
function fallbackChain(locale: Locale): Locale[] {
  return Array.from(new Set<Locale>([locale, 'en', 'es', 'ca']));
}

function splitId(id: string): { lang: Locale; slug: string } | null {
  const [lang, ...rest] = id.split('/');
  if (!(LOCALES as readonly string[]).includes(lang) || rest.length === 0) return null;
  return { lang: lang as Locale, slug: rest.join('/') };
}

let cache: Map<string, Map<Locale, ArticleEntry>> | null = null;

async function articleIndex() {
  if (cache) return cache;
  const all = await getCollection({ name: 'articles' });
  const index = new Map<string, Map<Locale, ArticleEntry>>();
  for (const entry of all) {
    const parts = splitId(entry.id);
    if (!parts) continue;
    if (!index.has(parts.slug)) index.set(parts.slug, new Map());
    index.get(parts.slug)!.set(parts.lang, entry);
  }
  cache = index;
  return index;
}

/** Every article slug, resolved to the best available language for `locale`. */
export async function getArticles(locale: Locale): Promise<LocalizedArticle[]> {
  const index = await articleIndex();
  const out: LocalizedArticle[] = [];
  for (const [slug, versions] of index) {
    const lang = fallbackChain(locale).find((l) => versions.has(l)) ?? versions.keys().next().value!;
    out.push({ slug, lang, isFallback: lang !== locale, entry: versions.get(lang)! });
  }
  return out.sort((a, b) => b.entry.data.date.getTime() - a.entry.data.date.getTime());
}

export async function getArticleSlugs(): Promise<string[]> {
  return [...(await articleIndex()).keys()];
}

export async function getArticle(locale: Locale, slug: string): Promise<LocalizedArticle | undefined> {
  return (await getArticles(locale)).find((a) => a.slug === slug);
}

export async function getByCategory(locale: Locale, category: Category) {
  return (await getArticles(locale)).filter((a) => a.entry.data.category === category);
}

export async function getPage(locale: Locale, page: string): Promise<{ entry: PageEntry; lang: Locale } | undefined> {
  const pages = await getCollection({ name: 'pages' });
  for (const lang of fallbackChain(locale)) {
    const entry = pages.find((p) => p.id === `${lang}/${page}`);
    if (entry) return { entry, lang };
  }
  return undefined;
}

export function readingMinutes(body: string | undefined, locale: Locale): number {
  const text = body ?? '';
  if (locale === 'zh' || locale === 'ja') {
    return Math.max(1, Math.round(text.replace(/\s/g, '').length / 500));
  }
  return Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 220));
}

export function formatDate(date: Date, locale: Locale, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) {
  return new Intl.DateTimeFormat(LOCALE_META[locale].intl, { timeZone: 'Europe/Madrid', ...opts }).format(date);
}

export function formatCompactShortDate(iso: string, intl: string): string {
  const raw = new Intl.DateTimeFormat(intl, { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));
  return intl.startsWith('ca') ? raw.replace(/\s+(?:de\s+|d[’'])/i, ' ').replace(/\.$/, '') : raw;
}

export const paths = {
  home: (l: Locale) => `/${l}/`,
  category: (l: Locale, c: Category) => `/${l}/${c}/`,
  article: (l: Locale, slug: string) => `/${l}/a/${slug}/`,
  authors: (l: Locale) => `/${l}/authors/`,
  page: (l: Locale, page: string) => `/${l}/legal/${page}/`,
  rss: (l: Locale) => `/${l}/rss.xml`,
  rssPage: (l: Locale) => `/${l}/rss/`,
};

/** Resolve an image path from frontmatter to a URL usable in <img src>. */
export function imageUrl(src: string): string {
  if (/^https?:\/\//.test(src)) return src;
  return src.startsWith('/') ? src : `/${src}`;
}
