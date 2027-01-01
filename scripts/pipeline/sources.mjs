// Fetches candidate news items from public RSS feeds and real public
// reference context (official municipal pages + Catalan Wikipedia) so
// every article stays grounded in verified facts even on Gemini Free Tier.
import { XMLParser } from 'fast-xml-parser';
import { CONFIG, FEEDS } from './config.mjs';

const parser = new XMLParser({ ignoreAttributes: false, cdataPropName: false });

const stripHtml = (s = '') =>
  String(s)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

export async function fetchFeedItems() {
  const now = Date.now();
  const maxFuture = now + 35 * 864e5;
  const items = [];
  for (const feed of FEEDS) {
    const isAgenda = /agenda/i.test(feed.url);
    const maxAge = now - (isAgenda ? 30 : CONFIG.newsMaxAgeDays) * 864e5;
    try {
      const res = await fetch(feed.url, { headers: { 'user-agent': CONFIG.userAgent }, signal: AbortSignal.timeout(20000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const xml = parser.parse(await res.text());
      const raw = xml?.rss?.channel?.item ?? [];
      for (const it of Array.isArray(raw) ? raw : [raw]) {
        const date = it.pubDate ? new Date(it.pubDate) : new Date();
        if (Number.isNaN(date.getTime()) || date.getTime() < maxAge || date.getTime() > maxFuture) continue;
        const link =
          typeof it.link === 'string'
            ? it.link.trim()
            : typeof it.link?.['@_href'] === 'string'
              ? it.link['@_href'].trim()
              : String(it.guid?.['#text'] ?? it.guid ?? '').trim();
        if (!/^https?:\/\//.test(link)) continue;
        items.push({
          source: feed.name,
          title: stripHtml(it.title),
          link,
          date: date.toISOString(),
          summary: stripHtml(it.description).slice(0, 600),
        });
      }
      console.log(`  ✓ ${feed.name}: ${items.length} recent items so far`);
    } catch (err) {
      console.warn(`  ⚠ feed failed (${feed.name}): ${err.message}`);
    }
  }
  return items;
}

/** Extract clean readable text from an official article webpage. */
async function fetchPageExcerpt(url) {
  try {
    const res = await fetch(url, { headers: { 'user-agent': CONFIG.userAgent }, signal: AbortSignal.timeout(15000) });
    if (!res.ok) return '';
    const html = await res.text();
    const cleaned = html.replace(/<(?:nav|header|footer|aside)[^>]*>[\s\S]*?<\/(?:nav|header|footer|aside)>/gi, ' ');
    const main = cleaned.match(/<main[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? cleaned;
    return stripHtml(main).slice(0, 3200);
  } catch {
    return '';
  }
}

const LOCAL_WIKI_ALLOW = /sant feliu|gu[ií]xols|ardenya|cadiretes|s['’]agar[oó]|carrilet|gavarres|baix empord[àa]|costa brava|pedralta|sant elm|sant pol|porta ferrada|fortim|casino|salvament|vall d['’]aro|sant aman[çc]/i;
export const OTHER_TOWN_WIKI = /\b(girona|lloret|matar[oó]|barcelona|tossa|palam[oó]s|platja d['’]aro|santa cristina|palafrugell|begur|calonge|figueres|roses|blanes|llagostera|sant benet|corona d['’]arag[oó]|solidaritat catalana|catalunya|espanya)\b/i;
const CA_STOPWORDS = new Set(['amb', 'com', 'del', 'dels', 'des', 'els', 'les', 'per', 'pel', 'pels', 'que', 'una', 'uns', 'unes', 'dins', 'sobre', 'entre', 'guia', 'consells', 'història', 'historia', 'local', 'locals']);

/** Query Catalan Wikipedia for real encyclopedic background on a local topic. */
async function fetchWikipediaDocs(query, exactTitle = '') {
  const docs = [];
  try {
    let titles = [];
    if (exactTitle) {
      titles = [exactTitle];
    } else {
      const searchParams = new URLSearchParams({
        action: 'query',
        list: 'search',
        srsearch: `${query} "Sant Feliu de Guíxols"`,
        srlimit: '6',
        format: 'json',
      });
      const res = await fetch(`https://ca.wikipedia.org/w/api.php?${searchParams}`, {
        headers: { 'user-agent': CONFIG.userAgent },
        signal: AbortSignal.timeout(15000),
      });
      let hits = res.ok ? (await res.json())?.query?.search ?? [] : [];
      hits = hits.filter((h) => {
        const title = String(h.title || '').trim();
        return !OTHER_TOWN_WIKI.test(title) && LOCAL_WIKI_ALLOW.test(title);
      });
      if (!hits.length) {
        hits = [{ title: 'Sant Feliu de Guíxols' }];
      }
      titles = hits.slice(0, 2).map((h) => h.title);
    }
    const infoParams = new URLSearchParams({
      action: 'query',
      prop: 'extracts|info',
      exintro: '1',
      explaintext: '1',
      exchars: '2000',
      inprop: 'url',
      titles: titles.join('|'),
      format: 'json',
    });
    const res = await fetch(`https://ca.wikipedia.org/w/api.php?${infoParams}`, {
      headers: { 'user-agent': CONFIG.userAgent },
      signal: AbortSignal.timeout(15000),
    });
    if (res.ok) {
      const pages = Object.values((await res.json())?.query?.pages ?? {});
      for (const p of pages) {
        if (!p.fullurl || !p.extract) continue;
        if (OTHER_TOWN_WIKI.test(String(p.title || '').trim())) continue;
        docs.push({
          title: `${p.title} — Viquipèdia`,
          url: p.fullurl,
          excerpt: String(p.extract).trim().slice(0, 2000),
        });
      }
    }
  } catch (err) {
    console.warn(`  ⚠ wikipedia lookup failed: ${err.message}`);
  }
  return docs;
}

const OFFICIAL_BY_CATEGORY = {
  eat: [{ title: 'Turisme de Sant Feliu de Guíxols — Visit Guíxols', url: 'https://visitguixols.com/ca' }],
  stay: [{ title: 'Turisme de Sant Feliu de Guíxols — Visit Guíxols', url: 'https://visitguixols.com/ca' }],
  sea: [{ title: 'Turisme de Sant Feliu de Guíxols — Visit Guíxols', url: 'https://visitguixols.com/ca' }],
  guides: [{ title: 'Turisme de Sant Feliu de Guíxols — Visit Guíxols', url: 'https://visitguixols.com/ca' }],
  history: [
    { title: 'Museu d’Història de Sant Feliu de Guíxols', url: 'https://museu.guixols.cat/' },
    { title: 'Associació Ardenya, Patrimoni i Natura', url: 'https://ardenya.cat/' },
  ],
  routes: [
    { title: 'Ardenya-Cadiretes: rutes i natura — Natura Local', url: 'https://naturalocal.net/ca/destins/girona/ardenya-cadiretes' },
    { title: 'Guíxols Actiu — Turisme de Sant Feliu de Guíxols', url: 'https://visitguixols.com/ca/visitanos/actiu' },
    { title: 'Rutes de senderisme a Sant Feliu de Guíxols — Wikiloc', url: 'https://ca.wikiloc.com/rutes/senderisme/espanya/catalunya/sant-feliu-de-guixols' },
  ],
  events: [{ title: 'Agenda oficial — Ajuntament de Sant Feliu de Guíxols', url: 'https://www.guixols.cat/iniciweb/agenda' }],
  live: [{ title: 'Ajuntament de Sant Feliu de Guíxols', url: 'https://www.guixols.cat/' }],
  news: [{ title: 'Notícies oficials — Ajuntament de Sant Feliu de Guíxols', url: 'https://www.guixols.cat/noticies' }],
};

// Extra verified pages injected when a history/routes topic matches specific landmarks.
const TOPIC_REFERENCES = [
  { match: /ib[èe]r|fortim|indiget/i, title: 'Els ibers a Sant Feliu de Guíxols — Museu d’Història (PDF)', url: 'https://museu.guixols.cat/publicacions/files/IBERS_CAT.pdf', wiki: 'Punta dels Guíxols' },
  { match: /ardenya|megal[íi]t|puig gros/i, wiki: "Massís de l'Ardenya" },
  { match: /salvament/i, title: 'Caseta del Salvament Marítim — Patrimoni Cultural (Generalitat de Catalunya)', url: 'https://patrimoni.gencat.cat/ca/coleccio/caseta-del-salvament-maritim', wiki: 'El Salvament (Sant Feliu de Guíxols)' },
  { match: /carrilet/i, wiki: 'Línia Sant Feliu de Guíxols - Girona' },
  { match: /monestir|porta ferrada/i, wiki: 'Monestir de Sant Feliu de Guíxols' },
  { match: /casino|const[àa]ncia/i, wiki: 'Nou Casino de la Constància' },
  { match: /pedralta/i, wiki: 'Pedralta' },
];

/**
 * Gather verified public reference texts + URLs for a topic before Gemini writes.
 * @returns {Promise<{ title: string, url: string, excerpt: string }[]>}
 */
export async function gatherReferenceDocs({ topic, sourceItems = [] }) {
  const docs = [];
  for (const s of sourceItems.slice(0, 3)) {
    const excerpt = (await fetchPageExcerpt(s.link)) || s.summary;
    docs.push({ title: `${s.title} — ${s.source}`, url: s.link, excerpt });
  }
  if (docs.length === 0) {
    const raw = String(topic.evergreenTopic || topic.workingTitle || '');
    const matchedRefs = TOPIC_REFERENCES.filter((r) => r.match.test(raw));
    const pinnedWiki = matchedRefs.map((r) => r.wiki).filter(Boolean);
    const clean = raw
      .replace(/Sant Feliu de Guíxols|Sant Feliu/gi, '')
      .replace(/[:(),’'“”?!—–-]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !CA_STOPWORDS.has(w.toLowerCase()))
      .slice(0, 5)
      .join(' ');
    const wiki = await fetchWikipediaDocs(clean || 'Sant Feliu de Guíxols', pinnedWiki[0] || '');
    docs.push(...wiki);
    for (const ref of matchedRefs) {
      if (!ref.url) continue;
      const excerpt = ref.url.endsWith('.pdf') ? '' : await fetchPageExcerpt(ref.url);
      docs.push({ title: ref.title, url: ref.url, excerpt });
    }
    for (const official of OFFICIAL_BY_CATEGORY[topic.category] ?? []) {
      const shouldFetch = /visitguixols\.com|museu\.guixols\.cat|ardenya\.cat|naturalocal\.net/i.test(official.url);
      const excerpt = shouldFetch ? await fetchPageExcerpt(official.url) : '';
      docs.push({ ...official, excerpt });
    }
  }
  return docs;
}
