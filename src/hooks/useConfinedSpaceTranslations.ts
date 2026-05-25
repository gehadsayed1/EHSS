import { useDictionary } from '@/contexts/DictionaryContext'
import type { ConfinedSpaceTranslations } from '@/types/confined-space-translations.types'

export const useConfinedSpaceTranslations = (): ConfinedSpaceTranslations => {
  const dict = useDictionary()
  return (dict as any)?.confinedSpaceModule as ConfinedSpaceTranslations
}
