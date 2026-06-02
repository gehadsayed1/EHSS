export interface WorkPermitTranslations {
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
      executor: string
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
    executor: string
    allExecutors: string
    fromDate: string
    toDate: string
  }

  status: {
    draft: string
    pending: string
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
    groupSupervisorInfo: string
    signGroupSupervisor: string
    approveSupervisor: string
    approveSafetyManager: string
    startWork: string
    completeWork: string
    closePermit: string
  }

  form: {
    createTitle: string
    createSubtitle: string
    sections: {
      templateTitle: string
      templateSubtitle: string
      assignmentTitle: string
      assignmentSubtitle: string
    }
    fields: {
      template: string
      locationEn: string
      locationAr: string
      startDate: string
      endDate: string
      executor: string
      safetySupervisor: string
      deptHead: string
      groupSupervisor: string
      workers: string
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
      requirements: string
      workers: string
      timeline: string
    }
    overview: {
      title: string
      fields: {
        permitNumber: string
        template: string
        location: string
        executor: string
        safetySupervisor: string
        deptHead: string
        groupSupervisor: string
        createdBy: string
        created: string
        status: string
        startDate: string
        endDate: string
      }
    }
    timeline: {
      title: string
      subtitle: string
      permitCreated: string
      permitCreatedDesc: string
      permitCreated: string
      permitCreatedDesc: string
      deptHeadSigned: string
      deptHeadSignedDesc: string
      groupSupervisorSigned: string
      groupSupervisorSignedDesc: string
      safetySupervisorSigned: string
      safetySupervisorSignedDesc: string
      workStarted: string
      workStartedDesc: string
      executorCompleted: string
      executorCompletedDesc: string
      safetyManagerSigned: string
      safetyManagerSignedDesc: string
      empty: string
    }
    notFound: string
    noWorkers: string
    noRequirements: string
  }

  requirements: {
    title: string
    subtitle: string
    columns: {
      category: string
      name: string
      status: string
      note: string
    }
    status: {
      checked: string
      unchecked: string
    }
    actions: {
      check: string
      uncheck: string
    }
  }

  signDialog: {
    title: string
    prompt: string
    signatureRequired: string
    submitting: string
    cancel: string
    confirm: string
    success: string
    failed: string
  }

  validation: {
    required: string
    nameRequired: string
    nameArRequired: string
    templateRequired: string
    locationRequired: string
    startDateRequired: string
    endDateRequired: string
  }
}
