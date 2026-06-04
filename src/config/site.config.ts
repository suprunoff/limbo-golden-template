/**
 * site.config.ts — Single source of truth for all client-specific data.
 *
 * GOLDEN TEMPLATE — Limbo Landing Factory (ADR-012 s2072)
 *
 * PURPOSE
 * ───────
 * One file per project. Every component, layout, and page imports from here.
 * No domain, phone, email, or social URL is ever hardcoded elsewhere in src/.
 *
 * HOW TO USE (new project)
 * ────────────────────────
 * 1. Copy this file to your project: `src/config/site.config.ts`
 * 2. Fill in the required fields (marked with ★ in comments below).
 * 3. Run `npm run build` — zod will throw clear errors on malformed values.
 * 4. Never write a phone number or email directly in an .astro or .ts file.
 *    Always import: `import { siteConfig } from '@/config/site.config'`
 *
 * VALIDATION
 * ──────────
 * The zod schema (SiteConfigSchema) validates the shape at build time when you
 * call `parseSiteConfig(rawConfig)`. The golden template's build step does this
 * automatically. If you skip it, TypeScript still catches type errors, but zod
 * gives friendlier human-readable messages for missing required fields.
 *
 * GATE INTEGRATION (ADR-012 Gate #1 — placeholder-sweep)
 * ────────────────────────────────────────────────────────
 * The `validate-hardcoded-contact.sh` script (scripts/ in landing-factory) scans
 * src/ for any raw phone literals (+34, +351, etc.) or bare email addresses that
 * bypassed this config. Run it as part of your commit hook or CI step.
 * Golden template: BLOCK on failure. Existing sites: WARN until retrofitted.
 *
 * @module site.config
 */

import { z } from 'zod';

// ─────────────────────────────────────────────────────────────────────────────
// ZOD SCHEMA
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Phone number: international format starting with +, digits only after.
 * Examples: "+34612345678", "+351915352828", "+380671234567"
 * Allows optional spaces/dashes for readability: "+34 612 345 678"
 */
const PhoneSchema = z
  .string()
  .regex(
    /^\+[1-9]\d{0,3}[\s-]?\d[\d\s-]{5,14}$/,
    'Phone must be in international format: +<country_code><number> (e.g. "+34612345678", "+7 999 123 45 67")',
  )
  .optional();

const SocialSchema = z
  .object({
    instagram: z.url({ error: 'Instagram must be a full URL' }).optional(),
    facebook: z.url({ error: 'Facebook must be a full URL' }).optional(),
    tiktok: z.url({ error: 'TikTok must be a full URL' }).optional(),
    linkedin: z.url({ error: 'LinkedIn must be a full URL' }).optional(),
    youtube: z.url({ error: 'YouTube must be a full URL' }).optional(),
    x: z.url({ error: 'X/Twitter must be a full URL' }).optional(),
    pinterest: z.url({ error: 'Pinterest must be a full URL' }).optional(),
  })
  .optional();

const ContactSchema = z.object({
  /**
   * Primary contact phone — used for tel: links and Schema.org telephone.
   * International format required: "+34612345678"
   */
  phone: PhoneSchema,

  /**
   * WhatsApp number — may differ from phone (separate WhatsApp account).
   * Omit if same as phone; components will fall back to `phone`.
   * International format required: "+34612345678"
   */
  whatsappPhone: PhoneSchema,

  /**
   * Pre-filled WhatsApp message text (URL-encoded by components, do NOT encode here).
   * Example: "Hola, me gustaría recibir un presupuesto."
   */
  whatsappMessage: z.string().max(500).optional(),

  /**
   * Primary contact email — used for mailto: links and Schema.org email.
   * Do NOT hardcode this anywhere else in src/.
   */
  email: z.email({ error: 'Must be a valid email address' }).optional(),

  /**
   * Physical address — used in Schema.org PostalAddress and footer.
   * Format: "Street Number, PostalCode City, Country"
   */
  address: z.string().max(200).optional(),

  /**
   * Google Maps embed URL or place ID for the location map section.
   * Example: "https://maps.google.com/?q=..."
   */
  mapsUrl: z.url({ error: 'Maps URL must be a full URL' }).optional(),
});

