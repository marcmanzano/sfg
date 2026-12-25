// Supported locales. The URL prefix is the locale code (e.g. /ca/, /nl-be/).
// Catalan is the source language: articles are written in Catalan first and
// then translated by the daily pipeline into every other locale.

export const LOCALES = ['ca', 'es', 'en', 'fr', 'de', 'nl-be', 'nl', 'it', 'ar', 'zh', 'ja'] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'ca';

export interface LocaleMeta {
  /** Native language name, shown in the language switcher. */
  name: string;
  /** Short label for compact switchers. */
  short: string;
  /** BCP-47 tag used in <html lang> and hreflang. */
  hreflang: string;
  /** Locale used for Intl date/number formatting. */
  intl: string;
  dir: 'ltr' | 'rtl';
  /** English name of the language, used in AI translation prompts. */
  english: string;
}

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  ca: { name: 'Català', short: 'CA', hreflang: 'ca', intl: 'ca-ES', dir: 'ltr', english: 'Catalan' },
  es: { name: 'Español', short: 'ES', hreflang: 'es', intl: 'es-ES', dir: 'ltr', english: 'Spanish (Spain)' },
  en: { name: 'English', short: 'EN', hreflang: 'en', intl: 'en-GB', dir: 'ltr', english: 'English (British spelling)' },
  fr: { name: 'Français', short: 'FR', hreflang: 'fr', intl: 'fr-FR', dir: 'ltr', english: 'French' },
  de: { name: 'Deutsch', short: 'DE', hreflang: 'de', intl: 'de-DE', dir: 'ltr', english: 'German' },
  'nl-be': { name: 'Vlaams', short: 'VL', hreflang: 'nl-BE', intl: 'nl-BE', dir: 'ltr', english: 'Flemish (Belgian Dutch)' },
  nl: { name: 'Nederlands', short: 'NL', hreflang: 'nl-NL', intl: 'nl-NL', dir: 'ltr', english: 'Dutch (Netherlands)' },
  it: { name: 'Italiano', short: 'IT', hreflang: 'it', intl: 'it-IT', dir: 'ltr', english: 'Italian' },
  ar: { name: 'العربية', short: 'AR', hreflang: 'ar', intl: 'ar', dir: 'rtl', english: 'Modern Standard Arabic' },
  zh: { name: '中文', short: '中文', hreflang: 'zh-Hans', intl: 'zh-CN', dir: 'ltr', english: 'Simplified Chinese' },
  ja: { name: '日本語', short: '日本語', hreflang: 'ja', intl: 'ja-JP', dir: 'ltr', english: 'Japanese' },
};

export function isLocale(value: string | undefined): value is Locale {
  return !!value && (LOCALES as readonly string[]).includes(value);
}
