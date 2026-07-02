export interface EvacuationTranslations {
  list: {
    title: string
    subtitle: string
    newEvacuation: string
    empty: {
      noResults: string
      noResultsHint: string
      noEvacuations: string
      noEvacuationsHint: string
      createFirst: string
    }
    snackbar: {
      createSuccess: string
      updateSuccess: string
      deleteSuccess: string
      startSuccess: string
      endSuccess: string
      cancelSuccess: string
    }
  }
  status: {
    planned: string
    inProgress: string
    completed: string
    cancelled: string
  }
  type: {
    drill: string
    actual: string
  }
  filter: {
    label: string
    search: string
    searchPlaceholder: string
    status: string
    type: string
    fromDate: string
    toDate: string
    allStatuses: string
    allTypes: string
    clearAll: string
    chips: {
      search: string
      status: string
      type: string
      from: string
      to: string
    }
  }
  table: {
    columns: {
      evacuationNumber: string
      type: string
      status: string
      location: string
      startTime: string
      endTime: string
      actions: string
    }
    empty: string
    deleteDialog: {
      title: string
      message: string
      confirm: string
      deleting: string
      failed: string
    }
    typeLabel: {
      emergency: string
    }
  }
  form: {
    createTitle: string
    createSubtitle: string
    editTitle: string
    sections: {
      basicInfo: string
      basicInfoSubtitle: string
      teamMembers: string
      teamMembersSubtitle: string
    }
    fields: {
      type: string
      location: string
      description: string
      scheduledDate: string
      targetTimeMinutes: string
      teamMembers: string
      template: string
      templatePlaceholder: string
      site: string
      department: string
    }
    templateSection: {
      templateApplied: string
      templateDetails: string
      autoPopulated: string
      countProcedures: string
      countAssemblyPoints: string
      countRoles: string
    }
    procedures: {
      title: string
      subtitle: string
      empty: string
      add: string
      step: string
      stepEn: string
      stepAr: string
    }
    assemblyPoints: {
      title: string
      subtitle: string
      empty: string
      add: string
      point: string
      nameEn: string
      nameAr: string
      location: string
    }
    channels: {
      title: string
      subtitle: string
      empty: string
      add: string
      label: string
      channelEn: string
      channelAr: string
      contact: string
    }
    members: {
      add: string
      selectEmployee: string
      roleEn: string
      roleAr: string
      addBtn: string
      remove: string
      noMembers: string
    }
    actions: {
      cancel: string
      create: string
      creating: string
      save: string
      saving: string
    }
    errors: {
      createFailed: string
      updateFailed: string
      unexpectedError: string
    }
    validation: {
      typeRequired: string
      locationRequired: string
      descriptionRequired: string
      scheduledDateRequired: string
      targetTimeRequired: string
      roleRequired: string
    }
  }
  detail: {
    tabs: {
      overview: string
      teamMembers: string
      timeline: string
    }
    overview: {
      evacuationNumber: string
      type: string
      status: string
      location: string
      description: string
      scheduledDate: string
      startTime: string
      endTime: string
      actualTime: string
      targetTime: string
      findings: string
      hasInjuries: string
      injuryDetails: string
      createdBy: string
      createdAt: string
      correctiveActions: string
      markComplete: string
      completeDialogTitle: string
      completionNotes: string
      completionNotesAr: string
      completionNotePlaceholder: string
      uploadAttachment: string
      signatureRequired: string
      confirmCompletion: string
      completedLabel: string
    }
    timeline: {
      title: string
      subtitle: string
      created: string
      started: string
      ended: string
      cancelled: string
      findingsPrefix: string
      createdDescription: string
      startedDescription: string
      endedDescription: string
      cancelledDescription: string
    }
    noTeamMembers: string
    teamMembers: {
      assignedProcedures: string
      markCompleted: string
      complete: string
      statusPending: string
      statusCompleted: string
      proceduresCompleted: string
    }
    validation: {
      cancelReasonRequired: string
    }
    actions: {
      edit: string
    }
  }
  lifecycle: {
    start: {
      button: string
      dialogTitle: string
      dialogSubtitle: string
      confirm: string
      starting: string
      success: string
      failed: string
    }
    end: {
      button: string
      dialogTitle: string
      findings: string
      hasInjuries: string
      injuryDetails: string
      uploadAttachments: string
      noAttachments: string
      correctiveAction: string
      correctiveActionPlaceholder: string
      assignTo: string
      confirm: string
      ending: string
      success: string
      failed: string
    }
    cancel: {
      button: string
      dialogTitle: string
      reason: string
      confirm: string
      cancelling: string
      success: string
      failed: string
    }
    emergency: {
      button: string
      dialogTitle: string
      dialogSubtitle: string
      warningNote: string
      template: string
      templatePlaceholder: string
      templateRequired: string
      location: string
      locationPlaceholder: string
      descriptionPlaceholder: string
      triggering: string
      failed: string
    }
  }
  templates: {
    page: { title: string; subtitle: string }
    list: {
      title: string
      subtitle: string
      addNew: string
      noItems: string
      noItemsHint: string
      columns: {
        name: string
        emergencyType: string
        procedures: string
        assemblyPoints: string
        channels: string
        roles: string
        status: string
        createdAt: string
        actions: string
      }
      filter: {
        label: string
        searchLabel: string
        allStatuses: string
        clearAll: string
      }
      delete: { title: string; message: string; success: string; failed: string }
      snackbar: { created: string; updated: string; loadFailed: string; toggled: string; toggleFailed: string }
      activate: string
      deactivate: string
    }
    form: {
      addTitle: string
      editTitle: string
      basicSection: string
      basicSectionSubtitle: string
      name: string
      nameAr: string
      emergencyType: string
      emergencyTypeAr: string
      proceduresSection: string
      proceduresSectionSubtitle: string
      stepLabel: string
      stepEn: string
      stepAr: string
      addStep: string
      assemblySection: string
      assemblySectionSubtitle: string
      assemblyPointLabel: string
      apNameEn: string
      apNameAr: string
      apLocation: string
      addAssemblyPoint: string
      channelsSection: string
      channelsSectionSubtitle: string
      channelLabel: string
      channelEn: string
      channelAr: string
      channelContact: string
      addChannel: string
      rolesSection: string
      rolesSectionSubtitle: string
      roleLabel: string
      roleNameEn: string
      roleNameAr: string
      roleProcedures: string
      addRoleProcedure: string
      addRole: string
      validation: {
        nameRequired: string
        nameArRequired: string
        emergencyTypeRequired: string
        emergencyTypeArRequired: string
      }
    }
  }
  teamAssignments: {
    page: {
      title: string
      subtitle: string
    }
    table: {
      columns: {
        role: string
        user: string
        priority: string
        status: string
        actions: string
      }
      emptyState: string
    }
    form: {
      createTitle: string
      fields: {
        roleEn: string
        roleAr: string
        user: string
        priority: string
      }
      actions: {
        cancel: string
        create: string
        creating: string
      }
    }
    snackbar: {
      createSuccess: string
      deleteSuccess: string
      toggleSuccess: string
    }
  }
  dashboard: {
    title: string
    subtitle: string
    stats: {
      total: string
      drills: string
      actual: string
      completed: string
      inProgress: string
      planned: string
      injuries: string
      avgTime: string
    }
  }
  common: {
    view: string
    edit: string
    delete: string
    preview: string
    open: string
    deleted: string
    deleting?: string
    cancel?: string
    saving?: string
    rowsPerPage: string
    of: string
    active: string
    inactive: string
    minutes: string
    yes: string
    no: string
    add: string
    remove: string
    deleteConfirmation: string
      success: string
      failed: string
      caCreationFailed: string
  }
}
