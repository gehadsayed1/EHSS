export interface TaskTranslations {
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
    viewAll: string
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
    newTask: string
    empty: {
      noResults: string
      noResultsHint: string
      noTasks: string
      noTasksHint: string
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
      taskNumber: string
      title: string
      source: string
      location: string
      assignedTo: string
      status: string
      rating: string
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
    source: string
    allSources: string
    fromDate: string
    toDate: string
    chips: {
      search: string
      status: string
      source: string
      from: string
      to: string
    }
  }
  status: {
    inProgress: string
    completed: string
    approved: string
    overdue: string
    all: string
  }
  sources: {
    manual: string
    inspection: string
    audit: string
    environmental: string
    observation: string
    confinedSpace: string
    equipment: string
  }
  workflow: {
    review: string
    complete: string
    approve: string
    reassign: string
    edit: string
    delete: string
  }
  form: {
    createTitle: string
    createSubtitle: string
    sections: {
      titleSection: string
      titleSubtitle: string
      sourceSection: string
      sourceSubtitle: string
      locationSection: string
      locationSubtitle: string
      descriptionSection: string
      descriptionSubtitle: string
    }
    fields: {
      title: string
      titleAr: string
      source: string
      department: string
      site: string
      description: string
      descriptionAr: string
      priority: string
      dueDate: string
      assignToUser: string
      assignToDepartment: string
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
        taskNumber: string
        title: string
        source: string
        location: string
        assignedTo: string
        description: string
        createdDate: string
        status: string
        priority: string
        dueDate: string
        assignToUser: string
        assignToDepartment: string
      }
      reviewSection: string
      assignedDepartment: string
      completionSection: string
      completedBy: string
      completedAt: string
      approveSection: string
      approvedBy: string
      approvedAt: string
      reviewerNotes: string
      assignmentType: string
      daysRemaining: string
      rating: string
      ratingNotes: string
      startDate: string
    }
    timeline: {
      title: string
      subtitle: string
      taskCreated: string
      taskCreatedDesc: string
      reviewed: string
      reviewedDesc: string
      completed: string
      completedDesc: string
      approved: string
      approvedDesc: string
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
    fields: {
      assignTo: string
      assignToUser: string
      assignToDepartment: string
      assignedTo: string
      assignedDepartment: string
      dueDate: string
      reviewerNotes: string
      priority: string
    }
    submitting: string
    success: string
    failed: string
    cancel: string
  }
  complete: {
    dialogTitle: string
    signaturePrompt: string
    signatureRequired: string
    completing: string
    success: string
    failed: string
    cancel: string
  }
  approveDialog: {
    dialogTitle: string
    signaturePrompt: string
    signatureRequired: string
    approving: string
    success: string
    failed: string
    cancel: string
    ratingLabel: string
    ratingNotesLabel: string
    ratingNotesArLabel: string
    ratingNotesPlaceholder: string
    ratingNotesArPlaceholder: string
  }
  reassignDialog: {
    dialogTitle: string
    prompt: string
    reassigning: string
    success: string
    failed: string
    cancel: string
  }
  dashboard: {
    pageTitle: string
    pageSubtitle: string
    myTasks: string
    myTasksEmpty: string
    myRatings: string
    myRatingsHint: string
    goToRatings: string
    statCards: {
      totalTasks: string
      openTasks: string
      inProgress: string
      completedTasks: string
      overdueTasks: string
    }
    backlogHealth: string
    progressRows: {
      completed: string
      inProgress: string
      open: string
      overdue: string
    }
    performanceIndicators: string
    completionRate: string
    overdueRate: string
    ratingCaptions: {
      completed: string
      overdue: string
      total: string
    }
    overdueSummary: string
  }
  ratings: {
    pageTitle: string
    pageSubtitle: string
    emptyTitle: string
    emptyHint: string
    approvedBy: string
    allMonths: string
    months: string[]
  }
  validation: {
    required: string
    titleRequired: string
    sourceRequired: string
    locationRequired: string
    descriptionRequired: string
    signatureRequired: string
    assignedToRequired: string
  }
}
