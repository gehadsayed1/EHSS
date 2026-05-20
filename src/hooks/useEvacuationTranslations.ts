import { useDictionary } from '@/contexts/DictionaryContext'
import type { EvacuationTranslations } from '@/types/smss/evacuation-translations.types'

/**
 * Central hook for all Evacuation module translations.
 *
 * Returns the full evacuationModule namespace typed as EvacuationTranslations.
 * Never throws — returns undefined if the namespace is missing (SSR edge case).
 *
 * Usage:
 *   const t = useEvacuationTranslations()
 *   t.list.title
 *   t.status.planned
 *   t.form.fields.location
 *
 * Rules:
 *   - ONLY used in evacuation components
 *   - All UI text must come from t.* — no inline strings
 */
export const useEvacuationTranslations = (): EvacuationTranslations => {
  const dict = useDictionary()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (dict as any)?.evacuationModule as EvacuationTranslations
}
