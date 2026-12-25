// Downloads the curated real photos of Sant Feliu de Guíxols used for the
// homepage hero and the category headers, from Wikimedia Commons (free
// licences), and records author + licence in src/data/photos.json so every
// photo is credited on the site.
//
// Every file below was checked by hand: it belongs to the Commons category
// tree "Sant Feliu de Guíxols" and shows the place named in its title.
// To change a photo, edit SITE_PHOTOS and run: npm run site-photos
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const ROOT = new URL('../', import.meta.url).pathname;
const UA = 'GanxonsBot/1.0 (+https://ganxons.com; hola@ganxons.com)';

/** key → { file on Commons, output path, width, what it shows (ca) } */
export const SITE_PHOTOS = {
  hero: { file: 'Sant Feliu de Guíxols Strand 1.JPG', out: 'images/hero.webp', width: 2000, caption: 'Passeig del Mar i platja de Sant Feliu de Guíxols' },
  eat: { file: 'Plaça del Mercat de Sant Feliu de Guíxols.jpg', out: 'images/categories/eat.webp', width: 1400, caption: 'Mercat a la plaça del Mercat' },
  events: { file: 'Sant Antoni Abat al Passeig de Sant Feliu.JPG', out: 'images/categories/events.webp', width: 1400, caption: 'Festa de Sant Antoni Abat al Passeig del Mar' },
  stay: { file: 'Platja de Sant Pol - panoramio.jpg', out: 'images/categories/stay.webp', width: 1400, caption: 'Platja de Sant Pol' },
  sea: { file: '169 Cala del Vigatà i Sant Elm (Sant Feliu de Guíxols).JPG', out: 'images/categories/sea.webp', width: 1400, caption: 'Cala del Vigatà i turó de Sant Elm' },
  live: { file: 'SFG.passeig.guixols.jpg', out: 'images/categories/live.webp', width: 1400, caption: 'Passeig del Mar i Casino La Constància' },
  guides: { file: 'MONESTIR DE SANT FELIU DE GUÍXOLS.JPG', out: 'images/categories/guides.webp', width: 1400, caption: 'Monestir de Sant Feliu de Guíxols i la Porta Ferrada' },
  history: { file: '181 Edifici del Salvament, dalt del Fortim (Sant Feliu de Guíxols).jpg', out: 'images/categories/history.webp', width: 1400, caption: 'El Fortim (punta dels Guíxols) i l’edifici del Salvament Marítim' },
  routes: { file: 'Pel Camí de Ronda.jpg', out: 'images/categories/routes.webp', width: 1400, caption: 'Camí de Ronda de Sant Feliu de Guíxols' },
  news: { file: 'Sant Feliu de Guíxols - Ajuntament 1.jpg', out: 'images/categories/news.webp', width: 1400, caption: 'Ajuntament de Sant Feliu de Guíxols' },
};

const strip = (s = '') => String(s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

async function info(file) {
  const params = new URLSearchParams({
    action: 'query', format: 'json', prop: 'imageinfo', titles: `File:${file}`,
    iiprop: 'url|extmetadata', iiurlwidth: '2400',
  });
  const res = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`, { headers: { 'user-agent': UA } });
  const page = Object.values((await res.json()).query.pages)[0];
  const ii = page.imageinfo?.[0];
  if (!ii) throw new Error(`Not found on Commons: ${file}`);
  const m = ii.extmetadata ?? {};
  return {
    src: ii.thumburl ?? ii.url,
    author: strip(m.Artist?.value) || 'Wikimedia Commons',
    license: strip(m.LicenseShortName?.value),
    licenseUrl: strip(m.LicenseUrl?.value) || undefined,
    url: ii.descriptionurl,
  };
}

const out = {};
for (const [key, p] of Object.entries(SITE_PHOTOS)) {
  const i = await info(p.file);
  const buf = Buffer.from(await (await fetch(i.src, { headers: { 'user-agent': UA } })).arrayBuffer());
  await mkdir(`${ROOT}public/${p.out.replace(/\/[^/]+$/, '')}`, { recursive: true });
  await sharp(buf).rotate().resize({ width: p.width, withoutEnlargement: true }).webp({ quality: 80 }).toFile(`${ROOT}public/${p.out}`);
  out[key] = { image: `/${p.out}`, caption: p.caption, author: i.author.slice(0, 80), license: i.license, licenseUrl: i.licenseUrl, url: i.url };
  console.log(`✓ ${key}: ${p.file} — ${i.author} (${i.license})`);
}
await writeFile(`${ROOT}src/data/photos.json`, JSON.stringify(out, null, 2) + '\n');
console.log('→ src/data/photos.json');
