/**
 * Locale utilities - Single source of truth for locale handling
 */

export function normalizeLocale(lang?: string): 'en' | 'ar' {
  if (!lang) return 'en'
  if (lang === 'ar' || lang === 'en') return lang
  return 'en'
}

export function getLocaleFromParams(params: { lang: string }): 'en' | 'ar' {
  return normalizeLocale(params.lang)
}
