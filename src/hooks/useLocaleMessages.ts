'use client'

import { useMemo } from 'react'
import { useParams } from 'next/navigation'

import type { Locale } from '@configs/i18n'
import { getClientDictionary } from '@/utils/getClientDictionary'

/**
 * Active locale messages from `en.json` / `ar.json` (static imports).
 * Does not use DictionaryContext — reads JSON directly by `[lang]` route param.
 */
export function useLocaleMessages() {
  const params = useParams()
  const raw = params?.lang
  const lang = (Array.isArray(raw) ? raw[0] : raw) as string | undefined
  const locale: Locale = lang === 'ar' ? 'ar' : 'en'

  return useMemo(() => getClientDictionary(locale), [locale])
}
