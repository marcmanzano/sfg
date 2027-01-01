#!/usr/bin/env node
// Ganxons daily content pipeline.
//
//   node scripts/pipeline/daily.mjs                 # normal daily run
//   node scripts/pipeline/daily.mjs --seed          # bootstrap evergreen guides
//   node scripts/pipeline/daily.mjs --only-translate# only fill missing translations
//   node scripts/pipeline/daily.mjs --count 5       # override articles per run
//   node scripts/pipeline/daily.mjs --dry-run       # fetch feeds and print, no AI calls
//
// Steps: 1) gather news from public feeds, 2) let the AI pick today's topics
// (news + evergreen), 3) research and write each article in Catalan with
// Google Search grounding, 4) attach a free-licensed photo, 5) translate every
// article and static page into all other locales, 6) persist state.

import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { ARTICLES_DIR, CATEGORIES, CONFIG, EVERGREEN, LOCALES, PAGES_DIR, SOURCE_LOCALE, personaFor } from './config.mjs';
import { generate, QuotaExhaustedError } from './gemini.mjs';
import { fetchFeedItems, gatherReferenceDocs } from './sources.mjs';
import { findImage } from './images.mjs';
import { articlePath, listMarkdown, loadState, pagePath, readEntry, saveState, slugify, writeEntry } from './store.mjs';
import {
  ARTICLE_SCHEMA,
  EDITORIAL_SYSTEM,
  PLAN_SCHEMA,
  TRANSLATION_SCHEMA,
  articlePrompt,
  planPrompt,
  translationPrompt,
  translationSystem,
} from './prompts.mjs';

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const opt = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};

const SEED = flag('seed');
const ONLY_TRANSLATE = flag('only-translate');
const DRY_RUN = flag('dry-run');
const COUNT = Number(opt('count') ?? (SEED ? CONFIG.seedArticles : CONFIG.articlesPerDay));
const today = new Intl.DateTimeFormat('ca-ES', { dateStyle: 'full', timeZone: 'Europe/Madrid' }).format(new Date());

const wordCount = (s) => s.split(/\s+/).filter(Boolean).length;
const cleanTopic = (s = '') => String(s).replace(/^\[[a-z-]+\]\s*/i, '').trim();

// CJK scripts compress Catalan text much more densely per character than Latin/Arabic.
const MIN_TRANSLATION_RATIO = {
  zh: 0.18,
  ja: 0.24,
  ar: 0.25,
};

// Scripts that should never appear in any of the 11 locales (token glitches from Flash-Lite).
const FOREIGN_SCRIPT_RE = /[\u0400-\u04FF\u0590-\u05FF\u0900-\u097F\u0E00-\u0E7F\u1100-\u11FF\u3130-\u318F\uAC00-\uD7AF]/;
const ARABIC_SCRIPT_RE = /[\u0600-\u06FF]/;
const CJK_IDEOGRAPH_RE = /[\u4E00-\u9FFF]/;
const JAPANESE_KANA_RE = /[\u3040-\u30FF]/;

function hasUnexpectedScript(text, locale) {
  const s = String(text ?? '');
  if (!s) return false;
  if (FOREIGN_SCRIPT_RE.test(s)) return true;
  if (locale !== 'ar' && ARABIC_SCRIPT_RE.test(s)) return true;
  if (locale !== 'zh' && locale !== 'ja' && CJK_IDEOGRAPH_RE.test(s)) return true;
  if (locale !== 'ja' && JAPANESE_KANA_RE.test(s)) return true;
  return false;
}

const sourceHash = (src) =>
  createHash('sha1')
    .update(`${src.data.title}\n${src.data.description ?? ''}\n${src.body}`)
    .digest('hex')
    .slice(0, 12);

