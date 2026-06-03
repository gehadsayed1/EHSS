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
    templates: string
    types: string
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
      locationTitle: string
      locationSubtitle: string
      durationTitle: string
      durationSubtitle: string
      assignmentTitle: string
      assignmentSubtitle: string
      workersTitle: string
      workersSubtitle: string
    }
    fields: {
      template: string
      site: string
      department: string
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
      back: string
      next: string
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
    siteRequired: string
    departmentRequired: string
    executorRequired: string
    startDateRequired: string
    endDateRequired: string
    displayOrderMin: string
  }

  settings: {
    types: {
      pageTitle: string
      listTitle: string
      listSubtitle: string
      addTitle: string
      editTitle: string
      addSuccess: string
      editSuccess: string
      deleteTitle: string
      deleteConfirm: string
      deleteSuccess: string
      deleteFailed: string
      addButton: string
      searchPlaceholder: string
      noTypes: string
      loadError: string
      columns: {
        name: string
        description: string
        order: string
        status: string
        actions: string
      }
      sections: {
        basicInfoTitle: string
        basicInfoSubtitle: string
        detailsTitle: string
        detailsSubtitle: string
      }
      fields: {
        nameAr: string
        nameEn: string
        descriptionAr: string
        descriptionEn: string
        displayOrder: string
        isActive: string
      }
    }
    templates: {
      pageTitle: string
      listTitle: string
      listSubtitle: string
      addTitle: string
      editTitle: string
      addSuccess: string
      editSuccess: string
      deleteTitle: string
      deleteConfirm: string
      deleteSuccess: string
      deleteFailed: string
      addButton: string
      searchPlaceholder: string
      noTemplates: string
      loadError: string
      columns: {
        name: string
        permitTypes: string
        requirements: string
        status: string
        createdAt: string
        actions: string
      }
      sections: {
        basicInfoTitle: string
        basicInfoSubtitle: string
        permitTypesTitle: string
        permitTypesSubtitle: string
        requirementsTitle: string
        requirementsSubtitle: string
      }
      fields: {
        nameAr: string
        nameEn: string
        descriptionAr: string
        descriptionEn: string
        permitTypes: string
        isActive: string
      }
      requirements: {
        addRow: string
        removeRow: string
        categoryEn: string
        categoryAr: string
        nameEn: string
        nameAr: string
        displayOrder: string
        noRequirements: string
        addFirst: string
      }
      formData: {
        sectionTitle: string
        sectionSubtitle: string
        ppeLabel: string
        ppePlaceholder: string
        oxygenLevel: string
        flammableGas: string
        toxicGas: string
        weldingType: string
        gasType: string
        fireWatchRequired: string
        hazardsLabel: string
        addHazard: string
        hazardName: string
        hazardSource: string
        hazardSeverity: string
        hazardControl: string
        entryConditionsLabel: string
        addCondition: string
        conditionLabel: string
        conditionValue: string
        severity_critical: string
        severity_high: string
        severity_medium: string
        severity_low: string
        severity_negligible: string
      }
    }
    common: {
      active: string
      inactive: string
      all: string
      save: string
      saving: string
      cancel: string
      back: string
      next: string
      operationFailed: string
      backToPermits: string
    }
  }
}
