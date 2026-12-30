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
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();

function extractLink(val) {
  if (!val) return '';
  if (typeof val === 'string') return val.trim();
  if (Array.isArray(val)) return extractLink(val[0]);
  if (typeof val === 'object') return String(val['#text'] ?? val['@_href'] ?? '').trim();
  return '';
}

export async function fetchFeedItems() {
  const items = [];
  for (const feed of FEEDS) {
    const windowDays = feed.url.includes('agenda') ? Math.max(CONFIG.newsMaxAgeDays, 30) : CONFIG.newsMaxAgeDays;
    const maxAge = Date.now() - windowDays * 864e5;
    try {
      const res = await fetch(feed.url, { headers: { 'user-agent': CONFIG.userAgent }, signal: AbortSignal.timeout(20000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const xml = parser.parse(await res.text());
      const raw = xml?.rss?.channel?.item ?? xml?.feed?.entry ?? [];
      for (const it of Array.isArray(raw) ? raw : [raw]) {
        const pubRaw = it.pubDate ?? it.updated ?? it.published;
        const date = pubRaw ? new Date(pubRaw) : new Date();
        if (Number.isNaN(date.getTime()) || date.getTime() < maxAge) continue;
        const link = extractLink(it.link) || extractLink(it.guid);
        if (!/^https?:\/\//.test(link)) continue;
        items.push({
          source: feed.name,
          title: stripHtml(it.title),
          link,
          date: date.toISOString(),
          summary: stripHtml(it.description ?? it.summary ?? '').slice(0, 600),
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
async function fetchPageExcerpt(url, maxChars = 3200) {
  try {
    const res = await fetch(url, { headers: { 'user-agent': CONFIG.userAgent }, signal: AbortSignal.timeout(15000) });
    if (!res.ok) return '';
    const html = await res.text();
    const main = html.match(/<(?:main|article)[^>]*>([\s\S]*?)<\/(?:main|article)>/i)?.[1] ?? html;
    return stripHtml(main).slice(0, maxChars);
  } catch {
    return '';
  }
}

const LOCAL_WIKI_ALLOW = /sant feliu|gu[ií]xols|ardenya|cadiretes|s['’]agar[oó]|carrilet|gavarres|baix empord[àa]|costa brava|pedralta|sant elm|sant pol|porta ferrada|fortim|casino|salvament|monestir|thyssen|joguina|vilartagues/i;
const OTHER_TOWN_WIKI = /^(girona|lloret de mar|matar[oó]|barcelona|tossa de mar|palam[oó]s|platja d['’]aro|castell-platja d['’]aro|santa cristina d['’]aro|palafrugell|begur|calonge|figueres|roses|blanes|catalunya|espanya|corona d['’]arag[oó])$/i;
const CA_STOPWORDS = new Set(['amb', 'com', 'del', 'dels', 'des', 'els', 'les', 'per', 'pel', 'pels', 'que', 'una', 'uns', 'unes', 'dins', 'sobre', 'entre', 'guia', 'consells', 'història', 'historia', 'local', 'locals']);

/** Query Catalan Wikipedia for real encyclopedic background on a local topic. */
async function fetchWikipediaDocs(query) {
  const docs = [];
  try {
    const searchParams = new URLSearchParams({
      action: 'query',
      list: 'search',
      srsearch: `${query} "Sant Feliu de Guíxols"`,
      srlimit: '5',
      format: 'json',
    });
    let res = await fetch(`https://ca.wikipedia.org/w/api.php?${searchParams}`, {
      headers: { 'user-agent': CONFIG.userAgent },
      signal: AbortSignal.timeout(15000),
    });
    let hits = res.ok ? (await res.json())?.query?.search ?? [] : [];
    hits = hits.filter((h) => {
      const title = String(h.title || '').trim();
      return !OTHER_TOWN_WIKI.test(title) && LOCAL_WIKI_ALLOW.test(title);
    });
    if (!hits.length) {
      // Fall back to the main town entry so every guide has verified municipal context.
      hits = [{ title: 'Sant Feliu de Guíxols' }];
    }
    const titles = hits.slice(0, 2).map((h) => h.title);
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
    res = await fetch(`https://ca.wikipedia.org/w/api.php?${infoParams}`, {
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
    const wiki = await fetchWikipediaDocs(pinnedWiki[0] || clean || 'Sant Feliu de Guíxols');
    docs.push(...wiki);
    for (const ref of matchedRefs) {
      if (!ref.url) continue;
      const excerpt = ref.url.endsWith('.pdf') ? '' : await fetchPageExcerpt(ref.url);
      docs.push({ title: ref.title, url: ref.url, excerpt });
    }
    for (const official of OFFICIAL_BY_CATEGORY[topic.category] ?? []) {
      const skipScrape = official.url.includes('wikiloc.com');
      const excerpt = skipScrape ? '' : await fetchPageExcerpt(official.url, 1800);
      docs.push({ ...official, excerpt });
    }
  }
  return docs;
}
