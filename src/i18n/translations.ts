/**
 * translations.ts — UI string translations for the golden template.
 *
 * CONVENTION
 * ──────────
 * Add strings here when they appear in components (nav labels, CTA text, form
 * labels, legal link text, cookie banner copy, etc.).
 *
 * Never hardcode display text in .astro components — always import from here.
 *
 * ADDING A NEW LOCALE
 * ───────────────────
 * 1. Add the locale key to the `Locale` type (e.g. `'ua'`).
 * 2. Duplicate an existing locale block and translate.
 * 3. Update `astro.config.mjs` → `i18n.locales` array.
 * 4. Update `site.config.ts` → `locales` array.
 * 5. Re-run the locale-parity gate: `bash scripts/gates/locale-parity.sh dist/ --severity BLOCK`.
 */

export type Locale = 'es' | 'en' | 'ru';

type TranslationKey = keyof (typeof translations)['es'];

/** Supported locales (mirrors astro.config.mjs + site.config.ts). */
export const SUPPORTED_LOCALES: Locale[] = ['es', 'en', 'ru'];

/** Default / fallback locale. Must match astro.config.mjs `defaultLocale`. */
export const DEFAULT_LOCALE: Locale = 'es';

// ─────────────────────────────────────────────────────────────────────────────
// TRANSLATION STRINGS
// ─────────────────────────────────────────────────────────────────────────────

export const translations = {
  es: {
    // Navigation
    'nav.home': 'Inicio',
    'nav.services': 'Servicios',
    'nav.legal': 'Legal',
    'nav.contact': 'Contacto',

    // CTAs
    'cta.quote': 'Solicitar presupuesto',
    'cta.whatsapp': 'WhatsApp',
    'cta.call': 'Llamar ahora',
    'cta.learnMore': 'Saber más',
    'cta.more': 'Ver todos los servicios',

    // Legal page links (used in footer + cookie banner)
    'legal.privacy': 'Política de privacidad',
    'legal.cookies': 'Política de cookies',
    'legal.legalNotice': 'Aviso legal',

    // Cookie banner
    'cookies.title': 'Usamos cookies',
    'cookies.description':
      'Usamos cookies propias y de terceros para mejorar tu experiencia. Puedes aceptarlas o configurarlas.',
    'cookies.accept': 'Aceptar',
    'cookies.reject': 'Rechazar',
    'cookies.manage': 'Configurar',
    'cookies.learnMore': 'Más información',

    // Hero section (replace with real copy per project)
    'hero.headline': 'REPLACE — Titular principal con keyword primaria',
    'hero.subheadline': 'REPLACE — Subtítulo con propuesta de valor en una frase.',

    // Footer
    'footer.rights': 'Todos los derechos reservados.',
    'footer.language': 'Idioma',

    // Service page
    'service.title': 'Nuestros servicios',
    'service.description': 'Descripción del servicio principal.',

    // 404
    '404.title': 'Página no encontrada',
    '404.description': 'Lo sentimos, esta página no existe.',
    '404.back': 'Volver al inicio',
  },

  en: {
    // Navigation
    'nav.home': 'Home',
    'nav.services': 'Services',
    'nav.legal': 'Legal',
    'nav.contact': 'Contact',

    // CTAs
    'cta.quote': 'Get a quote',
    'cta.whatsapp': 'WhatsApp',
    'cta.call': 'Call now',
    'cta.learnMore': 'Learn more',
    'cta.more': 'View all services',

    // Legal page links
    'legal.privacy': 'Privacy Policy',
    'legal.cookies': 'Cookie Policy',
    'legal.legalNotice': 'Legal Notice',

    // Cookie banner
    'cookies.title': 'We use cookies',
    'cookies.description':
      'We use our own and third-party cookies to improve your experience. You can accept them or manage your preferences.',
    'cookies.accept': 'Accept',
    'cookies.reject': 'Reject',
    'cookies.manage': 'Manage',
    'cookies.learnMore': 'Learn more',

    // Hero
    'hero.headline': 'REPLACE — Main headline with primary keyword',
    'hero.subheadline': 'REPLACE — Subheadline with value proposition in one sentence.',

    // Footer
    'footer.rights': 'All rights reserved.',
    'footer.language': 'Language',

    // Service page
    'service.title': 'Our services',
    'service.description': 'Main service description.',

    // 404
    '404.title': 'Page not found',
    '404.description': 'Sorry, this page does not exist.',
    '404.back': 'Back to home',
  },

  ru: {
    // Navigation
    'nav.home': 'Главная',
    'nav.services': 'Услуги',
    'nav.legal': 'Правовая информация',
    'nav.contact': 'Контакты',

    // CTAs
    'cta.quote': 'Запросить смету',
    'cta.whatsapp': 'WhatsApp',
    'cta.call': 'Позвонить',
    'cta.learnMore': 'Узнать больше',
    'cta.more': 'Все услуги',

    // Legal page links
    'legal.privacy': 'Политика конфиденциальности',
    'legal.cookies': 'Политика cookies',
    'legal.legalNotice': 'Юридическая информация',

    // Cookie banner
    'cookies.title': 'Мы используем cookies',
    'cookies.description':
      'Мы используем собственные и сторонние cookies для улучшения вашего опыта. Вы можете принять их или настроить.',
    'cookies.accept': 'Принять',
    'cookies.reject': 'Отклонить',
    'cookies.manage': 'Настроить',
    'cookies.learnMore': 'Подробнее',

    // Hero
    'hero.headline': 'REPLACE — Главный заголовок с ключевым словом',
    'hero.subheadline': 'REPLACE — Подзаголовок с ценностным предложением в одном предложении.',

    // Footer
    'footer.rights': 'Все права защищены.',
    'footer.language': 'Язык',

    // Service page
    'service.title': 'Наши услуги',
    'service.description': 'Описание основной услуги.',

    // 404
    '404.title': 'Страница не найдена',
    '404.description': 'Извините, эта страница не существует.',
    '404.back': 'На главную',
  },
} as const satisfies Record<Locale, Record<string, string>>;

