export interface ObservationTranslations {
  common: {
    loading: string
    saving: string
    deleting: string
    cancel: string
    save: string
    delete: string
    edit: string
    add: string
    view: string
    refresh: string
    noResults: string
    unexpectedError: string
    rowsPerPage: string
    of: string
    yes: string
    no: string
    required: string
    optional: string
  }
  list: {
    title: string
    subtitle: string
    newObservation: string
    empty: {
      noResults: string
      noResultsHint: string
      noObservations: string
      noObservationsHint: string
      createFirst: string
    }
    snackbar: {
      deleteSuccess: string
      deleteFailed: string
      createSuccess: string
    }
  }
  table: {
    columns: {
      observationNumber: string
      type: string
      location: string
      reporter: string
      status: string
      actions: string
    }
    empty: string
  }
  filter: {
    label: string
    clearAll: string
    search: string
    searchPlaceholder: string
    status: string
    allStatuses: string
    type: string
    allTypes: string
    fromDate: string
    toDate: string
    assignedTo: string
    allUsers: string
    chips: {
      search: string
      status: string
      type: string
      assignedTo: string
      from: string
      to: string
    }
  }
  status: {
    new: string
    inProgress: string
    completed: string
    closed: string
    all: string
  }
  observationTypes: {
    hazard: string
    incident: string
    complaint: string
    suggestion: string
    question: string
    general: string
  }
  workflow: {
    review: string
    complete: string
    close: string
    edit: string
    delete: string
  }
  form: {
    createTitle: string
    createSubtitle: string
    sections: {
      typeSection: string
      typeSubtitle: string
      locationSection: string
      locationSubtitle: string
      descriptionSection: string
      descriptionSubtitle: string
      signatureSection: string
      signatureSubtitle: string
    }
    fields: {
      observationType: string
      department: string
      site: string
      description: string
      descriptionAr: string
      reporterSignature: string
    }
    actions: {
      create: string
      creating: string
      cancel: string
    }
    errors: {
      createFailed: string
      unexpectedError: string
    }
  }
  detail: {
    tabs: {
      overview: string
      timeline: string
      attachments: string
    }
    overview: {
      title: string
      fields: {
        observationNumber: string
        type: string
        location: string
        reporter: string
        description: string
        createdDate: string
        status: string
      }
      reviewSection: string
      assignedTo: string
      assignedDepartment: string
      correctiveAction: string
      dueDate: string
      reviewerNotes: string
      completionSection: string
      completedBy: string
      completedAt: string
      closeSection: string
      closedBy: string
      closedAt: string
    }
    timeline: {
      title: string
      subtitle: string
      observationCreated: string
      observationCreatedDesc: string
      reviewed: string
      reviewedDesc: string
      completed: string
      completedDesc: string
      closed: string
      closedDesc: string
      empty: string
    }
    attachments: {
      title: string
      subtitle: string
      upload: string
      empty: string
      deleteSuccess: string
      deleteFailed: string
    }
    notFound: string
  }
  review: {
    dialogTitle: string
    signaturePrompt: string
    signatureRequired: string
    fields: {
      urgency: string
      assignedTo: string
      assignedDepartment: string
      dueDate: string
      correctiveAction: string
      correctiveActionAr: string
      reviewerNotes: string
      decision: string
      rejectionReason: string
    }
    approve: string
    reject: string
    submitting: string
    success: string
    failed: string
    cancel: string
  }
  complete: {
    dialogTitle: string
    actionNoteLabel: string
    actionNotePlaceholder: string
    actionSourceLabel: string
    actionSourcePlaceholder: string
    actionNumberLabel: string
    actionNumberPlaceholder: string
    signaturePrompt: string
    signatureRequired: string
    completing: string
    success: string
    failed: string
    cancel: string
  }
  closeDialog: {
    dialogTitle: string
    signaturePrompt: string
    signatureRequired: string
    closing: string
    success: string
    failed: string
    cancel: string
  }
  dashboard: {
    title: string
    subtitle: string
    totalObservations: string
    openObservations: string
    closedObservations: string
    safeObservations: string
    unsafeObservations: string
    overdueObservations: string
    rejectedObservations: string
    avgResolutionDays: string
    observationsByType: string
    statusBreakdown: string
    safetyCultureTitle: string
    safeObservationRate: string
    safe: string
    unsafe: string
    resolved: string
  }
  validation: {
    required: string
    typeRequired: string
    locationRequired: string
    descriptionRequired: string
    signatureRequired: string
    correctiveActionRequired: string
    assignedToRequired: string
  }
}
