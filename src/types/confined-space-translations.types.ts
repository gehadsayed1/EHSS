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
    required: string
    optional: string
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
    approved: string
    inProgress: string
    completed: string
    closed: string
    all: string
  }
  workflow: {
    title: string
    nextAction: string
    allDone: string
    signSafetySupervisor: string
    startWork: string
    completeWork: string
    closePermit: string
    edit: string
    delete: string
    actionSuccessful: string
    actionFailed: string
    unexpectedError: string
    signatureRequired: string
  }
  guardReasons: {
    guardEntryConditionsNotMet: string
    guardNoHazards: string
    guardNoRequiredPpe: string
    guardWorkersNotAcknowledged: string
    guardWorkersNotCompleted: string
    guardSafetySupervisorNotSigned: string
    guardNotPendingApproval: string
    guardNotInProgress: string
    guardNotCompleted: string
    guardWorkNotStarted: string
    guardWorkAlreadyStarted: string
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
      durationTitle: string
      durationSubtitle: string
      workersTitle: string
      workersSubtitle: string
    }
    permitNumberLabel: string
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
        entryConditions: string
      }
      hazardsSectionTitle: string
      sourcePrefix: string
      controlPrefix: string
      ppeSectionTitle: string
      safetySectionTitle: string
      workersSectionTitle: string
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
      empty: string
    }
    workersStats: {
      total: string
      acknowledged: string
      completed: string
    }
    notFound: string
    noWorkers: string
    phaseIndicator: {
      title: string
      draft: string
      review: string
      active: string
      done: string
      locked: string
    }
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
    list: {
      title: string
      subtitle: string
      addNew: string
      noItems: string
      noItemsHint: string
      columns: {
        name: string
        hazards: string
        conditions: string
        status: string
        createdAt: string
        actions: string
      }
      filter: {
        searchLabel: string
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
      }
    }
    form: {
      editTitle: string
      addTitle: string
      subtitle: string
      name: string
      nameAr: string
      identitySection: string
      identitySectionSubtitle: string
      descriptionSection: string
      descriptionSectionSubtitle: string
      description: string
      descriptionAr: string
      hazardsSection: string
      hazardsSectionSubtitle: string
      noHazards: string
      hazardNumber: string
      hazard: string
      hazardAr: string
      source: string
      sourceAr: string
      severity: string
      control: string
      controlAr: string
      addHazard: string
      entryConditionsSection: string
      entryConditionsSectionSubtitle: string
      noConditions: string
      conditionNumber: string
      condition: string
      conditionAr: string
      requirement: string
      requirementAr: string
      addCondition: string
      ppeSection: string
      ppeSectionSubtitle: string
      noPpe: string
      ppeItem: string
      addPpe: string
      safetyRequirementsSection: string
      safetyRequirementsSectionSubtitle: string
      noSafetyRequirements: string
      safetyItem: string
      addSafetyRequirement: string
    }
  }

  dashboard: {
    title: string
    subtitle: string
    totalPermits: string
    activePermits: string
    inProgress: string
    completed: string
    permitStatusBreakdown: string
    draft: string
    closed: string
    workerSummary: string
    totalWorkers: string
    acknowledged: string
    workersCompleted: string
    completionRate: string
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