// ─────────────────────────────────────────────────────────────────────────────
// HELPER
// ─────────────────────────────────────────────────────────────────────────────

/**
 * `t(lang, key)` — translate a key for the given locale.
 *
 * Falls back to `DEFAULT_LOCALE` ('es') if the locale is unknown.
 * Falls back to the key itself if the key is missing (never throws).
 *
 * @example
 *   import { t } from '@/i18n/translations';
 *   const label = t(lang, 'cta.quote');
 */
export function t(lang: string, key: TranslationKey): string {
  const locale = (SUPPORTED_LOCALES as string[]).includes(lang)
    ? (lang as Locale)
    : DEFAULT_LOCALE;
  return translations[locale][key] ?? translations[DEFAULT_LOCALE][key] ?? key;
}

/**
 * `localePath(lang, path)` — prefix a path with the locale segment.
 *
 * ADR-012 / astro.config.mjs `prefixDefaultLocale: true`:
 * ALL locales (including the default 'es') are served under their prefix.
 *   /es/  →  default locale
 *   /en/  →  English
 *   /ru/  →  Russian
 *
 * This is required for locale-parity gate compatibility — without the prefix,
 * the default locale's content pages appear as fake locales in dist/.
 *
 * @example
 *   localePath('es', '/servicios/')   → '/es/servicios/'
 *   localePath('en', '/servicios/')   → '/en/servicios/'
 *   localePath('ru', '/')             → '/ru/'
 */
export function localePath(lang: string, path: string): string {
  return `/${lang}${path}`;
}

/**
 * `getLegalUrls(lang, legal)` — build locale-aware legal page URLs.
 *
 * Ensures cookie/privacy/legal-notice links always point to the
 * correct locale path, regardless of which locale the visitor is in.
 *
 * @param lang    - current locale (e.g. 'ru')
 * @param legal   - the `legal` block from siteConfig
 */
export function getLegalUrls(
  lang: string,
  legal: { cookiePolicyUrl: string; privacyPolicyUrl: string; legalNoticeUrl: string },
) {
  return {
    cookies: localePath(lang, legal.cookiePolicyUrl),
    privacy: localePath(lang, legal.privacyPolicyUrl),
    legal: localePath(lang, legal.legalNoticeUrl),
  };
}
