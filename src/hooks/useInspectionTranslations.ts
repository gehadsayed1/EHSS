import { useDictionary } from '@/contexts/DictionaryContext'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type TranslationNode = Record<string, any>

const isPlainObject = (value: unknown): value is TranslationNode =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value)

const mergeTranslations = (...sources: TranslationNode[]) =>
  sources.reduce<TranslationNode>((merged, source) => {
    Object.entries(source || {}).forEach(([key, value]) => {
      if (isPlainObject(value) && isPlainObject(merged[key])) {
        merged[key] = mergeTranslations(merged[key], value)
      } else {
        merged[key] = value
      }
    })

    return merged
  }, {})

/**
 * Central hook for all Inspection module translations.
 * Uses module_2.inspections as the canonical namespace and merges the older
 * inspectionModule namespace for legacy screens.
 * Never throws — callers use optional chaining: t?.common?.loading or t?.inspection?.actions?.perform
 *
 * Translation-centric: relies solely on en.json and ar.json through useDictionary.
 */
export const useInspectionTranslations = (): TranslationNode => {
  const dict = useDictionary()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const moduleInspections = (dict as any)?.module_2?.inspections || {}
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inspectionModule = (dict as any)?.inspectionModule || {}
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inspection = (dict as any)?.inspection || {}
  const mergedInspectionModule = mergeTranslations(moduleInspections, inspectionModule)

  return {
    ...mergedInspectionModule,
    inspection,

    // Also provide shared access for backward compatibility
    shared: {
      common: mergedInspectionModule.common || {}
    }
  }
}
