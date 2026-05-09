import { useDictionary } from '@/contexts/DictionaryContext'

/**
 * Central hook for all Inspection module translations.
 * Returns the full dict.inspectionModule namespace with safe optional-chaining access.
 * Never throws — callers use optional chaining: t?.common?.loading
 * 
 * Translation-centric: relies solely on en.json and ar.json through useDictionary.
 */
export const useInspectionTranslations = () => {
  const dict = useDictionary()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inspectionDict = (dict as any)?.inspectionModule

  return inspectionDict
}
