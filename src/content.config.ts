import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { CATEGORIES } from './i18n/ui';

// Articles live in src/content/articles/<locale>/<slug>.md. The same slug is
// shared by every translation of an article, so language switching is a
// simple prefix swap.
const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z.enum(CATEGORIES),
    date: z.coerce.date(),
    author: z.string(),
    image: z.string(),
    imageAlt: z.string().default(''),
    imageCredit: z.string().optional(),
    imageCreditUrl: z.string().optional(),
    sources: z.array(z.object({ title: z.string(), url: z.string() })).default([]),
    tags: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    aiGenerated: z.boolean().default(true),
  }),
});

// Static pages (legal notice, privacy, AI disclosure) per locale.
const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    updated: z.coerce.date().optional(),
  }),
});

export const collections = { articles, pages };