function cleanBody(body) {
  return body
    .replace(/^\s*#\s+.+\n+/, '') // drop a leading H1 if the model added one
    .replace(/\n#{1}\s/g, '\n## ')
    .trim();
}

const GROUNDING_REDIRECT = /vertexaisearch|grounding-api-redirect/;

/** Resolve a Google grounding redirect to the real page URL (or null). */
async function resolveRedirect(url) {
  try {
    const res = await fetch(url, { redirect: 'manual', headers: { 'user-agent': CONFIG.userAgent }, signal: AbortSignal.timeout(10000) });
    const loc = res.headers.get('location');
    return loc && /^https?:\/\//.test(loc) && !GROUNDING_REDIRECT.test(loc) ? loc : null;
  } catch {
    return null;
  }
}

/** True if the page really exists. Bot-blocking statuses only pass for URLs Google actually found. */
async function urlExists(url, fromSearch) {
  for (const method of ['HEAD', 'GET']) {
    try {
      const res = await fetch(url, { method, redirect: 'follow', headers: { 'user-agent': CONFIG.userAgent, accept: 'text/html,*/*' }, signal: AbortSignal.timeout(12000) });
      if (res.status < 400) return true;
      if (fromSearch && [401, 403, 429].includes(res.status)) return true;
      if (res.status === 404 || res.status === 410) return false;
    } catch {
      /* try next method */
    }
  }
  return false;
}

/**
 * Merge model-cited sources, feed items and Google Search grounding chunks,
 * keeping only links that verifiably exist.
 */
async function verifiedSources(modelSources, feedSources, groundingSources) {
  const seen = new Set();
  const out = [];
  const candidates = [
    ...feedSources.map((s) => ({ ...s, fromSearch: true })),
    ...(modelSources ?? []).map((s) => ({ ...s, fromSearch: false })),
    ...(groundingSources ?? []).map((s) => ({ ...s, fromSearch: true })),
  ];
  for (const s of candidates) {
    if (out.length >= 8) break;
    let url = String(s?.url ?? '').trim();
    if (!/^https?:\/\//.test(url)) continue;
    if (GROUNDING_REDIRECT.test(url)) url = await resolveRedirect(url);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    if (!(await urlExists(url, s.fromSearch))) {
      console.warn(`  ⚠ dropped unverifiable source: ${url}`);
      continue;
    }
    out.push({ title: String(s.title || new URL(url).hostname).slice(0, 160), url });
  }
  return out;
}

async function sourceCatalog() {
  const slugs = await listMarkdown(`${ARTICLES_DIR}/${SOURCE_LOCALE}`);
  const entries = await Promise.all(slugs.map(async (slug) => ({ slug, ...(await readEntry(articlePath(SOURCE_LOCALE, slug))) })));
  entries.sort((a, b) => new Date(b.data.date) - new Date(a.data.date));
  const categoryCounts = Object.fromEntries(CATEGORIES.map((c) => [c, 0]));
  for (const e of entries) {
    if (e.data.category in categoryCounts) categoryCounts[e.data.category]++;
  }
  return { recentTitles: entries.slice(0, 150).map((e) => e.data.title), categoryCounts };
}

async function uniqueSlug(base) {
  let slug = slugify(base) || `article-${Date.now()}`;
  let n = 2;
  while (existsSync(articlePath(SOURCE_LOCALE, slug))) slug = `${slugify(base)}-${n++}`;
  return slug;
}

async function writeNewArticles(state, report) {
  console.log(`\n① Gathering sources…`);
  const candidates = SEED ? [] : (await fetchFeedItems()).filter((c) => c.link && !state.seenLinks.has(c.link));
  console.log(`  ${candidates.length} unseen candidate items`);

  const { recentTitles, categoryCounts } = await sourceCatalog();
  const doneEvergreen = new Set([...state.evergreenDone].map(cleanTopic));
  const evergreen = EVERGREEN.filter((e) => !doneEvergreen.has(cleanTopic(e.topic))).sort(
    (a, b) => (categoryCounts[a.category] ?? 0) - (categoryCounts[b.category] ?? 0),
  );
  // For seed, cover every section first (1 per category), then add more guides.
  const pool = SEED
    ? (() => {
        const picked = [];
        const rest = [];
        const seenCat = new Set();
        for (const e of evergreen) {
          if (!seenCat.has(e.category)) {
            seenCat.add(e.category);
            picked.push(e);
          } else {
            rest.push(e);
          }
        }
        return [...picked, ...rest];
      })()
    : evergreen;
  if (DRY_RUN) {
    candidates.forEach((c) => console.log(`  - ${c.title} (${c.link})`));
    console.log(`  category counts: ${JSON.stringify(categoryCounts)}`);
    console.log(`  ${evergreen.length} evergreen topics remaining`);
    return;
  }

  console.log(`\n② Planning ${COUNT} topics…`);
  let topics;
  if (SEED) {
    topics = pool.slice(0, COUNT).map((e) => ({ kind: 'evergreen', category: e.category, workingTitle: e.topic, angle: 'Guia pràctica i útil amb context local', links: [], evergreenTopic: e.topic }));
  } else {
    const plan = await generate({
      model: CONFIG.liteModel,
      system: EDITORIAL_SYSTEM,
      prompt: planPrompt({ candidates: candidates.slice(0, 40), recentTitles, evergreen: pool.slice(0, 40), count: COUNT, today, categoryCounts }),
      schema: PLAN_SCHEMA,
      thinkingLevel: 'minimal',
      temperature: 0.4,
    });
    topics = (plan.json?.topics ?? []).slice(0, COUNT);
  }
  topics.forEach((t) => console.log(`  • [${t.kind}/${t.category}] ${t.workingTitle}`));

  for (const topic of topics) {
    console.log(`\n③ Writing: ${topic.workingTitle}`);
    const sourceItems = candidates.filter((c) => (topic.links ?? []).includes(c.link));
    try {
      const referenceDocs = await gatherReferenceDocs({ topic, sourceItems });
      const res = await generate({
        model: CONFIG.writerModel,
        system: EDITORIAL_SYSTEM,
        prompt: articlePrompt({ topic, sourceItems, referenceDocs, useSearch: CONFIG.useSearch, today }),
        schema: ARTICLE_SCHEMA,
        search: CONFIG.useSearch,
        thinkingLevel: CONFIG.writerThinkingLevel,
        temperature: 0.6,
      });
      const a = res.json;
      const body = cleanBody(String(a.body ?? ''));
      if (!a.title || wordCount(body) < 150) throw new Error(`article too short (${wordCount(body)} words)`);

      const category = ARTICLE_SCHEMA.properties.category.enum.includes(a.category) ? a.category : topic.category;

      console.log(`  Verifying sources…`);
      const sources = await verifiedSources(
        a.sources,
        referenceDocs.map((d) => ({ title: d.title, url: d.url })),
        res.groundingSources,
      );
      if (sources.length === 0) throw new Error('no verifiable sources — article discarded');

      const slug = await uniqueSlug(a.slug || a.title);
      console.log(`  ✓ ${wordCount(body)} words, ${sources.length} verified sources → ${slug}`);

      console.log(`④ Finding a real photo…`);
      const img = await findImage({
        slug,
        category,
        usedImages: state.usedImages,
        queries: [a.imageQuery, ...(a.tags ?? []).slice(0, 2)],
      });
      console.log(`  ✓ ${img.image}`);

      await writeEntry(
        articlePath(SOURCE_LOCALE, slug),
        {
          title: String(a.title).trim(),
          description: String(a.description ?? '').trim(),
          category,
          date: new Date().toISOString(),
          author: personaFor(category),
          image: img.image,
          imageAlt: img.imageAlt || String(a.imageAlt ?? '').trim(),
          imageCredit: img.imageCredit,
          imageCreditUrl: img.imageCreditUrl,
          sources,
          tags: (a.tags ?? []).slice(0, 6),
          featured: topic.kind === 'evergreen' && category === 'guides',
          aiGenerated: true,
        },
        body,
      );
      sourceItems.forEach((s) => state.seenLinks.add(s.link));
      const matchedEvergreen =
        topic.evergreenTopic ||
        (topic.kind === 'evergreen'
          ? evergreen.find((e) => cleanTopic(e.topic).toLowerCase() === cleanTopic(topic.workingTitle).toLowerCase())?.topic
          : undefined);
      if (matchedEvergreen) state.evergreenDone.add(cleanTopic(matchedEvergreen));
      report.written.push(slug);
    } catch (err) {
      if (err instanceof QuotaExhaustedError) throw err;
      console.warn(`  ✗ failed: ${err.message}`);
      report.errors.push(`write "${topic.workingTitle}": ${err.message}`);
    }
  }
}

async function translateOne(locale, src) {
  const minRatio = MIN_TRANSLATION_RATIO[locale] ?? 0.35;
  for (let attempt = 1; attempt <= 2; attempt++) {
    const res = await generate({
      model: CONFIG.liteModel,
      system: translationSystem(locale),
      prompt: translationPrompt({ title: src.data.title, description: src.data.description ?? '', body: src.body, imageAlt: src.data.imageAlt ?? '' }),
      schema: TRANSLATION_SCHEMA,
      thinkingLevel: 'minimal',
      temperature: attempt === 1 ? 0.2 : 0.1,
    });
    const tr = res.json;
    if (!tr?.title || !tr?.body) {
      if (attempt === 1) continue;
      throw new Error('incomplete translation');
    }
    const ratio = tr.body.length / Math.max(1, src.body.length);
    if (ratio < minRatio) {
      if (attempt === 1) {
        console.warn(`  ⚠ truncated translation in ${locale} (ratio ${ratio.toFixed(2)}), retrying once…`);
        continue;
      }
      throw new Error(`translation looks truncated (ratio ${ratio.toFixed(2)} < ${minRatio})`);
    }
    const combined = `${tr.title}\n${tr.description ?? ''}\n${tr.body}\n${tr.imageAlt ?? ''}`;
    if (hasUnexpectedScript(combined, locale)) {
      if (attempt === 1) {
        console.warn(`  ⚠ unexpected script token in ${locale}, retrying once…`);
        continue;
      }
      throw new Error(`unexpected foreign-script characters in ${locale} translation`);
    }
    return tr;
  }
}

async function translateMissing(report) {
  console.log(`\n⑤ Translating missing locales…`);
  let budget = CONFIG.maxTranslationsPerRun;
  const targets = LOCALES.filter((l) => l !== SOURCE_LOCALE);

  // Articles, newest first.
  const slugs = await listMarkdown(`${ARTICLES_DIR}/${SOURCE_LOCALE}`);
  const sources = await Promise.all(slugs.map(async (slug) => ({ slug, ...(await readEntry(articlePath(SOURCE_LOCALE, slug))) })));
  sources.sort((a, b) => new Date(b.data.date) - new Date(a.data.date));

  // A translation is needed when the file is missing, truncated, corrupted by
  // stray-script tokens, or produced from an older version of the Catalan source.
  const needsTranslation = async (path, hash, locale, srcBodyLen) => {
    if (!existsSync(path)) return true;
    const { data, body } = await readEntry(path);
    const minRatio = MIN_TRANSLATION_RATIO[locale] ?? 0.35;
    if (body.length / Math.max(1, srcBodyLen) < minRatio) return true;
    if (hasUnexpectedScript(`${data.title ?? ''}\n${data.description ?? ''}\n${data.imageAlt ?? ''}\n${body}`, locale)) return true;
    return Boolean(data.sourceHash) && data.sourceHash !== hash;
  };

  const jobs = [];
  for (const src of sources) {
    const hash = sourceHash(src);
    for (const l of targets) {
      const path = articlePath(l, src.slug);
      if (await needsTranslation(path, hash, l, src.body.length)) jobs.push({ kind: 'article', locale: l, src, hash, path });
    }
  }

  // Static pages (legal notice, privacy, AI disclosure).
  for (const page of await listMarkdown(`${PAGES_DIR}/${SOURCE_LOCALE}`)) {
    const src = { slug: page, ...(await readEntry(pagePath(SOURCE_LOCALE, page))) };
    const hash = sourceHash(src);
    for (const l of targets) {
      const path = pagePath(l, page);
      if (await needsTranslation(path, hash, l, src.body.length)) jobs.push({ kind: 'page', locale: l, src, hash, path });
    }
  }

  console.log(`  ${jobs.length} missing translations (budget ${budget})`);
  for (const job of jobs) {
    if (budget <= 0) {
      console.log('  … budget reached, the rest will be translated in the next run');
      break;
    }
    try {
      const tr = await translateOne(job.locale, job.src);
      const data = { ...job.src.data, title: tr.title.trim(), description: (tr.description ?? '').trim() || undefined, sourceHash: job.hash };
      if (job.kind === 'article') data.imageAlt = (tr.imageAlt ?? '').trim();
      await writeEntry(job.path, data, cleanBody(tr.body));
      budget--;
      report.translated++;
      console.log(`  ✓ ${job.locale} ← ${job.src.slug}`);
    } catch (err) {
      if (err instanceof QuotaExhaustedError) throw err;
      console.warn(`  ✗ ${job.locale} ← ${job.src.slug}: ${err.message}`);
      report.errors.push(`translate ${job.locale}/${job.src.slug}: ${err.message}`);
    }
  }
}

async function main() {
  if (!CONFIG.apiKey && !DRY_RUN) {
    console.error('GEMINI_API_KEY is not set. Add it as a repository secret (Settings → Secrets and variables → Actions).');
    process.exit(1);
  }
  console.log(`Ganxons pipeline — ${today}${SEED ? ' (seed)' : ''}${ONLY_TRANSLATE ? ' (translate only)' : ''}`);
  console.log(`Models: writer=${CONFIG.writerModel} lite=${CONFIG.liteModel}`);

  const state = await loadState();
  const report = { date: new Date().toISOString(), written: [], translated: 0, errors: [] };
  try {
    if (!ONLY_TRANSLATE) {
      try {
        await writeNewArticles(state, report);
      } catch (err) {
        if (err instanceof QuotaExhaustedError) {
          console.warn(`\n⚠ ${err.message}. Continuing to translations with ${CONFIG.liteModel}…`);
          report.errors.push(err.message);
        } else {
          throw err;
        }
      }
    }
    if (!DRY_RUN) {
      try {
        await translateMissing(report);
      } catch (err) {
        if (err instanceof QuotaExhaustedError) {
          console.warn(`\n⚠ ${err.message}. Saving progress; the next run will continue.`);
          report.errors.push(err.message);
        } else {
          throw err;
        }
      }
    }
  } finally {
    if (!DRY_RUN) {
      state.runs.push({ date: report.date, written: report.written.length, translated: report.translated, errors: report.errors.length });
      await saveState(state);
    }
  }
  console.log(`\n⑥ Done: ${report.written.length} new articles, ${report.translated} translations, ${report.errors.length} errors.`);
  if (report.errors.length) report.errors.forEach((e) => console.log(`  - ${e}`));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
