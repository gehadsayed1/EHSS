import { useDictionary } from '@/contexts/DictionaryContext'
import type { EnvironmentalTranslations } from '@/types/environmental-translations.types'

/**
 * Central hook for all Environmental Cases module translations.
 *
 * Returns the full environmentalModule namespace typed as EnvironmentalTranslations.
 * Never throws — returns undefined if the namespace is missing (SSR edge case).
 *
 * Usage:
 *   const t = useEnvironmentalTranslations()
 *   t.list.title
 *   t.requirements.actions.complete
 *   t.closeCase.button
 *
 * Rules:
 *   - ONLY used in environmental-cases components
 *   - NEVER use useInspectionTranslations inside environmental module
 *   - All UI text must come from t.* — no inline strings
 */
export const useEnvironmentalTranslations = (): EnvironmentalTranslations => {
  const dict = useDictionary()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (dict as any)?.environmentalModule as EnvironmentalTranslations
}
