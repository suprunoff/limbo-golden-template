/**
 * content.config.ts — Astro Content Collections (ADR-012 row 4)
 *
 * Astro 6 REQUIRES this file (legacy.collections flag was removed).
 * All schemas use optional-first to avoid batch build failures when
 * content files don't fully populate the schema (ADR-012 row 4, Astro #14317).
 *
 * COLLECTIONS
 * ───────────
 * 1. `pages`  — service/content pages (multilingual, content-driven)
 * 2. `legal`  — legal pages (privacidad, cookies, aviso-legal) for all locales
 * 3. `blog`   — blog posts (optional, add when needed)
 *
 * ADDING A NEW COLLECTION
 * ───────────────────────
 * 1. Add defineCollection() + glob loader below.
 * 2. Add to exports.collections.
 * 3. Create content files under src/content/<collection>/.
 * 4. Add rendering page in src/pages/[lang]/.
 *
 * TIGHTENING SCHEMAS
 * ──────────────────
 * Start all fields as .optional(). Remove .optional() per field only AFTER
 * ALL content files for that collection have been updated. Never tighten all
 * at once — it will fail builds of incomplete content.
 */

import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// ─────────────────────────────────────────────────────────────────────────────
// PAGES COLLECTION
// Generic service/content pages. Each file: src/content/pages/<slug>.<lang>.md
// ─────────────────────────────────────────────────────────────────────────────

const pagesCollection = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/pages' }),
  schema: z.object({
    /** Page title — used in <title> and <h1>. */
    title: z.string(),

    /** Meta description (120–160 chars). */
    description: z.string(),

    /** Locale for this content file (e.g. 'es', 'en', 'ru'). */
    lang: z.enum(['es', 'en', 'ru', 'ua', 'pt']),

    /** URL slug used to build the URL path (without locale prefix). */
    urlSlug: z.string().optional(),

    /** Publication date (ISO 8601). */
    date: z.string().optional(),

    /** Set true to hide from production builds. */
    draft: z.boolean().default(false),

    /** Hero image path (from public/) or URL. */
    heroImage: z.string().optional(),

    /** Page-specific OG image override. */
    ogImage: z.string().optional(),

    /** Keywords for this page (informational, not emitted to HTML). */
    keywords: z.array(z.string()).optional(),

    /** Schema.org type for this page (LocalBusiness, Service, FAQPage, etc.) */
    schemaType: z.string().optional(),

    /** Custom canonical URL override (rare — use only when needed). */
    canonical: z.string().optional(),

    /** Order for navigation/sitemap listing (lower = earlier). */
    order: z.number().optional(),
  }),
});

// ─────────────────────────────────────────────────────────────────────────────
// LEGAL COLLECTION
// Privacidad / Cookies / Aviso-legal for every locale.
// Files: src/content/legal/<doctype>.<lang>.md
// e.g. src/content/legal/politica-privacidad.es.md
//       src/content/legal/privacy-policy.en.md
//       src/content/legal/politika-konfidentsialnosti.ru.md
//
// WHY CONTENT-DRIVEN:
// Legal pages in a content collection + [lang]/legal/[...slug].astro renderer
// ensures that every locale MUST have its own file — the locale-parity gate
// will catch any missing files automatically. This directly kills the
// "ru/privacidad 404" class found fleet-wide (mnemon 83fd86a1).
// ─────────────────────────────────────────────────────────────────────────────

const legalCollection = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/legal' }),
  schema: z.object({
    /** Document type — used to group: privacy | cookies | legal-notice */
    docType: z.enum(['privacy', 'cookies', 'legal-notice']),

    /** Locale of this document. */
    lang: z.enum(['es', 'en', 'ru', 'ua', 'pt']),

    /** Page title. */
    title: z.string(),

    /** Last updated date (shown to users). */
    lastUpdated: z.string().optional(),

    /** Meta description. */
    description: z.string().optional(),

    /**
     * URL slug for this legal page (without locale prefix).
     * Named `urlSlug` (not `slug`) to avoid collision with Astro 6 glob-loader
     * entry ID derivation — the glob loader uses a field named `slug` as the
     * collection entry id, causing duplicate-id conflicts when multiple locales
     * share the same URL path. Use `urlSlug` instead.
     * E.g. '/privacy-policy/', '/cookie-policy/', '/legal-notice/'
     */
    urlSlug: z.string().optional(),
  }),
});

// ─────────────────────────────────────────────────────────────────────────────
// BLOG COLLECTION (optional — uncomment when adding blog to a project)
// ─────────────────────────────────────────────────────────────────────────────

// const blogCollection = defineCollection({
//   loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
//   schema: z.object({
//     title: z.string(),
//     description: z.string(),
//     lang: z.enum(['es', 'en', 'ru', 'ua', 'pt']),
//     date: z.string(),
//     dateModified: z.string().optional(),
//     published: z.boolean().default(true),
//     draft: z.boolean().default(false),
//     author: z.string().optional(),
//     heroImage: z.string().optional(),
//     tags: z.array(z.string()).optional(),
//     category: z.string().optional(),
//     cluster: z.string().optional(),
//   }),
// });

// ─────────────────────────────────────────────────────────────────────────────
// EXPORTS
// ─────────────────────────────────────────────────────────────────────────────

export const collections = {
  pages: pagesCollection,
  legal: legalCollection,
  // blog: blogCollection,  // uncomment when needed
};
