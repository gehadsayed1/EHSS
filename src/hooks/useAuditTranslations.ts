import { useDictionary } from '@/contexts/DictionaryContext'

/**
 * Central hook for all Audit module translations.
 * Returns both auditModule and audit namespaces merged for complete access.
 * Never throws — callers use optional chaining: t?.common?.loading or t?.audit?.actions?.perform
 */
export const useAuditTranslations = () => {
  const dict = useDictionary()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const auditModule = (dict as any)?.auditModule || {}
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const audit = (dict as any)?.audit || {}

  return {
    ...auditModule,
    audit,
    shared: {
      common: auditModule.common || {}
    }
  }
}
