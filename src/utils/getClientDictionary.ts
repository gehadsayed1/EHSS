// Type Imports
import type { Locale } from '@configs/i18n'

// Static dictionary imports for client-side use
import enDictionary from '@/data/dictionaries/en.json'
import frDictionary from '@/data/dictionaries/fr.json'
import arDictionary from '@/data/dictionaries/ar.json'

const dictionaries = {
  en: enDictionary,
  fr: frDictionary,
  ar: arDictionary
}

export const getClientDictionary = (locale: Locale) => dictionaries[locale]
