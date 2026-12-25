// Fetches candidate news items from public RSS feeds.
import { XMLParser } from 'fast-xml-parser';
import { CONFIG, FEEDS } from './config.mjs';

const parser = new XMLParser({ ignoreAttributes: false, cdataPropName: false });

const stripHtml = (s = '') =>
  String(s)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

export async function fetchFeedItems() {
  const maxAge = Date.now() - CONFIG.newsMaxAgeDays * 864e5;
  const items = [];
  for (const feed of FEEDS) {
    try {
      const res = await fetch(feed.url, { headers: { 'user-agent': CONFIG.userAgent }, signal: AbortSignal.timeout(20000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const xml = parser.parse(await res.text());
      const raw = xml?.rss?.channel?.item ?? [];
      for (const it of Array.isArray(raw) ? raw : [raw]) {
        const date = it.pubDate ? new Date(it.pubDate) : new Date();
        if (Number.isNaN(date.getTime()) || date.getTime() < maxAge) continue;
        items.push({
          source: feed.name,
          title: stripHtml(it.title),
          link: typeof it.link === 'string' ? it.link.trim() : it.guid?.['#text'] ?? '',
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
