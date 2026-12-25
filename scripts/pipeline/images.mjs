// Finds a freely licensed photo on Wikimedia Commons for an article and
// stores it locally as WebP with proper attribution. Falls back to the
// category illustration when nothing suitable is found.
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';
import { CONFIG, IMAGES_DIR } from './config.mjs';

const API = 'https://commons.wikimedia.org/w/api.php';
const ALLOWED_LICENSES = /^(cc0|public domain|pd|cc by(-sa)? [1-4]\.0|cc by(-sa)? 2\.5|cc by(-sa)? 2\.0)/i;

const stripHtml = (s = '') => String(s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

async function search(query) {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    generator: 'search',
    gsrnamespace: '6',
    gsrsearch: `${query} filetype:bitmap`,
    gsrlimit: '15',
    prop: 'imageinfo',
    iiprop: 'url|size|mime|extmetadata',
    iiurlwidth: '1600',
    origin: '*',
  });
  const res = await fetch(`${API}?${params}`, { headers: { 'user-agent': CONFIG.userAgent }, signal: AbortSignal.timeout(20000) });
  if (!res.ok) return [];
  const data = await res.json();
  return Object.values(data?.query?.pages ?? {})
    .sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
    .map((p) => ({ title: p.title, info: p.imageinfo?.[0] }))
    .filter((p) => p.info);
}

/**
 * @returns {Promise<{ image: string, imageCredit?: string, imageCreditUrl?: string }>}
 */
export async function findImage({ slug, queries, category, usedImages }) {
  try {
    for (const q of queries.filter(Boolean)) {
      const results = await search(q);
      for (const { title, info } of results) {
        if (usedImages.has(title)) continue;
        if (info.mime !== 'image/jpeg') continue;
        if (info.width < 1200 || info.width < info.height * 1.2) continue;
        const meta = info.extmetadata ?? {};
        const license = stripHtml(meta.LicenseShortName?.value);
        if (!ALLOWED_LICENSES.test(license)) continue;
        const artist = stripHtml(meta.Artist?.value) || 'Wikimedia Commons';

        const imgRes = await fetch(info.thumburl ?? info.url, { headers: { 'user-agent': CONFIG.userAgent }, signal: AbortSignal.timeout(30000) });
        if (!imgRes.ok) continue;
        const buffer = Buffer.from(await imgRes.arrayBuffer());
        await mkdir(IMAGES_DIR, { recursive: true });
        await sharp(buffer).resize({ width: 1400, withoutEnlargement: true }).webp({ quality: 78 }).toFile(`${IMAGES_DIR}/${slug}.webp`);
        usedImages.add(title);
        return {
          image: `/images/articles/${slug}.webp`,
          imageCredit: `${artist.slice(0, 80)} · ${license} · Wikimedia Commons`,
          imageCreditUrl: info.descriptionurl,
        };
      }
    }
  } catch (err) {
    console.warn(`  ⚠ image search failed: ${err.message}`);
  }
  return { image: `/images/categories/${category}.webp` };
}
