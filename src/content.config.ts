import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const articles = defineCollection({
  loader: glob({ base: './src/content/articles', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    publishedAt: z.coerce.date().optional(),
    socialImage: z.object({
      path: z.string().startsWith('/'),
      alt: z.string(),
      width: z.number().int().positive(),
      height: z.number().int().positive(),
    }).optional(),
  }),
});

export const collections = { articles };
