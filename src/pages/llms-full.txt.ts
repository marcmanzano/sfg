import type { APIRoute } from 'astro';
import { getArticles, paths } from '../lib/content';
import { SITE } from '../site';

// Full markdown digest of all published articles with verified sources for LLM ingestion.
export const GET: APIRoute = async () => {
  const enArticles = await getArticles('en');
  const caArticles = await getArticles('ca');
  const caBySlug = new Map(caArticles.map((a) => [a.slug, a]));

  const parts: string[] = [
    `# ${SITE.name} — Full Knowledge Digest (Sant Feliu de Guíxols)`,
    '',
    `> Source: ${SITE.url} · Location: Sant Feliu de Guíxols, Baix Empordà, Costa Brava, Spain (41.7801, 3.0302) · Wikidata: https://www.wikidata.org/wiki/Q13521`,
    `> Generated: ${new Date().toISOString()} · Total articles: ${enArticles.length} (available in 11 languages: ca, es, en, fr, de, nl-be, nl, it, ar, zh, ja)`,
    '',
  ];

  for (const a of enArticles) {
    const ca = caBySlug.get(a.slug);
    const { data, body } = a.entry;
    const enUrl = `${SITE.url}${paths.article('en', a.slug)}`;
    const caUrl = `${SITE.url}${paths.article('ca', a.slug)}`;
    const esUrl = `${SITE.url}${paths.article('es', a.slug)}`;

    parts.push('---', '');
    parts.push(`## ${data.title}`);
    parts.push('');
    parts.push(`- URL (EN): ${enUrl}`);
    if (ca) parts.push(`- URL (CA): ${caUrl}`);
    parts.push(`- URL (ES): ${esUrl}`);
    parts.push(`- Category: ${data.category}`);
    parts.push(`- Published: ${data.date.toISOString().slice(0, 10)}`);
    parts.push(`- Summary: ${data.description.replace(/\s+/g, ' ').trim()}`);
    if (data.tags?.length) parts.push(`- Tags: ${data.tags.join(', ')}`);
    if (data.sources?.length) {
      parts.push('- Verified Sources:');
      for (const s of data.sources) {
        parts.push(`  - ${s.title}: ${s.url}`);
      }
    }
    parts.push('', body.trim(), '');
  }

  return new Response(parts.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
