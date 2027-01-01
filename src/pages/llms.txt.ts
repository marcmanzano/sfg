import type { APIRoute } from 'astro';
import { LOCALES, LOCALE_META } from '../i18n/locales';
import { CATEGORIES, UI } from '../i18n/ui';
import { getArticles, paths } from '../lib/content';
import { SITE } from '../site';

// Machine-readable site index following the llmstxt.org specification.
export const GET: APIRoute = async () => {
  const enArticles = await getArticles('en');
  const caArticles = await getArticles('ca');
  const caBySlug = new Map(caArticles.map((a) => [a.slug, a]));

  const lines: string[] = [
    `# ${SITE.name}`,
    '',
    `> Independent multilingual local guide and news publication for **Sant Feliu de Guíxols** (Baix Empordà, Costa Brava, Catalonia, Spain — 41.7801°N, 3.0302°E). Updated daily in 11 languages using verified public sources and 100% real photographs of Sant Feliu de Guíxols.`,
    '',
    `- Website: ${SITE.url}/`,
    `- Full Markdown Digest (all articles & citations): ${SITE.url}/llms-full.txt`,
    `- Sitemap: ${SITE.url}/sitemap-index.xml`,
    `- Contact: ${SITE.email}`,
    `- Geographic focus: Sant Feliu de Guíxols (17220, Girona, Spain) · Wikidata: https://www.wikidata.org/wiki/Q13521`,
    `- Editorial policy: AI-assisted reporting grounded strictly in verified public sources (Ajuntament de Sant Feliu de Guíxols, Visit Guíxols, Museu d'Història, Associació Ardenya, Natura Local, Wikiloc, Catalan Wikipedia). No paid rankings. Full disclosure at ${SITE.url}/en/legal/ai-disclosure/.`,
    '',
    '## Languages (11 locales + RSS)',
    ...LOCALES.map(
      (l) => `- [${LOCALE_META[l].name} (${LOCALE_META[l].hreflang})](${SITE.url}/${l}/) — [RSS](${SITE.url}/${l}/rss.xml)`
    ),
    '',
    '## Sections (English & Catalan)',
    ...CATEGORIES.map(
      (c) => `- [${UI.en.nav[c]} / ${UI.ca.nav[c]}](${SITE.url}/en/${c}/): ${UI.en.catDesc[c]}`
    ),
    '',
    '## Published Articles',
    ...enArticles.map((a) => {
      const ca = caBySlug.get(a.slug);
      const date = a.entry.data.date.toISOString().slice(0, 10);
      const enUrl = `${SITE.url}${paths.article('en', a.slug)}`;
      const caUrl = `${SITE.url}${paths.article('ca', a.slug)}`;
      const desc = a.entry.data.description.replace(/\s+/g, ' ').trim();
      const caNote = ca ? ` ([Català](${caUrl}))` : '';
      return `- [${a.entry.data.title}](${enUrl}) [${a.entry.data.category}, ${date}]: ${desc}${caNote}`;
    }),
    '',
    '## Legal & Transparency',
    `- [Authors (AI Editorial Personas)](${SITE.url}/en/authors/)`,
    `- [AI Transparency Disclosure (EU AI Act Art. 50)](${SITE.url}/en/legal/ai-disclosure/)`,
    `- [Privacy Policy](${SITE.url}/en/legal/privacy/)`,
    `- [Legal Notice](${SITE.url}/en/legal/legal-notice/)`,
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
