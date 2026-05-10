import { useDictionary } from '@/contexts/DictionaryContext'

/**
 * Central hook for all Inspection module translations.
 * Returns both inspectionModule and inspection namespaces merged for complete access.
 * Never throws — callers use optional chaining: t?.common?.loading or t?.inspection?.actions?.perform
 * 
 * Translation-centric: relies solely on en.json and ar.json through useDictionary.
 */
export const useInspectionTranslations = () => {
  const dict = useDictionary()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inspectionModule = (dict as any)?.inspectionModule || {}
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inspection = (dict as any)?.inspection || {}

  // Merge both sections for complete access
  return {
    ...inspectionModule,
    inspection,
    // Also provide shared access for backward compatibility
    shared: {
      common: inspectionModule.common || {}
    }
  }
}
