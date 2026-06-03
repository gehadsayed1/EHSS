import { useDictionary } from '@/contexts/DictionaryContext'
import type { WorkPermitTranslations } from '@/types/work-permit-translations.types'

export const useWorkPermitTranslations = (): WorkPermitTranslations => {
  const dict = useDictionary()
  return (dict as any)?.workPermitModule as WorkPermitTranslations
}
