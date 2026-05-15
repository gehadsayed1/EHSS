import { useDictionary } from '@/contexts/DictionaryContext'
import type { EquipmentTranslations } from '@/types/equipment/equipment-translations.types'

/**
 * Central hook for all Equipment module translations.
 *
 * Returns the full equipmentModule namespace typed as EquipmentTranslations.
 * Never throws — returns undefined if the namespace is missing (SSR edge case).
 *
 * Usage:
 *   const t = useEquipmentTranslations()
 *   t.list.title
 *   t.types.form.addTitle
 *   t.ppms.complete.button
 *
 * Rules:
 *   - ONLY used in equipment module components
 *   - All UI text must come from t.* — no inline strings
 */
export const useEquipmentTranslations = (): EquipmentTranslations => {
  const dict = useDictionary()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (dict as any)?.equipmentModule as EquipmentTranslations
}
