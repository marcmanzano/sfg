// Converts every .jpg/.jpeg/.png under public/images to a resized .webp and
// removes the original. Safe to run repeatedly.
import { readdir, unlink } from 'node:fs/promises';
import { join, extname } from 'node:path';
import sharp from 'sharp';

const ROOT = new URL('../public/images/', import.meta.url).pathname;
const MAX_WIDTH = { 'hero.jpg': 2000 };

async function walk(dir) {
  for (const ent of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, ent.name);
    if (ent.isDirectory()) await walk(p);
    else if (/\.(jpe?g|png)$/i.test(ent.name)) {
      const out = p.slice(0, -extname(p).length) + '.webp';
      await sharp(p)
        .resize({ width: MAX_WIDTH[ent.name] ?? 1400, withoutEnlargement: true })
        .webp({ quality: 78 })
        .toFile(out);
      await unlink(p);
      console.log('optimized', out.replace(ROOT, ''));
    }
  }
}

await walk(ROOT);