const LegalSchema = z.object({
  /**
   * Cookie policy page path (relative, must start with /).
   * Used in CookieBanner component.
   */
  cookiePolicyUrl: z.string().startsWith('/', 'Must be a relative path starting with /'),

  /**
   * Privacy policy page path.
   */
  privacyPolicyUrl: z.string().startsWith('/'),

  /**
   * Legal notice (Aviso Legal / Menciones Legales) page path.
   */
  legalNoticeUrl: z.string().startsWith('/'),

  /**
   * localStorage key for cookie consent storage.
   * Use brand slug: "<projectslug>-cookie-consent"
   */
  storageKey: z.string().min(3),
});

const BrandSchema = z.object({
  /**
   * Display name — used in logo alt text, Schema.org, email signatures.
   * Example: "CostaPintura", "SpainDesk", "Garantodromo"
   */
  name: z.string().min(1),

  /**
   * Path to logo image (relative to public/).
   * Example: "/images/logo.svg"
   */
  logoPath: z.string().optional(),

  /**
   * Logo alt text — defaults to `"${brand.name} logo"` in components if omitted.
   */
  logoAlt: z.string().optional(),

  /**
   * Tagline — short brand descriptor for schema and meta.
   * Example: "Pintores profesionales en Costa Blanca"
   */
  tagline: z.string().max(160).optional(),
});

const SeoSchema = z.object({
  /**
   * Default page title (used when page doesn't provide its own).
   * Keep ≤ 60 chars for Google display.
   */
  defaultTitle: z.string().min(1).max(60),

  /**
   * Default meta description.
   * Keep 120–160 chars.
   */
  defaultDescription: z.string().min(50).max(200),

  /**
   * Default OG/Twitter card image (absolute URL or path from public/).
   * Recommended: 1200×630px
   */
  ogImage: z.string().optional(),
});

/**
 * Master SiteConfig zod schema.
 * Every field is documented; required fields have no `.optional()`.
 */
export const SiteConfigSchema = z.object({
  // ─── Core ★ required ──────────────────────────────────────────────────────

  /**
   * ★ Internal project slug — lowercase, no spaces.
   * Must match CF Pages project name: "costapintura", "spaindesk", etc.
   */
  slug: z.string().regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with optional dashes'),

  /**
   * ★ Production domain (no trailing slash, no path).
   * Used for sitemap, canonical URLs, Schema.org, OG tags.
   * Example: "https://costapintura.es"
   */
  domain: z
    .url({ error: 'Domain must be a full URL' })
    .refine((v) => !v.endsWith('/'), { message: 'Domain must not have a trailing slash' }),

  /**
   * ★ Supported locales array.
   * First locale = defaultLocale (matches astro.config.mjs i18n.defaultLocale).
   * Example: ["es", "en"] — "es" is default
   * Example: ["pt"] — single-language site
   */
  locales: z.array(z.string().min(2).max(5)).min(1),

  // ─── Brand ★ required ─────────────────────────────────────────────────────
  brand: BrandSchema,

  // ─── SEO ★ required ───────────────────────────────────────────────────────
  seo: SeoSchema,

  // ─── Legal ★ required ─────────────────────────────────────────────────────
  legal: LegalSchema,

  // ─── Contact (optional — at least phone or email recommended) ────────────
  contact: ContactSchema.optional(),

  // ─── Social links (optional) ──────────────────────────────────────────────
  social: SocialSchema,

  // ─── Tracking (all optional — components skip rendering if absent) ────────
  tracking: z
    .object({
      /** Google Tag Manager container ID: "GTM-XXXXXXX" */
      gtmId: z.string().regex(/^GTM-[A-Z0-9]+$/, 'GTM ID format: GTM-XXXXXX').optional(),
      /** Meta / Facebook Pixel ID: numeric string */
      metaPixelId: z.string().regex(/^\d+$/, 'Meta Pixel ID must be numeric').optional(),
      /** Microsoft Clarity project ID */
      clarityId: z.string().optional(),
    })
    .optional(),

  // ─── Form handling ────────────────────────────────────────────────────────
  form: z
    .object({
      /**
       * CF Worker endpoint for form submissions.
       * Default: "https://forms.mrmo.es/submit" (Limbo multi-tenant worker).
       * Set to a Formspree URL for standalone fallback.
       */
      endpoint: z.url({ error: 'Endpoint must be a full URL' }).optional(),

      /**
       * Cloudflare Turnstile site key for spam protection.
       * Get from CF Dashboard → Turnstile → Add site.
       */
      turnstileSiteKey: z.string().optional(),
    })
    .optional(),
});

// ─────────────────────────────────────────────────────────────────────────────
// TYPESCRIPT TYPE (derived from schema — always in sync)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * SiteConfig — the canonical type for all Limbo landing projects.
 * Derived from SiteConfigSchema so it is always in sync with validation.
 */
