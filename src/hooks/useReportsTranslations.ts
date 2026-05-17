import { useDictionary } from '@/contexts/DictionaryContext'

/**
 * Central hook for all Reports module translations.
 * Returns the full dict.reports namespace with safe optional-chaining access.
 * Never throws — callers use optional chaining: t?.common?.loading
 */
export const useReportsTranslations = () => {
  const dict = useDictionary()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (dict as any)?.reports as ReportsDict | undefined
}

// ── Structural type (mirrors en.json / ar.json reports shape) ─────────────────

export interface ReportsDict {
  common: {
    noResults: string
    noResultsHint: string
    refresh: string
    cancel: string
    delete: string
    edit: string
    save: string
    add: string
    create: string
    update: string
    close: string
    loading: string
    saving: string
    deleting: string
    downloading: string
    generating: string
    confirmDeleteTitle: string
    confirmDeleteMessage: string
    deleteSuccess: string
    deleteFailed: string
    loadFailed: string
    saveFailed: string
    yes: string
    no: string
    active: string
    inactive: string
    allDepartments: string
    nameEn: string
    nameAr: string
    descriptionEn: string
    descriptionAr: string
  }
  enums: {
    format: Record<string, string>
    period: Record<string, string>
    scheduleStatus: Record<string, string>
    dayOfWeek: Record<string, string>
    kpiCategory: Record<string, string>
    kpiType: Record<string, string>
  }
  dashboard: {
    title: string
    subtitle: string
    cards: Record<string, string>
    sections: Record<string, string>
    activity: Record<string, string>
    quickActions: Record<string, string>
  }
  list: {
    title: string
    subtitle: string
    generateButton: string
    searchPlaceholder: string
    typeFilter: string
    allTypes: string
    fromDate: string
    toDate: string
    clearFilters: string
    noItems: string
    noItemsHint: string
    columns: Record<string, string>
    actions: Record<string, string>
    snackbar: Record<string, string>
  }
  generator: {
    title: string
    subtitle: string
    step1: string
    step2: string
    step3: string
    step4: string
    selectCategory: string
    selectCategoryHint: string
    selectReportHint: string
    configureHint: string
    reviewTitle: string
    reviewHint: string
    startOver: string
    backToCategories: string
    back: string
    reviewReport: string
    reportParameters: string
    noTemplateRequired: string
    notSpecified: string
    readyToGenerate: string
    generateHint: string
    fileFormat: string
    csvDocument: string
    backToConfigure: string
    ready: string
    reportCount: string
    reportCountSingular: string
    allLocations: string
    noTemplates: string
    noTemplatesHint: string
    selectTemplateHint: string
    templateOptional: string
    templateLabel: string
    templateRequiredHint: string
    reportTitle: string
    outputFormat: string
    generateButton: string
    snackbar: Record<string, string>
    fields: Record<string, string>
  }
  templates: {
    title: string
    subtitle: string
    addButton: string
    searchPlaceholder: string
    noItems: string
    noItemsHint: string
    columns: Record<string, string>
    form: Record<string, string>
    snackbar: Record<string, string>
  }
  schedules: {
    title: string
    subtitle: string
    addButton: string
    searchPlaceholder: string
    noItems: string
    noItemsHint: string
    columns: Record<string, string>
    form: Record<string, string>
    actions: Record<string, string>
    snackbar: Record<string, string>
    validation: Record<string, string>
  }
  kpis: {
    title: string
    subtitle: string
    addButton: string
    searchPlaceholder: string
    noItems: string
    noItemsHint: string
    columns: Record<string, string>
    form: Record<string, string>
    snackbar: Record<string, string>
    validation: Record<string, string>
  }
  prebuilt: {
    title: string
    subtitle: string
    csvExport: string
    dateRange: string
    downloadButton: string
    startDate: string
    endDate: string
    snackbar: Record<string, string>
    reports: Record<string, { title: string; description: string }>
  }
}
