import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const games = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/games' }),
  schema: z.object({
    title: z.string(),
    tagline: z.string(),
    description: z.string(),
    icon: z.string(),
    hero: z.string(),
    youtubeId: z.string(),
    youtubeShort: z.boolean().optional(),
    screenshots: z.array(z.string()),
    storeLinks: z.object({
      appStore: z.string().url().optional(),
      playStore: z.string().url().optional(),
    }).optional(),
    // true = storeLinks are placeholders: shown in `astro dev` only, never in production builds
    storeLinksPreview: z.boolean().optional(),
    releaseDate: z.date().optional(),
    status: z.enum(['live', 'soon', 'dev', 'archived']).optional(),
    platform: z.string().optional(),
    chips: z.array(z.string()).optional(),
    // true = show the Brevo newsletter signup in the Community section
    newsletter: z.boolean().optional(),
    // AI disclosure: share of each area made by humans (rest is AI); shown after Features
    aiDisclosure: z.array(z.object({
      area: z.string(),
      human: z.number().min(0).max(100),
    })).optional(),
  }),
});

export const collections = { games };