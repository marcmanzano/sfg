// Finds a REAL, freely licensed photo of Sant Feliu de Guíxols on Wikimedia
// Commons for an article and stores it locally as WebP with attribution.
//
// Only files inside the Commons category tree "Sant Feliu de Guíxols" are
// accepted (deepcat search), so photos always show the actual town. Nothing
// is ever generated with AI. If no suitable photo exists, the article uses the
// curated real photo of its category (src/data/photos.json).
import { mkdir, readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { CONFIG, IMAGES_DIR, ROOT } from './config.mjs';

const API = 'https://commons.wikimedia.org/w/api.php';
const ALLOWED_LICENSES = /^(cc0|public domain|pd|cc by(-sa)? [1-4]\.0|cc by(-sa)? 2\.5|cc by(-sa)? 2\.0)/i;
// Places just outside the municipality that live in the same Commons tree,
// and photos of identifiable people (press conferences, portraits).
const EXCLUDE = /s'?agar[oó]|gavina|platja d'aro|roda de premsa|regidor|alcald|director|gerent|presentaci|retrat|portrait/i;

const ALLOWED_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const CATEGORY_FALLBACK_QUERIES = {
  eat: ['mercat', 'Passeig del Mar'],
  events: ['Monestir', 'Passeig del Mar'],
  stay: ['Sant Pol', 'badia'],
  sea: ['cala', 'Sant Elm'],
  routes: ['Camí de Ronda', 'Ardenya'],
  history: ['Monestir', 'Fortim'],
  live: ['Ajuntament', 'Rambla'],
  guides: ['Passeig del Mar', 'port'],
  news: ['Ajuntament', 'Sant Feliu'],
};

const stripHtml = (s = '') =>
  String(s)
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

async function search(terms) {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    generator: 'search',
    gsrnamespace: '6',
    gsrsearch: `deepcat:"Sant Feliu de Guíxols" ${terms} filetype:bitmap`,
    gsrlimit: '20',
    prop: 'imageinfo',
    iiprop: 'url|size|mime|extmetadata',
    iiurlwidth: '1600',
  });
  const res = await fetch(`${API}?${params}`, { headers: { 'user-agent': CONFIG.userAgent }, signal: AbortSignal.timeout(20000) });
  if (!res.ok) return [];
  const data = await res.json();
  return Object.values(data?.query?.pages ?? {})
    .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
    .map((p) => ({ title: p.title, info: p.imageinfo?.[0] }))
    .filter((p) => p.info);
}

let sitePhotos;
async function categoryPhoto(category) {
  sitePhotos ??= JSON.parse(await readFile(`${ROOT}src/data/photos.json`, 'utf8'));
  const p = sitePhotos[category] ?? sitePhotos.hero;
  return {
    image: p.image,
    imageCredit: `${p.caption} · ${p.author} · ${p.license} · Wikimedia Commons`,
    imageCreditUrl: p.url,
  };
}

/**
 * @param {{ slug: string, queries: string[], category: string, usedImages: Set<string> }} o
 * @returns {Promise<{ image: string, imageCredit: string, imageCreditUrl: string }>}
 */
export async function findImage({ slug, queries, category, usedImages }) {
  try {
    sitePhotos ??= JSON.parse(await readFile(`${ROOT}src/data/photos.json`, 'utf8'));
    const siteUrls = new Set(Object.values(sitePhotos).map((p) => p.url));
    const searchPool = [...new Set([...queries, ...(CATEGORY_FALLBACK_QUERIES[category] ?? []), 'Sant Feliu de Guíxols'].filter(Boolean))];
    for (const q of searchPool) {
      const results = await search(q);
      for (const { title, info } of results) {
        if (usedImages.has(title) || EXCLUDE.test(title) || siteUrls.has(info.descriptionurl)) continue;
        if (!ALLOWED_MIMES.has(info.mime)) continue;
        if (info.width < 1200 || info.width < info.height * 1.2) continue;
        const meta = info.extmetadata ?? {};
        const license = stripHtml(meta.LicenseShortName?.value);
        if (!ALLOWED_LICENSES.test(license)) continue;
        const artist = stripHtml(meta.Artist?.value) || 'Wikimedia Commons';

        const imgRes = await fetch(info.thumburl ?? info.url, { headers: { 'user-agent': CONFIG.userAgent }, signal: AbortSignal.timeout(30000) });
        if (!imgRes.ok) continue;
        const buffer = Buffer.from(await imgRes.arrayBuffer());
        await mkdir(IMAGES_DIR, { recursive: true });
        await sharp(buffer).rotate().resize({ width: 1400, withoutEnlargement: true }).webp({ quality: 78 }).toFile(`${IMAGES_DIR}/${slug}.webp`);
        usedImages.add(title);
        const what = title.replace(/^File:/, '').replace(/\.[a-z]+$/i, '');
        return {
          image: `/images/articles/${slug}.webp`,
          imageCredit: `${what} · ${artist.slice(0, 80)} · ${license} · Wikimedia Commons`,
          imageCreditUrl: info.descriptionurl,
        };
      }
    }
  } catch (err) {
    console.warn(`  ⚠ image search failed: ${err.message}`);
  }
  return categoryPhoto(category);
}
