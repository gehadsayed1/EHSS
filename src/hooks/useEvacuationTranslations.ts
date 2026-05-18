import { useDictionary } from '@/contexts/DictionaryContext'

/**
 * Central hook for all Evacuation module translations.
 *
 * Returns the full evacuationModule namespace from the dictionary.
 * Never throws — returns a safe fallback object if the namespace is missing.
 *
 * Usage:
 *   const t = useEvacuationTranslations()
 *   t.list.title
 *   t.status.planned
 *   t.form.fields.location
 *
 * Rules:
 *   - ONLY used in evacuation components
 *   - All UI text must come from t.* — no inline strings
 */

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
    }
    timeline: {
      title: string
      subtitle: string
      created: string
      started: string
      ended: string
      cancelled: string
    }
    noTeamMembers: string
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
    rowsPerPage: string
    of: string
    active: string
    inactive: string
    minutes: string
    yes: string
    no: string
  }
}

const FALLBACK: EvacuationTranslations = {
  list: {
    title: 'Evacuations',
    subtitle: 'Manage evacuation drills and actual emergencies',
    newEvacuation: 'New Evacuation',
    empty: {
      noResults: 'No results found',
      noResultsHint: 'Try adjusting your filters',
      noEvacuations: 'No evacuations yet',
      noEvacuationsHint: 'Create your first evacuation to get started',
      createFirst: 'Create Evacuation'
    },
    snackbar: {
      createSuccess: 'Evacuation created successfully',
      updateSuccess: 'Evacuation updated successfully',
      deleteSuccess: 'Evacuation deleted successfully',
      startSuccess: 'Evacuation started',
      endSuccess: 'Evacuation completed',
      cancelSuccess: 'Evacuation cancelled'
    }
  },
  status: {
    planned: 'Planned',
    inProgress: 'In Progress',
    completed: 'Completed',
    cancelled: 'Cancelled'
  },
  type: {
    drill: 'Drill',
    actual: 'Actual'
  },
  filter: {
    label: 'Filters',
    search: 'Search',
    searchPlaceholder: 'Search evacuations...',
    status: 'Status',
    type: 'Type',
    fromDate: 'From',
    toDate: 'To',
    allStatuses: 'All Statuses',
    allTypes: 'All Types',
    clearAll: 'Clear All',
    chips: {
      search: 'Search',
      status: 'Status',
      type: 'Type',
      from: 'From',
      to: 'To'
    }
  },
  table: {
    columns: {
      evacuationNumber: 'Evacuation #',
      type: 'Type',
      status: 'Status',
      location: 'Location',
      startTime: 'Start Time',
      endTime: 'End Time',
      actions: 'Actions'
    },
    empty: 'No evacuations found'
  },
  form: {
    createTitle: 'New Evacuation',
    createSubtitle: 'Create a new evacuation drill or actual emergency',
    editTitle: 'Edit Evacuation',
    sections: {
      basicInfo: 'Basic Information',
      basicInfoSubtitle: 'Enter evacuation details',
      teamMembers: 'Team Members',
      teamMembersSubtitle: 'Assign team members and roles'
    },
    fields: {
      type: 'Type',
      location: 'Location',
      description: 'Description',
      scheduledDate: 'Scheduled Date',
      targetTimeMinutes: 'Target Time (minutes)',
      teamMembers: 'Team Members'
    },
    actions: {
      cancel: 'Cancel',
      create: 'Create',
      creating: 'Creating...',
      save: 'Save',
      saving: 'Saving...'
    },
    errors: {
      createFailed: 'Failed to create evacuation',
      updateFailed: 'Failed to update evacuation',
      unexpectedError: 'An unexpected error occurred'
    },
    validation: {
      typeRequired: 'Type is required',
      locationRequired: 'Location is required',
      descriptionRequired: 'Description is required',
      scheduledDateRequired: 'Scheduled date is required',
      targetTimeRequired: 'Target time is required for drills'
    }
  },
  detail: {
    tabs: {
      overview: 'Overview',
      teamMembers: 'Team Members',
      timeline: 'Timeline'
    },
    overview: {
      evacuationNumber: 'Evacuation Number',
      type: 'Type',
      status: 'Status',
      location: 'Location',
      scheduledDate: 'Scheduled Date',
      startTime: 'Start Time',
      endTime: 'End Time',
      actualTime: 'Actual Time',
      targetTime: 'Target Time',
      findings: 'Findings',
      hasInjuries: 'Injuries',
      injuryDetails: 'Injury Details',
      createdBy: 'Created By',
      createdAt: 'Created At'
    },
    timeline: {
      title: 'Activity Timeline',
      subtitle: 'Full history of this evacuation',
      created: 'Evacuation Created',
      started: 'Evacuation Started',
      ended: 'Evacuation Completed',
      cancelled: 'Evacuation Cancelled'
    },
    noTeamMembers: 'No team members assigned'
  },
  lifecycle: {
    start: {
      button: 'Start Evacuation',
      dialogTitle: 'Start Evacuation',
      dialogSubtitle: 'Confirm the start time for this evacuation',
      confirm: 'Start',
      starting: 'Starting...',
      success: 'Evacuation started successfully',
      failed: 'Failed to start evacuation'
    },
    end: {
      button: 'End Evacuation',
      dialogTitle: 'End Evacuation',
      findings: 'Findings',
      hasInjuries: 'Were there any injuries?',
      injuryDetails: 'Injury Details',
      confirm: 'Complete',
      ending: 'Completing...',
      success: 'Evacuation completed successfully',
      failed: 'Failed to complete evacuation'
    },
    cancel: {
      button: 'Cancel Evacuation',
      dialogTitle: 'Cancel Evacuation',
      reason: 'Cancellation Reason',
      confirm: 'Cancel Evacuation',
      cancelling: 'Cancelling...',
      success: 'Evacuation cancelled',
      failed: 'Failed to cancel evacuation'
    }
  },
  teamAssignments: {
    page: {
      title: 'Team Assignments',
      subtitle: 'Manage default evacuation team roles'
    },
    table: {
      columns: {
        role: 'Role',
        user: 'User',
        priority: 'Priority',
        status: 'Status',
        actions: 'Actions'
      }
    },
    form: {
      createTitle: 'New Team Assignment',
      fields: {
        roleEn: 'Role (English)',
        roleAr: 'Role (Arabic)',
        user: 'User',
        priority: 'Priority'
      },
      actions: {
        cancel: 'Cancel',
        create: 'Create',
        creating: 'Creating...'
      }
    },
    snackbar: {
      createSuccess: 'Assignment created successfully',
      deleteSuccess: 'Assignment deleted',
      toggleSuccess: 'Assignment status updated'
    }
  },
  dashboard: {
    title: 'Evacuation Dashboard',
    subtitle: 'Statistics and KPIs for evacuation management',
    stats: {
      total: 'Total Evacuations',
      drills: 'Drills',
      actual: 'Actual Emergencies',
      completed: 'Completed',
      inProgress: 'In Progress',
      planned: 'Planned',
      injuries: 'Total Injuries',
      avgTime: 'Avg. Time (min)'
    }
  },
  common: {
    view: 'View',
    edit: 'Edit',
    delete: 'Delete',
    rowsPerPage: 'Rows per page',
    of: 'of',
    active: 'Active',
    inactive: 'Inactive',
    minutes: 'min',
    yes: 'Yes',
    no: 'No'
  }
}

export const useEvacuationTranslations = (): EvacuationTranslations => {
  const dict = useDictionary()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const module = (dict as any)?.evacuationModule as EvacuationTranslations | undefined
  return module ?? FALLBACK
}
