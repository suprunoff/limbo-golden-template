# Limbo Golden Template

Canonical Astro 6 + Tailwind v4 + DaisyUI v5 starting point for all Limbo client landing sites. Created ADR-012, s2072.

## What's included

- **Astro 6** with native `astro:i18n` — 3 baseline locales (es/en/ru)
- **Tailwind v4** via `@tailwindcss/vite` plugin (`@import "tailwindcss"`)
- **DaisyUI v5** via CSS `@plugin "daisyui"` directive
- **BaseLayout** — hreflang for all locales + x-default, canonical, OG tags, GTM
- **site.config.ts** — single source of truth for all client data (domain, brand, contact, social, legal, tracking)
- **Content collections** — `pages` + `legal` with optional-first zod schemas (ADR-012 row 4, Astro #14317)
- **Legal pages** — content-driven for ALL 3 locales (privacy, cookies, legal-notice)
- **Locale-parity gate** — passes out of the box (`scripts/gates/locale-parity.sh`)
- **No hardcoded contacts** — passes validate-hardcoded-contact gate

## Scaffold a new project

### 1. Copy the template

```bash
cp -r templates/golden ~/projects/<client>/
cd ~/projects/<client>/
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure site.config.ts

Open `src/config/site.config.ts` and fill in all `REPLACE_*` fields:

```ts
export const siteConfig = parseSiteConfig({
  domain: 'https://yourclient.es',
  brand: {
    name: 'Client Name',
    logoPath: '/images/logo.svg',
    tagline: 'Short tagline',
  },
  contact: {
    phone: '+34 600 000 000',
    email: 'info@yourclient.es',
    address: 'Calle Ejemplo 1, 03001 Alicante',
    whatsappPhone: '+34600000000',
    whatsappMessage: 'Hola, me gustaría solicitar información.',
  },
  legal: {
    privacyPolicyUrl: '/politica-privacidad/',
    cookiePolicyUrl: '/politica-cookies/',
    legalNoticeUrl: '/aviso-legal/',
    companyName: 'Client S.L.',
    taxId: 'B00000000',
    registeredAddress: 'Calle Ejemplo 1, 03001 Alicante',
  },
  seo: {
    defaultTitle: 'Client Name — Headline',
    defaultDescription: 'Description 120–160 chars.',
  },
  tracking: {
    gtmId: 'GTM-XXXXXXX',  // remove if no GTM
  },
});
```

### 4. Update translations

Edit `src/i18n/translations.ts` to replace placeholder copy:

- `hero.headline` — main H1 with primary keyword
- `hero.subheadline` — value proposition

### 5. Update legal content

Replace placeholder text in `src/content/legal/*.md` with actual legal text from the client or legal template generator. Update `lastUpdated` field.

### 6. Replace REPLACE placeholders in pages

```bash
grep -r "REPLACE" src/
```

### 7. Build and verify

```bash
npm run build

# Gate 1: no hardcoded contacts
bash ~/projects/landing-factory/scripts/validate-hardcoded-contact.sh src/ --severity BLOCK

# Gate 2: locale parity (all locales have the same pages)
bash ~/projects/landing-factory/scripts/gates/locale-parity.sh dist/ --severity BLOCK
```

## Locale conventions

| Locale | URL prefix | Example |
|--------|-----------|---------|
| ES (default) | none | `/servicios/` |
| EN | `/en/` | `/en/services/` wait — URL stays `/en/servicios/`\* |
| RU | `/ru/` | `/ru/servicios/` |

\* URL paths are NOT translated by default. To translate paths, extend `localePath()` in `src/i18n/translations.ts`.

## Adding a new locale

1. Add to `src/i18n/translations.ts` → `Locale` type + translations block
2. Add to `astro.config.mjs` → `i18n.locales`
3. Duplicate page files in `src/pages/[lang]/` or extend `getStaticPaths()`
4. Add legal content files: `src/content/legal/*.{newlang}.md`
5. Run locale-parity gate to verify

## Key architectural decisions (ADR-012)

| Rule | Why |
|------|-----|
| `lang` always from `getStaticPaths` props | Astro bug #14228: `Astro.currentLocale` returns wrong locale on SSG index pages |
| `content.config.ts` optional-first zod | Astro bug #14317: `legacy.collections` removed; optional fields prevent batch build failures when content is incomplete |
| Legal pages as content collections | Forces locale parity — missing files = build failure caught by gate |
| All contact data from `siteConfig` | Zero hardcoded contact = passes validate-hardcoded-contact gate out of the box |
| `@import "tailwindcss"` (not `@tailwind`) | Tailwind v4 CSS-first API |
| `@plugin "daisyui"` in CSS | DaisyUI v5 CSS-first API |

## File structure

```
src/
├── config/
│   └── site.config.ts      ← EDIT THIS FIRST
├── i18n/
│   └── translations.ts     ← UI strings for all locales
├── styles/
│   └── global.css          ← Tailwind v4 + DaisyUI v5 + custom theme
├── layouts/
│   └── BaseLayout.astro    ← Root layout with hreflang, canonical, GTM
├── components/
│   ├── Header.astro
│   ├── Footer.astro
│   └── HeroSection.astro   ← Demo DaisyUI v5 component
├── content/
│   └── legal/              ← Legal docs (9 files: 3 types × 3 locales)
│       ├── politica-privacidad.es.md
│       ├── politica-cookies.es.md
│       ├── aviso-legal.es.md
│       ├── privacy-policy.en.md
│       ├── cookie-policy.en.md
│       ├── legal-notice.en.md
│       ├── politika-konfidentsialnosti.ru.md
│       ├── politika-cookie.ru.md
│       └── yuridicheskoe-uvedomlenie.ru.md
└── pages/
    ├── index.astro                         ← ES home (/)
    ├── servicios/
    │   └── index.astro                     ← ES services (/servicios/)
    ├── legal/
    │   └── [...slug].astro                 ← ES legal renderer
    └── [lang]/
        ├── index.astro                     ← EN/RU home (/en/, /ru/)
        ├── servicios/
        │   └── index.astro                 ← EN/RU services
        └── legal/
            └── [...slug].astro             ← EN/RU legal renderer
```
