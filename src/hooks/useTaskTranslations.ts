import { useDictionary } from '@/contexts/DictionaryContext'
import type { TaskTranslations } from '@/types/task-translations.types'

export const useTaskTranslations = (): TaskTranslations => {
  const dict = useDictionary()

  
return (dict as any)?.taskModule as TaskTranslations
}
