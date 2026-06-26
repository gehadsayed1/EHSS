/**
 * Strict TypeScript contract for the environmentalModule translation namespace.
 * Mirrors the structure in en.json / ar.json → environmentalModule.
 *
 * Rules:
 *   - All keys are required strings (no optional fields)
 *   - Record<string, string> used only for open-ended key sets
 *   - This type is the single source of truth for the JSON shape
 */

export interface EnvironmentalTranslations {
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
    newCase: string
    empty: {
      noResults: string
      noResultsHint: string
      noCases: string
      noCasesHint: string
      createFirst: string
    }
    snackbar: {
      deleteSuccess: string
      deleteFailed: string
      deleteError: string
      createSuccess: string
    }
  }

  table: {
    columns: {
      caseNumber: string
      type: string
      location: string
      createdBy: string
      requirements: string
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
    caseType: string
    allTypes: string
    fromDate: string
    toDate: string
    chips: {
      search: string
      status: string
      type: string
      from: string
      to: string
    }
  }

  status: {
    open: string
    closed: string
    all: string
  }

  form: {
    createTitle: string
    createSubtitle: string
    sections: {
      templateTitle: string
      templateSubtitle: string
      locationTitle: string
      locationSubtitle: string
    }
    fields: {
      template: string
      locationEn: string
      locationAr: string
      descriptionEn: string
      descriptionAr: string
    }
    templatePreview: {
      autoRequirements: string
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
      timeline: string
    }
    overview: {
      title: string
      fields: {
        caseType: string
        template: string
        location: string
        createdBy: string
        created: string
        status: string
        description: string
      }
      closedOn: string
      closedBy: string
    }
    timeline: {
      title: string
      subtitle: string
      caseCreated: string
      caseCreatedDesc: string
      caseClosed: string
      caseClosedDesc: string
    }
    requirementsStats: {
      total: string
      completed: string
      approved: string
      overdue: string
    }
    noRequirements: string
  }

  closeCase: {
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

  requirements: {
    status: {
      open: string
      completed: string
      overdue: string
      approved: string
      rejected?: string
    }
    actions: {
      complete: string
      approve: string
      reject: string
    }
    dialogs: {
      completeTitle: string
      approveTitle: string
      rejectTitle: string
      notesAr: string
      notesEn: string
      notesPlaceholder: string
      attachFile: string
      fileSelected: string
      signatureLabel: string
      approvePrompt: string
      rejectPrompt: string
      rejectionReason: string
      confirmComplete: string
      saving: string
      cancel: string
    }
    labels: {
      rejectionReason: string
      signatureRequired: string
      rejectionRequired: string
      dueDateRequired?: string
    }
    errors: {
      completeFailed: string
      approveFailed: string
      rejectFailed: string
      unexpectedError: string
    }
  }

  caseTypes: {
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
      addTitle: string
      editTitle: string
      subtitle: string
      name: string
      nameAr: string
      description: string
      descriptionAr: string
      isActive: string
      identitySection: string
      identitySectionSubtitle: string
      descriptionSection: string
      descriptionSectionSubtitle: string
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
        caseType: string
        requirements: string
        status: string
        createdAt: string
        actions: string
      }
      filter: {
        searchLabel: string
        allStatuses: string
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

  dashboard: {
    title: string
    subtitle: string
    totalCases: string
    completedCases: string
    totalRequirements: string
    approvedRequirements: string
    overallComplianceRate: string
    environmentalComplianceRate: string
    requirementsCompletion: string
    overdueRequirements: string
    statusBreakdown: string
    casesDistribution: string
    requirementsDistribution: string
    open: string
    inProgress: string
    completed: string
    closed: string
    overdue: string
    approved: string
  }
  charts: {
    casesByType: string
    noData: string
  }

  validation: {
    required: string
    nameRequired: string
    nameArRequired: string
    caseTypeRequired: string
    templateRequired: string
    locationRequired: string
    locationArRequired: string
    descriptionRequired: string
    descriptionArRequired: string
  }
}
