// Reading/writing Markdown content files and the pipeline state.
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname } from 'node:path';
import matter from 'gray-matter';
import { ARTICLES_DIR, PAGES_DIR, STATE_FILE } from './config.mjs';

export function slugify(text) {
  return String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/l·l/gi, 'll')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70)
    .replace(/-+$/g, '');
}

export async function listMarkdown(dir) {
  if (!existsSync(dir)) return [];
  return (await readdir(dir)).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3));
}

export async function readEntry(path) {
  const parsed = matter(await readFile(path, 'utf8'));
  return { data: parsed.data, body: parsed.content.trim() };
}

export async function writeEntry(path, data, body) {
  await mkdir(dirname(path), { recursive: true });
  // Drop undefined values: YAML can't serialize them.
  const clean = Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined));
  await writeFile(path, matter.stringify(`\n${body.trim()}\n`, clean), 'utf8');
}

export const articlePath = (locale, slug) => `${ARTICLES_DIR}/${locale}/${slug}.md`;
export const pagePath = (locale, page) => `${PAGES_DIR}/${locale}/${page}.md`;

export async function loadState() {
  try {
    const s = JSON.parse(await readFile(STATE_FILE, 'utf8'));
    return {
      seenLinks: new Set(s.seenLinks ?? []),
      usedImages: new Set(s.usedImages ?? []),
      evergreenDone: new Set(s.evergreenDone ?? []),
      runs: s.runs ?? [],
    };
  } catch {
    return { seenLinks: new Set(), usedImages: new Set(), evergreenDone: new Set(), runs: [] };
  }
}

export async function saveState(state) {
  await mkdir(dirname(STATE_FILE), { recursive: true });
  const out = {
    seenLinks: [...state.seenLinks].slice(-3000),
    usedImages: [...state.usedImages].slice(-3000),
    evergreenDone: [...state.evergreenDone],
    runs: state.runs.slice(-60),
  };
  await writeFile(STATE_FILE, JSON.stringify(out, null, 2) + '\n', 'utf8');
}
