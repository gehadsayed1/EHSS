import { useDictionary } from '@/contexts/DictionaryContext'

/**
 * Central hook for all Lookups module translations.
 * Returns the full dict.lookups namespace with safe optional-chaining access.
 * Never throws — callers use optional chaining: t?.common?.loading
 */
export const useLookupsTranslations = () => {
  const dict = useDictionary()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (dict as any)?.lookups as LookupsDict | undefined
}

// ── Lightweight structural type (mirrors en.json / ar.json lookups shape) ─────

export interface LookupsDict {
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
    activate: string
    deactivate: string
    yes: string
    no: string
  }
  activities: {
    title: string
    subtitle: string
    addNew: string
    noItems: string
    noItemsHint: string
    columns: {
      code: string
      name: string
      description: string
      displayOrder: string
      status: string
      createdAt: string
      actions: string
    }
    filter: {
      searchLabel: string
      status: string
      allStatuses: string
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
      toggleSuccess: string
      toggleFailed: string
    }
    form: {
      addTitle: string
      editTitle: string
      subtitle: string
      code: string
      name: string
      nameAr: string
      description: string
      descriptionAr: string
      displayOrder: string
      isActive: string
      identitySection: string
      identitySectionSubtitle: string
      nameSection: string
      nameSectionSubtitle: string
      descriptionSection: string
      descriptionSectionSubtitle: string
    }
  }
  regions: {
    title: string
    subtitle: string
    addNew: string
    noItems: string
    noItemsHint: string
    columns: {
      code: string
      name: string
      description: string
      displayOrder: string
      cities: string
      status: string
      createdAt: string
      actions: string
    }
    filter: {
      searchLabel: string
      status: string
      allStatuses: string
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
      toggleSuccess: string
      toggleFailed: string
    }
    form: {
      addTitle: string
      editTitle: string
      subtitle: string
      code: string
      name: string
      nameAr: string
      description: string
      descriptionAr: string
      displayOrder: string
      isActive: string
      identitySection: string
      identitySectionSubtitle: string
      nameSection: string
      nameSectionSubtitle: string
      descriptionSection: string
      descriptionSectionSubtitle: string
    }
  }
  cities: {
    title: string
    subtitle: string
    addNew: string
    noItems: string
    noItemsHint: string
    columns: {
      code: string
      name: string
      region: string
      displayOrder: string
      status: string
      createdAt: string
      actions: string
    }
    filter: {
      searchLabel: string
      status: string
      allStatuses: string
      region: string
      allRegions: string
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
      toggleSuccess: string
      toggleFailed: string
    }
    form: {
      addTitle: string
      editTitle: string
      subtitle: string
      code: string
      name: string
      nameAr: string
      regionCode: string
      displayOrder: string
      isActive: string
      identitySection: string
      identitySectionSubtitle: string
      nameSection: string
      nameSectionSubtitle: string
      regionSection: string
      regionSectionSubtitle: string
    }
  }
  statistics: {
    title: string
    subtitle: string
    loadFailed: string
    distribution: string
    relationshipGraph: string
    relationshipGraphSubtitle: string
    citiesPerRegion: string
    citiesPerRegionSubtitle: string
    noCities: string
    active: string
    inactive: string
    cards: {
      activities: string
      cities: string
      regions: string
    }
    recentActivities: string
    deleteDialog: {
      title: string
      message: string
      regionUpdated: string
      regionCreated: string
      cityUpdated: string
      cityCreated: string
      activityUpdated: string
      activityCreated: string
      deleteSuccess: string
      deleteFailed: string
    }
  }
  tabs: {
    activities: string
    cities: string
    regions: string
  }
  page: {
    title: string
    subtitle: string
  }
}
