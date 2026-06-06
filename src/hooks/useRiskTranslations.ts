import { useDictionary } from '@/contexts/DictionaryContext'

/**
 * Central hook for all Risk module translations.
 * Returns the full dict.risk namespace with safe optional-chaining access.
 * Never throws — callers use optional chaining: t?.common?.loading
 */
export const useRiskTranslations = () => {
  const dict = useDictionary()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (dict as any)?.risk as RiskDict | undefined
}

// ── Lightweight structural type (mirrors en.json / ar.json risk shape) ────────

export interface RiskDict {
  common: {
    noResults: string
    noResultsHint: string
    refresh: string
    cancel: string
    delete: string
    edit: string
    view: string
    save: string
    add: string
    create: string
    update: string
    updated: string
    close: string
    back: string
    next: string
    print: string
    export: string
    loading: string
    saving: string
    deleting: string
    notSpecified: string
    unknown: string
    results: string
    resultsPlural: string
    confirmDeleteTitle: string
    confirmDeleteMessage: string
    deleteSuccess: string
    deleteFailed: string
    loadFailed: string
    saveFailed: string
    notFound: string
    locked: string
    overdue: string
    yes: string
    no: string
    score: string
    inherent: string
    residual: string
  }
  enums: {
    likelihood: Record<string, string>
    severity: Record<string, string>
    riskLevel: Record<string, string>
    riskStatus: Record<string, string>
    hazardStatus: Record<string, string>
    controlType: Record<string, string>
    verificationStatus: Record<string, string>
    jsaStatus: Record<string, string>
    effectiveness: Record<string, string>
    decision: Record<string, string>
  }
  table: {
    title: string
    filters: string
    search: string
    addNew: string
    export: string
    noRisks: string
    noRisksHint: string
    columns: Record<string, string>
    actions: Record<string, string>
      filter: {
        label: string
        searchLabel: string
        clearAll: string
        status: string
        department: string
        allStatuses: string
        allDepartments: string
        type: string
        allTypes: string
        chemicalRisks: string
        nonChemicalRisks: string
      }
    delete: { title: string; message: string; success: string; failed: string; failedHasRelated: string }
    snackbar: {
      created: string
      updated: string
      loadFailed: string
      statusUpdated: string
      statusUpdateFailed: string
    }
  }
  detail: {
    tabs: { overview: string; controls: string; assessments: string; reviews: string }
    breadcrumb: string
    print: string
    export: string
    loadFailed: string
    notFound: string
  }
  form: {
    addTitle: string
    editTitle: string
    addDescription: string
    editDescription: string
    steps: Record<string, string>
    type: Record<string, string>
    basicInfo: Record<string, string>
    locationInfo: Record<string, string>
    responsibleParty: Record<string, string>
    chemical: {
      sdsCompletion: string
      sdsSections: string
      sectionCompleted: string
      sdsFileUrl: string
      sdsFileUrlPlaceholder: string
      sdsFileUrlHelper: string
      riskManagementDetails: string
      categories: Record<string, string>
      sections: Record<string, { title: string; tooltip: string; helper: string; placeholder?: string }>
    }
    review: Record<string, string>
    implementationDueDate: string
    status: string
    riskStatusSection: Record<string, string>
    editChemicalTitle: string
    editChemicalCollapse: string
    editChemicalExpand: string
    collapseBtn: string
    editChemicalBtn: string
  }
  overview: Record<string, string>
  controls: {
    title: string
    createControl: string
    addControl: string
    editControl: string
    addControls: string
    controlNumber: string
    removeControl: string
    addAnotherControl: string
    submitControls: string
    submitControlsPlural: string
    submittingControls: string
    submittingControlsPlural: string
    updateControl: string
    updatingControl: string
    loading: string
    loadingData: string
    dialogTitle: string
    viewControl: string
    columns: Record<string, string>
    fields: Record<string, string>
    empty: { title: string; message: string }
    delete: { confirm: string; failed: string }
    snackbar: Record<string, string>
    list: Record<string, string>
    modal: {
      createTitle: string
      editTitle: string
      editingSubtitle: string
      newSubtitle: string
      editingHint: string
      requiredHint: string
      cancel: string
      saving: string
      createButton: string
      updateButton: string
      saveFailed: string
      riskRequired: string
      descriptionRequired: string
      steps: Record<string, string>
      sections: Record<string, string>
      fields: Record<string, string>
      subtitles: Record<string, string>
      review: {
        title: string
        subtitle: string
        sections: Record<string, string>
        fields: Record<string, string>
      }
    }
    verification: Record<string, string>
  }
  assessment: {
    title: string
    conductAssessment: string
    editAssessment: string
    createAssessment: string
    updateAssessment: string
    saveFailed: string
    deleteFailed: string
    fields: Record<string, string>
    columns: Record<string, string>
    empty: { title: string; message: string }
  }
  review: {
    title: string
    addReview: string
    addFirstReview: string
    closeRisk: string
    reopenRisk: string
    dialogTitle: string
    dialogSubtitle: string
    updateRequired: string
    nextReview: string
    lockedTooltip: string
    deleteTooltip: string
    reviewCount: string
    reviewCountPlural: string
    createFailed: string
    fields: Record<string, string>
    empty: { title: string; message: string }
    closed: Record<string, string>
    reopen: Record<string, string>
    snackbar: Record<string, string>
    validation: Record<string, string>
    monitoring: {
      title: string
      subtitle: string
      searchPlaceholder: string
      noReviews: string
      noReviewsHint: string
    columns: Record<string, string>
    }
  }
  jsa: {
    title: string
    subtitle: string
    createJsa: string
    searchPlaceholder: string
    editDialogTitle: string
    columns: Record<string, string>
    empty: { title: string; message: string }
    statusFilter: Record<string, string>
    tooltips: Record<string, string>
    snackbar: Record<string, string>
    form: Record<string, string>
    wizard: Record<string, string>
    delete: {
      title: string
      message: string
      messageFallback: string
      confirm: string
      deleting: string
      cancel: string
    }
  }
  hazard: {
    title: string
    subtitle: string
    identifyHazard: string
    searchPlaceholder: string
    columns: Record<string, string>
    empty: { title: string; message: string }
    statusFilter: Record<string, string>
    sourceFilter: Record<string, string>
    tooltips: Record<string, string>
    snackbar: Record<string, string>
    linkRisk: Record<string, string>
    detail: {
      breadcrumb: string
      back: string
      edit: string
      delete: string
      loadFailed: string
      notFound: string
      deletedSuccess: string
      deleteFailed: string
      updatedSuccess: string
      controlsChip: string
      controlsChipPlural: string
      sections: Record<string, string>
      fields: Record<string, string>
      controls: Record<string, string>
      controlTypes: Record<string, string>
    }
    modal: {
      createTitle: string
      editTitle: string
      editingSubtitle: string
      newSubtitle: string
      stepIndicator: string
      cancel: string
      back: string
      next: string
      saving: string
      createButton: string
      updateButton: string
      saveFailed: string
      steps: Record<string, string>
      validation: Record<string, string>
    }
    form: {
      sections: Record<string, string>
      fields: Record<string, string>
      hazardTypeOptions: string[]
      sourceOptions: Record<string, string>
      statusOptions: Record<string, string>
    }
    riskLink: Record<string, string>
    controlsStep: {
      title: string
      subtitle: string
      noControlsTitle: string
      noControlsHint: string
      controlLabel: string
      controlType: string
      requiredPPE: string
      descriptionEn: string
      descriptionAr: string
      descriptionEnPlaceholder: string
      removeControl: string
      addControl: string
      types: Record<string, string>
    }
    review: {
      title: string
      subtitle: string
      sections: Record<string, string>
      fields: Record<string, string>
      noControls: string
    }
  }
  statistics: {
    title: string
    subtitle: string
    loadFailed: string
    noData: string
    cards: Record<string, string>
    highRiskHazardTitle: string
    charts: Record<string, string>
    progress: Record<string, string>
    tooltip: Record<string, string>
  }
  attachments: {
    sectionTitle: string
    sectionSubtitle: string
    uploadButton: string
    uploading: string
    uploadSuccess: string
    uploadFailed: string
    deleteSuccess: string
    deleteFailed: string
    loadFailed: string
    empty: string
    preview: string
    openFile: string
    uploadedBy: string
    previewNotAvailable: string
    fileSelected: string
    createFirstTitle: string
    createFirstHint: string
    dropzone: { title: string; hint: string }
    fields: { description: string; descriptionAr: string; descriptionPlaceholder: string }
    validation: { fileTooLarge: string; fileTypeNotAllowed: string }
  }
}