export type SiteConfig = z.infer<typeof SiteConfigSchema>;

// ─────────────────────────────────────────────────────────────────────────────
// PARSER (call once at build time — throws with clear errors on bad config)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Parse and validate a raw config object. Throws a Zod error with a clear
 * field-by-field breakdown if any required field is missing or malformed.
 *
 * @example
 *   const config = parseSiteConfig(rawSiteConfig);
 *   // if rawSiteConfig is invalid → throws ZodError with field names
 */
export function parseSiteConfig(raw: unknown): SiteConfig {
  const result = SiteConfigSchema.safeParse(raw);
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `  • ${i.path.join('.')}: ${i.message}`)
      .join('\n');
    throw new Error(`[site.config] Invalid configuration:\n${issues}`);
  }
  return result.data;
}

// ─────────────────────────────────────────────────────────────────────────────
// EXAMPLE / REFERENCE IMPLEMENTATION
// ─────────────────────────────────────────────────────────────────────────────

/**
 * EXAMPLE: filled sample showing all fields for a typical Limbo client.
 *
 * Copy this into your project's `src/config/site.config.ts`, rename
 * `exampleSiteConfig` → `siteConfig`, and fill with real client values.
 *
 * Fields marked REPLACE_* are mandatory — replace before build.
 * Optional fields can be removed or left undefined.
 */
export const exampleSiteConfig = parseSiteConfig({
  // ─── Core ─────────────────────────────────────────────────────────────────
  slug: 'acme-company',
  domain: 'https://acme-company.es',
  locales: ['es', 'en'], // first = default locale

  // ─── Brand ────────────────────────────────────────────────────────────────
  brand: {
    name: 'Acme Company',
    logoPath: '/images/logo.svg',
    logoAlt: 'Acme Company logo',
    tagline: 'Soluciones premium en España',
  },

  // ─── SEO ──────────────────────────────────────────────────────────────────
  seo: {
    defaultTitle: 'Acme Company — Servicios Premium en España',
    defaultDescription:
      'Ofrecemos servicios de alta calidad para particulares y empresas en toda España. Presupuesto gratuito en 24h.',
    ogImage: '/images/og-default.jpg',
  },

  // ─── Legal (GDPR / AEPD compliant) ────────────────────────────────────────
  legal: {
    cookiePolicyUrl: '/legal/cookie-policy/',
    privacyPolicyUrl: '/legal/privacy-policy/',
    legalNoticeUrl: '/legal/legal-notice/',
    storageKey: 'acme-company-cookie-consent',
  },

  // ─── Contact ──────────────────────────────────────────────────────────────
  contact: {
    phone: '+34612345678',
    whatsappPhone: '+34612345678',
    whatsappMessage: 'Hola, me gustaría recibir un presupuesto.',
    email: 'info@acme-company.es',
    address: 'Calle Gran Vía 1, 28001 Madrid, España',
    mapsUrl: 'https://maps.google.com/?q=Calle+Gran+Via+1+Madrid',
  },

  // ─── Social ───────────────────────────────────────────────────────────────
  social: {
    instagram: 'https://www.instagram.com/acmecompany',
    facebook: 'https://www.facebook.com/acmecompany',
  },

  // ─── Tracking (fill after GTM/GA4 setup) ─────────────────────────────────
  tracking: {
    gtmId: 'GTM-XXXXXXX', // replace with real GTM container ID
    // metaPixelId: '1234567890',  // optional: Meta Pixel
    // clarityId: 'abcdef1234',    // optional: Microsoft Clarity
  },

  // ─── Form handler ─────────────────────────────────────────────────────────
  form: {
    endpoint: 'https://forms.mrmo.es/submit', // Limbo multi-tenant worker (default)
    turnstileSiteKey: '0x4AAAAAAA...', // from CF Dashboard → Turnstile
  },
} satisfies Parameters<typeof parseSiteConfig>[0]);

// ─────────────────────────────────────────────────────────────────────────────
// DEFAULT EXPORT (for project use)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * `siteConfig` — the validated config for THIS project.
 *
 * In the golden template, this is the example config above.
 * In a real project, replace the object below with your client-specific values.
 *
 * @example
 *   // In any .astro component:
 *   import { siteConfig } from '@/config/site.config';
 *   const { contact, brand, legal } = siteConfig;
 */
export const siteConfig: SiteConfig = exampleSiteConfig;

export default siteConfig;
