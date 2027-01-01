#!/usr/bin/env node
// Zero-dependency content and repository integrity check.
// Runs locally without node_modules and in CI before build/commit.

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('../', import.meta.url).pathname;
const LOCALES = ['ca', 'es', 'en', 'fr', 'de', 'nl-be', 'nl', 'it', 'ar', 'zh', 'ja'];
const CATEGORIES = new Set(['eat', 'events', 'stay', 'sea', 'routes', 'history', 'live', 'guides', 'news']);
const AUTHORS = new Set(['martina', 'jordi', 'laia', 'nil']);

const FOREIGN_SCRIPT_RE = /[\u0400-\u04FF\u0590-\u05FF\u0900-\u097F\u0E00-\u0E7F\u1100-\u11FF\u3130-\u318F\uAC00-\uD7AF]/;
const ARABIC_SCRIPT_RE = /[\u0600-\u06FF]/;
const CJK_IDEOGRAPH_RE = /[\u4E00-\u9FFF]/;
const JAPANESE_KANA_RE = /[\u3040-\u30FF]/;
const GROUNDING_REDIRECT = /vertexaisearch|grounding-api-redirect/i;
const OTHER_TOWN_WIKI = /wikipedia\.org\/wiki\/(?!.*(?:Sant_Feliu|Gu%C3%ADxols|Guixols|Autoritat_Territorial))(?:[^#\s]*(?:Girona|Lloret|Matar|Catedral_de_Girona|Corona_d|Sant_Benet|Llagostera|Solidaritat_Catalana))/i;

function hasUnexpectedScript(text, locale) {
  const s = String(text ?? '');
  if (!s) return false;
  if (FOREIGN_SCRIPT_RE.test(s)) return true;
  if (locale !== 'ar' && ARABIC_SCRIPT_RE.test(s)) return true;
  if (locale !== 'zh' && locale !== 'ja' && CJK_IDEOGRAPH_RE.test(s)) return true;
  if (locale !== 'ja' && JAPANESE_KANA_RE.test(s)) return true;
  return false;
}

function parseFrontmatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!m) return null;
  return { fm: m[1], body: m[2].trim() };
}

function getField(fm, key) {
  const m = fm.match(new RegExp(`^${key}:\\s*(?:>-?\\s*\\n\\s*)?(.+)$`, 'm'));
  if (!m) return '';
  return m[1].trim().replace(/^['"]|['"]$/g, '');
}

const errors = [];
const fail = (msg) => errors.push(msg);

// 1. Validate photos.json
try {
  const photos = JSON.parse(readFileSync(join(ROOT, 'src/data/photos.json'), 'utf8'));
  for (const key of ['hero', ...CATEGORIES]) {
    const p = photos[key];
    if (!p?.image || !p?.author || !p?.license || !p?.url) {
      fail(`photos.json: incomplete entry for "${key}"`);
      continue;
    }
    const localImg = join(ROOT, 'public', p.image.split('?')[0].replace(/^\//, ''));
    if (!existsSync(localImg)) fail(`photos.json: missing image file ${p.image}`);
  }
} catch (err) {
  fail(`photos.json: ${err.message}`);
}

// 2. Validate state.json
try {
  const state = JSON.parse(readFileSync(join(ROOT, 'data/state.json'), 'utf8'));
  if (!Array.isArray(state.seenLinks) || !Array.isArray(state.usedImages) || !Array.isArray(state.evergreenDone)) {
    fail('data/state.json: missing required arrays');
  }
} catch (err) {
  fail(`data/state.json: ${err.message}`);
}

// 3. Validate all articles across all 11 locales
const articlesBase = join(ROOT, 'src/content/articles');
const caFiles = readdirSync(join(articlesBase, 'ca')).filter((f) => f.endsWith('.md')).sort();

for (const file of caFiles) {
  const caPath = join(articlesBase, 'ca', file);
  const caRaw = readFileSync(caPath, 'utf8');
  const caParsed = parseFrontmatter(caRaw);
  if (!caParsed) {
    fail(`ca/${file}: invalid YAML frontmatter delimiter`);
    continue;
  }
  const cat = getField(caParsed.fm, 'category');
  const author = getField(caParsed.fm, 'author');
  const image = getField(caParsed.fm, 'image');
  if (!CATEGORIES.has(cat)) fail(`ca/${file}: invalid category "${cat}"`);
  if (!AUTHORS.has(author)) fail(`ca/${file}: invalid author "${author}"`);
  if (!image) {
    fail(`ca/${file}: missing image`);
  } else if (!/^https?:\/\//.test(image)) {
    const imgFile = join(ROOT, 'public', image.split('?')[0].replace(/^\//, ''));
    if (!existsSync(imgFile)) fail(`ca/${file}: missing image file ${image}`);
  }
  if (file !== 'que-es-ganxons-i-com-funciona.md' && !/^\s*url:\s*(?:>-?\s*\r?\n\s*)?['"]?https?:\/\//m.test(caParsed.fm)) {
    fail(`ca/${file}: missing verified source URL`);
  }
  if (GROUNDING_REDIRECT.test(caRaw)) fail(`ca/${file}: contains grounding redirect URL`);
  if (OTHER_TOWN_WIKI.test(caRaw)) fail(`ca/${file}: contains non-local Wikipedia URL`);

  for (const locale of LOCALES) {
    const p = join(articlesBase, locale, file);
    if (!existsSync(p)) {
      fail(`${locale}/${file}: missing translation`);
      continue;
    }
    const raw = readFileSync(p, 'utf8');
    const parsed = parseFrontmatter(raw);
    if (!parsed) {
      fail(`${locale}/${file}: invalid frontmatter`);
      continue;
    }
    const title = getField(parsed.fm, 'title');
    const desc = getField(parsed.fm, 'description');
    const alt = getField(parsed.fm, 'imageAlt');
    if (!title || !parsed.body) fail(`${locale}/${file}: empty title or body`);
    if (hasUnexpectedScript(`${title}\n${desc}\n${alt}\n${parsed.body}`, locale)) {
      fail(`${locale}/${file}: unexpected foreign script characters`);
    }
    if (OTHER_TOWN_WIKI.test(raw)) fail(`${locale}/${file}: contains non-local Wikipedia URL`);
  }
}

// 4. Validate legal pages across all 11 locales
const pagesBase = join(ROOT, 'src/content/pages');
const caPages = readdirSync(join(pagesBase, 'ca')).filter((f) => f.endsWith('.md')).sort();
for (const file of caPages) {
  for (const locale of LOCALES) {
    const p = join(pagesBase, locale, file);
    if (!existsSync(p)) {
      fail(`pages/${locale}/${file}: missing translation`);
      continue;
    }
    const raw = readFileSync(p, 'utf8');
    const parsed = parseFrontmatter(raw);
    if (!parsed || !parsed.body) {
      fail(`pages/${locale}/${file}: invalid or empty page`);
      continue;
    }
    const title = getField(parsed.fm, 'title');
    const desc = getField(parsed.fm, 'description');
    if (hasUnexpectedScript(`${title}\n${desc}\n${parsed.body}`, locale)) {
      fail(`pages/${locale}/${file}: unexpected foreign script characters`);
    }
  }
}

if (errors.length) {
  console.error(`❌ Content validation failed (${errors.length} issues):`);
  for (const e of errors.slice(0, 40)) console.error(`  - ${e}`);
  if (errors.length > 40) console.error(`  … and ${errors.length - 40} more`);
  process.exit(1);
}

console.log(`✅ Content validation passed (${caFiles.length} articles × ${LOCALES.length} locales, ${caPages.length} pages × ${LOCALES.length} locales).`);
