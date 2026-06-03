import { useDictionary } from '@/contexts/DictionaryContext'
import type { ObservationTranslations } from '@/types/observation-translations.types'

export const useObservationTranslations = (): ObservationTranslations => {
  const dict = useDictionary()

  
return (dict as any)?.observationModule as ObservationTranslations
}
