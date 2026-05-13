import { useDictionary } from '@/contexts/DictionaryContext'

/**
 * Central hook for Environmental Templates module translations.
 * Returns the full dict.envTemplates namespace with safe optional-chaining access.
 * Never throws — callers use optional chaining: t?.common?.loading
 */
export const useEnvTemplatesTranslations = () => {
  const dict = useDictionary()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (dict as any)?.envTemplates as EnvTemplatesDict | undefined
}

// ── Lightweight structural type (mirrors en.json / ar.json envTemplates shape) ─

export interface EnvTemplatesDict {
  common: {
    noResults: string
    noResultsHint: string
    refresh: string
    cancel: string
    delete: string
    edit: string
    save: string
    add: string
    loading: string
    saving: string
    deleting: string
    results: string
    confirmDeleteTitle: string
    confirmDeleteMessage: string
    deleteSuccess: string
    deleteFailed: string
    loadFailed: string
    saveFailed: string
    active: string
    inactive: string
    yes: string
    no: string
  }
  page: {
    title: string
    subtitle: string
  }
  list: {
    title: string
    subtitle: string
    addNew: string
    noItems: string
    noItemsHint: string
    columns: {
      name: string
      caseType: string
      requirements: string
      status: string
      createdAt: string
      actions: string
    }
    filter: {
      searchLabel: string
      status: string
      allStatuses: string
      caseType: string
      allCaseTypes: string
      label: string
      clearAll: string
    }
    delete: {
      title: string
      message: string
      success: string
      failed: string
    }
    snackbar: {
      created: string
      updated: string
      loadFailed: string
    }
  }
  form: {
    addTitle: string
    editTitle: string
    subtitle: string
    name: string
    nameAr: string
    description: string
    descriptionAr: string
    caseType: string
    isActive: string
    identitySection: string
    identitySectionSubtitle: string
    nameSection: string
    nameSectionSubtitle: string
    descriptionSection: string
    descriptionSectionSubtitle: string
    requirementsSection: string
    requirementsSectionSubtitle: string
    addRequirement: string
    requirement: string
    requirementAr: string
    correctiveAction: string
    correctiveActionAr: string
    noRequirements: string
    requirementNumber: string
  }
}
