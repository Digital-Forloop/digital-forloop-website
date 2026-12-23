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
    // true = show a greyed-out "Coming soon to Steam" badge
    steamComingSoon: z.boolean().optional(),
    releaseDate: z.date().optional(),
    status: z.enum(['live', 'soon', 'dev', 'archived']).optional(),
    platform: z.string().optional(),
    chips: z.array(z.string()).optional(),
    // true = show the Brevo newsletter signup in the Community section
    newsletter: z.boolean().optional(),
    // AI disclosure: share of each area made by humans (rest is AI); shown at the bottom of the page
    aiDisclosure: z.object({
      items: z.array(z.object({
        area: z.string(),
        human: z.number().min(0).max(100),
      })),
      // development history: chart (games, rows) and the year-by-year list (entries)
      timeline: z.object({
        heading: z.string(),
        intro: z.string(),
        games: z.array(z.object({
          name: z.string(),
          dates: z.string(),
          from: z.string().regex(/^\d{4}-\d{2}$/),
          to: z.string().regex(/^\d{4}-\d{2}$/).optional(),
        })),
        rows: z.array(z.object({
          name: z.string(),
          phases: z.array(z.object({
            from: z.string().regex(/^\d{4}-\d{2}$/),
            to: z.string().regex(/^\d{4}-\d{2}$/).optional(),
            ai: z.boolean().optional(),
          })),
        })),
        aiNote: z.string(),
        entries: z.array(z.object({
          date: z.string(),
          title: z.string(),
          text: z.string(),
          credit: z.object({ text: z.string(), label: z.string(), url: z.string().url() }).optional(),
          links: z.array(z.object({ label: z.string(), url: z.string().url() })).optional(),
        })),
      }).optional(),
    }).optional(),
  }),
});

export const collections = { games };