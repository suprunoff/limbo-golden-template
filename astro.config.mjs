// @ts-check
/**
 * astro.config.mjs — Limbo Golden Landing Template
 *
 * ADR-012 row 1: native astro:i18n + [lang] dynamic dir.
 * DO NOT use custom route registry (MRM-0033 pattern superseded — see ADR-012).
 *
 * TO CUSTOMISE:
 *   1. Update `site` with the real production URL.
 *   2. Adjust `i18n.locales` array — first locale = defaultLocale.
 *   3. prefixDefaultLocale: true — all locales (including default) served under /es/, /en/, /ru/.
 *      This is required for locale-parity gate compatibility (D2/ADR-012 row 5):
 *      the gate auto-detects locales as immediate subdirs of dist/; without a prefix the
 *      default locale's content pages (servicios/, legal/) appear as fake locales.
 *      Trade-off: ES is at /es/ not /. Use a redirect rule if / → /es/ redirect is needed.
 *
 * IMPORTANT — Astro bug #14228 workaround:
 *   Never read `Astro.currentLocale` on SSG pages rendered via [lang] getStaticPaths.
 *   Always read `lang` from the prop passed by getStaticPaths. See [lang]/index.astro.
 */

import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// ── Locales (keep in sync with site.config.ts `locales`) ──────────────────────
const LOCALES = ['es', 'en', 'ru'];
const DEFAULT_LOCALE = 'es';

export default defineConfig({
  // ── Production URL (required for sitemap + canonical) ────────────────────────
  // Replace with real client domain before deploy.
  site: 'https://REPLACE_DOMAIN.es',

  output: 'static',
  trailingSlash: 'always',

  vite: {
    plugins: [tailwindcss()],
  },

  // ── Native i18n (ADR-012 row 1) ────────────────────────────────────────────
  // locales: add new locales here; mirror in site.config.ts `locales` array.
  // prefixDefaultLocale: true — all locales under /es/, /en/, /ru/
  // Required for locale-parity gate (D2) which auto-detects locale dirs as
  // immediate subdirs of dist/. Without prefix, content pages (servicios/, legal/)
  // appear as fake locales. See config comment above for full rationale.
  i18n: {
    defaultLocale: DEFAULT_LOCALE,
    locales: LOCALES,
    routing: {
      prefixDefaultLocale: true,
    },
  },

  integrations: [
    sitemap({
      // i18n mapping: Astro locale ID → BCP-47 HTML lang attribute value.
      // Important: 'ua' (Astro internal ID) maps to 'uk' (ISO 639-1 used by Google).
      i18n: {
        defaultLocale: DEFAULT_LOCALE,
        locales: {
          es: 'es',
          en: 'en',
          ru: 'ru',
          // Uncomment if adding Ukrainian:
          // ua: 'uk',
        },
      },
    }),
  ],
});
