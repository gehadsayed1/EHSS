import { useDictionary } from '@/contexts/DictionaryContext'
import { useParams } from 'next/navigation'

/**
 * Central hook for all Inspection module translations.
 * Returns the full dict.inspectionModule namespace with safe optional-chaining access.
 * Never throws — callers use optional chaining: t?.common?.loading
 * 
 * Matches the exact architecture of useRiskTranslations hook.
 */
export const useInspectionTranslations = () => {
  const dict = useDictionary()
  const params = useParams()
  const locale = (params?.lang as string) || 'en'

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inspectionDict = (dict as any)?.inspectionModule as InspectionDict | undefined

  // Return dictionary from JSON files
  return inspectionDict
}

// ─── Lightweight structural type (mirrors en.json / ar.json inspection shape) ────────

export interface InspectionDict {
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
    user: string
    department: string
    assign: string
    confirmDeleteTitle: string
    confirmDeleteMessage: string
    deleteSuccess: string
    deleteFailed: string
    loadFailed: string
    saveFailed: string
    notFound: string
    yes: string
    no: string
    retry: string
    endAndSave: string
    compliant: string
    notCompliant: string
    validation: {
      required: string
    }
  }
  enums: {
    status: Record<string, string>
    type: Record<string, string>
    priority: Record<string, string>
  }
  table: {
    title: string
    filters: string
    search: string
    addNew: string
    export: string
    noInspections: string
    noInspectionsHint: string
    columns: Record<string, string>
    actions: Record<string, string>
    fields: {
      number: string
      type: string
      location: string
      inspector: string
      date: string
      department: string
      status: string
      notes: string
      checklist: string
      name: string
      nameAr: string
      description: string
      descriptionAr: string
    }
    filter: {
      label: string
      searchLabel: string
      clearAll: string
      status: string
      inspector: string
      department: string
      type: string
      fromDate: string
      toDate: string
      allStatuses: string
      allInspectors: string
      allDepartments: string
      allTypes: string
    }
    delete: { title: string; message: string; success: string; failed: string }
    pagination: {
      rowsPerPage: string
      of: string
    }
    snackbar: {
      created: string
      updated: string
      deleted: string
      loadFailed: string
      statusUpdated: string
      statusUpdateFailed: string
    }
  }
  detail: {
    tabs: { overview: string; findings: string; attachments: string; history: string }
    breadcrumb: string
    print: string
    export: string
    loadFailed: string
    notFound: string
    exportFailed: string
  }
  form: {
    addTitle: string
    editTitle: string
    addDescription: string
    editDescription: string
    addTemplateTitle: string
    addTemplateDescription: string
    fields: Record<string, string>
    validation: Record<string, string>
    sections: Record<string, string>
    noteEnglish: string
    noteArabic: string
    documentaryImage: string
    responsibleSignature: string
    signatureDescription: string
  }
  actions: {
    create: string
    edit: string
    delete: string
    view: string
    perform: string
    close: string
    reopen: string
    approve: string
    reject: string
    assign: string
    export: string
    print: string
    editAnswer: string
    approveAnswer: string
    addNewUser: string
  }
  messages: {
    created: string
    updated: string
    deleted: string
    statusUpdated: string
    approved: string
    rejected: string
    assigned: string
    closed: string
    reopened: string
    performStarted: string
    performError: string
    actionFailed: string
    uploadError: string
    uploading: string
    finalizing: string
    finalizingUpload: string
    alreadySubmitted: string
    validation: {
      required: string
      completeAll: string
      signatureRequired: string
    }
  }
  status: {
    open: string
    inProgress: string
    pending: string
    closed: string
    draft: string
    scheduled: string
    completed: string
    cancelled: string
  }
  type: {
    routine: string
    followUp: string
    special: string
    emergency: string
    audit: string
  }
  priority: {
    low: string
    medium: string
    high: string
    critical: string
  }
  findings: {
    title: string
    addFinding: string
    editFinding: string
    deleteFinding: string
    noFindings: string
    noFindingsHint: string
    notes: string
    resultDate: string
    adoptingData: string
    status: Record<string, string>
    actions: Record<string, string>
    correctiveActions: Record<string, string>
    fields: {
      descriptionAr: string
      descriptionEn: string
      recommendation: string
      [key: string]: string
    }
  }
  attachments: {
    title: string
    addAttachment: string
    removeAttachment: string
    noAttachments: string
    types: Record<string, string>
  }
  statistics: {
    title: string
    subtitle: string
    loadFailed: string
    noData: string
    cards: Record<string, string>
    charts: Record<string, string>
    filters: Record<string, string>
    actions: Record<string, string>
    status: Record<string, string>
    findings: Record<string, string>
    monthly: Record<string, string>
    findingsTable: Record<string, string>
    severityDistribution: Record<string, string>
    topInspectors: Record<string, string>
  }
  template: {
    addNew: string
  }
  user: {
    fields: {
      fullNameAr: string
      fullName: string
      email: string
      password: string
      department: string
    }
  }
}
