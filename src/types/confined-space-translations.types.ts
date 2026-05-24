export interface ConfinedSpaceTranslations {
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
    approved: string
    active: string
    inactive: string
    rowsPerPage: string
    of: string
    yes: string
    no: string
  }

  list: {
    title: string
    subtitle: string
    newPermit: string
    empty: {
      noResults: string
      noResultsHint: string
      noPermits: string
      noPermitsHint: string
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
      permitNumber: string
      template: string
      location: string
      supervisor: string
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
    location: string
    allLocations: string
    fromDate: string
    toDate: string
    chips: {
      search: string
      status: string
      location: string
      from: string
      to: string
    }
  }

  status: {
    draft: string
    pendingApproval: string
    revisionRequired: string
    approved: string
    readyToStart: string
    inProgress: string
    completed: string
    closed: string
    all: string
  }
  workflow: {
    signSafetySupervisor: string
    startWork: string
    completeWork: string
    closePermit: string
    edit: string
    delete: string
  }
  hazardSeverity: {
    low: string
    medium: string
    high: string
    critical: string
  }

  form: {
    createTitle: string
    createSubtitle: string
    sections: {
      templateTitle: string
      templateSubtitle: string
      locationTitle: string
      locationSubtitle: string
      assignmentTitle: string
      assignmentSubtitle: string
    }
    fields: {
      template: string
      locationEn: string
      locationAr: string
      boundariesEn: string
      boundariesAr: string
      startDate: string
      endDate: string
      supervisor: string
      safetySupervisor: string
      workers: string
    }
    templatePreview: {
      autoHazards: string
      autoConditions: string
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
      workers: string
      gasReadings: string
      timeline: string
    }
    overview: {
      title: string
      fields: {
        permitNumber: string
        template: string
        location: string
        supervisor: string
        safetySupervisor: string
        createdBy: string
        created: string
        status: string
        boundaries: string
        startDate: string
        endDate: string
      }
      closedOn: string
      closedBy: string
    }
    timeline: {
      title: string
      subtitle: string
      permitCreated: string
      permitCreatedDesc: string
      permitClosed: string
      permitClosedDesc: string
      workStarted: string
      workStartedDesc: string
      workCompleted: string
      workCompletedDesc: string
      supervisorSigned: string
      supervisorSignedDesc: string
    }
    workersStats: {
      total: string
      acknowledged: string
      completed: string
    }
    noWorkers: string
  }

  closePermit: {
    button: string
    dialogTitle: string
    warning: string
    signaturePrompt: string
    signatureRequired: string
    closing: string
    cancel: string
    success: string
    failed: string
    unexpectedError: string
  }

  workers: {
    status: {
      assigned: string
      acknowledged: string
      completed: string
    }
    actions: {
      acknowledge: string
      complete: string
    }
    dialogs: {
      acknowledgeTitle: string
      completeTitle: string
      signatureLabel: string
      acknowledgePrompt: string
      completePrompt: string
      confirm: string
      saving: string
      cancel: string
    }
    labels: {
      signatureRequired: string
    }
    errors: {
      acknowledgeFailed: string
      completeFailed: string
      unexpectedError: string
    }
  }

  gasReadings: {
    title: string
    subtitle: string
    addReading: string
    fields: {
      oxygenLevel: string
      flammableGas: string
      carbonMonoxide: string
      hydrogenSulfide: string
      notes: string
    }
    table: {
      columns: {
        readingTime: string
        oxygenLevel: string
        flammableGas: string
        carbonMonoxide: string
        hydrogenSulfide: string
        recordedBy: string
        notes: string
      }
      empty: string
    }
    form: {
      title: string
      save: string
      saving: string
      cancel: string
      success: string
      failed: string
    }
    errors: {
      oxygenRequired: string
      flammableRequired: string
    }
  }

  templates: {
    page: {
      title: string
      subtitle: string
    }
  }

  validation: {
    required: string
    nameRequired: string
    nameArRequired: string
    templateRequired: string
    locationRequired: string
    locationArRequired: string
    boundariesRequired: string
    boundariesArRequired: string
    supervisorRequired: string
    safetySupervisorRequired: string
    startDateRequired: string
    endDateRequired: string
  }
}
