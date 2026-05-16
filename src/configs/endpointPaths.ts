export const ENDPOINT_PATHS = {
  training: {
    statistics: '/Training/statistics',
    programs: {
      base: '/Training/programs',
      paged: '/Training/programs/paged',
      byId: (id: string) => `/Training/programs/${id}`,
      updateStatus: (id: string) => `/Training/programs/${id}/status`,
      toggle: (id: string) => `/Training/programs/${id}/toggle`
    },
    plans: {
      base: '/Training/plans',
      paged: '/Training/plans/paged',
      byId: (id: string) => `/Training/plans/${id}`
    },

    /** GET — dropdown options for session list filters. */
    programLookup: '/Training/program-lookup',
    planLookup: '/Training/plan-lookup',
    sessions: {
      base: '/Training/sessions',
      paged: '/Training/sessions/paged',
      byId: (id: string) => `/Training/sessions/${id}`,
      start: (id: string) => `/Training/sessions/${id}/start`,
      end: (id: string) => `/Training/sessions/${id}/end`,
      attachments: (id: string) => `/Training/sessions/${id}/attachments`,
      sessionEvaluations: (id: string) => `/Training/sessions/${id}/evaluations`,

      /** GET /Training/sessions/{id}/attendances */
      sessionAttendances: (id: string) => `/Training/sessions/${id}/attendances`,

      /** POST /Training/sessions/{id}/attendances/bulk */
      sessionAttendancesBulk: (id: string) => `/Training/sessions/${id}/attendances/bulk`
    },
    sessionAttachments: {
      download: (id: string) => `/Training/attachments/${id}/download`,
      byId: (id: string) => `/Training/attachments/${id}`
    },
    attendances: {
      base: '/Training/attendances',
      bulk: '/Training/attendances/bulk',
      bySession: (sessionId: string) => `/Training/attendances/session/${sessionId}`,
      byId: (id: string) => `/Training/attendances/${id}`
    },
    evaluations: {
      base: '/Training/evaluations',
      paged: '/Training/evaluations/paged',
      byId: (id: string) => `/Training/evaluations/${id}`,
      summary: (sessionId: string) => `/Training/evaluations/session/${sessionId}/summary`
    },
    certificates: {
      base: '/Training/certificates',
      paged: '/Training/certificates/paged',
      byId: (id: string) => `/Training/certificates/${id}`,
      upload: (id: string) => `/Training/certificates/${id}/upload`,
      download: (id: string) => `/Training/certificates/${id}/download`
    },

    /** GET /Training/employees/{id}/record — employee training record (Screen 15). */
    employeeTrainingRecord: (employeeId: string) => `/Training/employees/${employeeId}/record`
  },
  auth: {
    register: '/Auth/register'
  },
  departments: '/Departments/paged',

  /** GET /Departments — full list for training program lookups. */
  departmentsAll: '/Departments',
  sites: '/Sites/paged',
  employees: '/Employees/paged',

  /** Full list for training session lookups (per API contract). */
  employeesAll: '/Employees',

  /** GET /Employees/employee-with-user-lookup — `{ id, name, nameAr, userId }[]` */
  employeesWithUserLookup: '/Employees/employee-with-user-lookup',
  externalEntities: '/ExternalEntities/entities/paged',

  /** Full list for external trainers lookup (per API contract). */
  externalEntitiesAll: '/ExternalEntities',
  roles: '/Roles',
  lookups: {
    incidentCauses: '/Lookups/incident-causes'
  },
  incidents: {
    incident: '/Incident/paged',
    statistics: '/Incident/statistics',
    create: '/Incident',
    updateStatus: '/Incident/{id}/status',
    report: '/Incident/report',
    investigations: '/Incident/investigations',
    investigationsPaged: '/Incident/investigations/paged',
    correctiveActions: '/Incident/corrective-actions',
    correctiveActionsPaged: '/Incident/corrective-actions/paged',
    correctiveActionById: '/Incident/corrective-actions/{id}',
    correctiveActionGenerateNumber: '/Incident/corrective-actions/generate-number',
    correctiveActionComplete: '/Incident/corrective-actions/{id}/complete',
    correctiveActionApprove: '/Incident/corrective-actions/{id}/approve',
    correctiveActionAttachments: '/Incident/corrective-actions/{actionId}/attachments',
    correctiveActionAttachmentDelete: '/Incident/corrective-actions/attachments/{attachmentId}',
    reports: '/Incident/reports',
    details: '/Incident/{id}',
    update: '/Incident/{id}',
    assignOfficer: '/Incident/{id}/assign-officer/{officerId}',
    injuries: '/Incident/{incidentId}/injuries',
    injuryById: '/Incident/injuries/{id}',
    witnesses: '/Incident/{incidentId}/witnesses',
    witnessesPaged: '/Incident/{incidentId}/witnesses/paged',
    witnessById: '/Incident/witnesses/{id}',
    decideInvestigation: '/Incident/{id}/decide-investigation',
    rcaRootCauses: '/Incident/investigations/{taskId}/root-causes',
    investigationInterview: '/Incident/investigations/{taskId}/interview',
    fieldInvestigation: '/Incident/investigations/{id}/field',
    fieldAttachments: '/Incident/investigations/{id}/attachments',
    fieldAttachmentsPaged: '/Incident/investigations/{id}/attachments/paged',
    attachments: '/Incident/{incidentId}/attachments',
    attachmentsPaged: '/Incident/{incidentId}/attachments/paged',
    attachmentDelete: '/Incident/attachments/{attachmentId}',
    close: '/Incident/{id}/close',
    exportExcel: '/Incident/export/excel',
    listCorrectiveIncidentsActions: '/Incident/ListCorrectiveIncidentsActions',
    financialLoss: '/Incident/financial-loss'
  },
  users: {
    users: '/Users',
    paged: '/Users/paged',

    /** GET — users with Training Coordinator role (see SessionFormDrawer). */
    trainingCoordinators: '/Users/get-training-coordinator-users'
  },
  Risk: {
    listing: '/Risk/paged',
    create: '/Risk',
    byId: '/Risk',
    controls: '/Risk/controls',
    risks: '/Risk/risks',
    statuses: '/Risk/statuses',
    assessments: '/Risk/assessments',
    statistics: '/Risk/statistics',
    jsa: '/Risk/jsas',
    jsaPaged: '/Risk/jsas/paged',
    hazards: '/Risk/hazards',
    reviews: '/Risk/reviews',
    hazardAttachments: (hazardId: string) => `/Risk/hazards/${hazardId}/attachments`,
    hazardAttachmentDelete: (attachmentId: string) => `/Risk/hazards/attachments/${attachmentId}`,
    controlAttachments: (controlId: string) => `/Risk/controls/${controlId}/attachments`,
    controlAttachmentDelete: (attachmentId: string) => `/Risk/controls/attachments/${attachmentId}`
  },
  operationsSafety: {
    inspections: '/Inspections',
    inspectionTemplates: '/Inspections/templates',
    sites: '/Sites',
    departments: '/Departments',
    users: '/Users',
    inspectors: '/Users/get-inspector-users',
    inspectionStart: (inspectionId: string) => `/Inspections/${inspectionId}/start`,
    inspectionResults: (inspectionId: string) => `/Inspections/${inspectionId}/results`,
    inspectionResultUpdate: (resultId: string) => `/Inspections/results/${resultId}`,
    inspectionResultPatch: (resultId: string) => `/Inspections/results/${resultId}`,
    inspectionEnd: (inspectionId: string) => `/Inspections/${inspectionId}/end`,
    inspectionCreateFinding: (inspectionId: string) => `/Inspections/${inspectionId}/findings`,
    inspectionFindings: (inspectionId: string) => `/Inspections/findings/inspection/${inspectionId}`,
    inspectionCorrectorFindings: `/Inspections/my-findings`,
    findingUserAssigning: (findingId: string, userId: string) =>
      `/Inspections/findings/${findingId}/assign-user/${userId}`,
    findingDepartmentAssigning: (findingId: string, departmentId: string) =>
      `/Inspections/findings/${findingId}/assign-department/${departmentId}`,
    findingCorrectApprove: (findingId: string) => `/Inspections/findings/${findingId}/approve`,
    findingCorrectReject: (findingId: string) => `/Inspections/findings/${findingId}/reject`,
    findingComplete: (findingId: string) => `/Inspections/findings/${findingId}/complete`,
    findingClose: (findingId: string) => `/Inspections/${findingId}/close`,
    inspectionsUpload: '/Inspections/upload',
    inspectionsStatistics: `/Inspections/statistics`,
    inspectionTypesSettings: '/Inspections/types',
    inspectionChecklistsSettings: '/Inspections/checklists',
    inspectionChecklistsItems: '/Inspections/items',
    workPermits: {
      workPermitsTypesSettings: '/Permits/types',
      workPermitsTemplatesSettings: '/Permits/templates'
    },
    audits: {
      base: '/Audits',
      paged: '/Audits/paged',
      byId: (id: string | number) => `/Audits/${id}`,
      start: (id: string | number) => `/Audits/${id}/start`,
      complete: (id: string | number) => `/Audits/${id}/complete`,
      sign: (id: string | number) => `/Audits/${id}/sign`,
      close: (id: string | number) => `/Audits/${id}/close`,
      fromTemplate: (templateId: string) => `/Audits/from-template/${templateId}`,
      templates: {
        base: '/Audits/templates',
        paged: '/Audits/templates/paged',
        all: '/Audits/templates/all',
        byId: (id: string) => `/Audits/templates/${id}`
      },
      findings: {
        base: '/Audits/findings',
        byAuditId: (auditId: string) => `/Audits/${auditId}/findings`,
        paged: '/Audits/findings/paged',
        myFindings: '/Audits/my-findings/paged',
        approve: (id: string) => `/Audits/findings/${id}/approve`,
        reject: (id: string) => `/Audits/findings/${id}/reject`,
        complete: (id: string) => `/Audits/findings/${id}/complete`,
        assignUser: (findingId: string, userId: string) => `/Audits/findings/${findingId}/assign-user/${userId}`,
        assignDepartment: (findingId: string, departmentId: string) => `/Audits/findings/${findingId}/assign-department/${departmentId}`
      },
      types: {
        base: '/Audits/types',
        byId: (id: number) => `/Audits/types/${id}`,
        paged: '/Audits/types/paged'
      },
      upload: '/Audits/upload',
      exportExcel: '/Audits/export/excel',
      reportPdf: (id: string | number) => `/Audits/${id}/export/pdf`
    }
  },

  documentLibrary: {
    categories: {
      tree: '/DocumentLibrary/categories/tree',
      base: '/DocumentLibrary/categories',
      byId: (id: string) => `/DocumentLibrary/categories/${id}`
    },
    documents: {
      base: '/DocumentLibrary/documents',
      byId: (id: string) => `/DocumentLibrary/documents/${id}`,
      download: (id: string) => `/DocumentLibrary/documents/${id}/download`,
      track: (id: string) => `/DocumentLibrary/documents/${id}/track`
    },
    statistics: '/DocumentLibrary/statistics',
    picker: {
      search: '/DocumentLibrary/picker/search'
    }
  },
  companyData: {
    companyInfo: {
      base: `/Company`,
      updateCompany: (id: string) => `Company/${id}`,
      uploadLogo: (id: string) => `/Company/${id}/logo`
    }
  },
  lookup: {
    activities: '/Lookup/activities',
    regions: '/Lookup/regions',
    cities: '/Lookup/cities'
  },
  notifications: {
    base: '/Notifications',
    my: '/Notifications/my-notifications/paged',
    unreadCount: '/Notifications/unread-count',
    read: (id: string) => `/Notifications/${id}/read`,
    readAll: '/Notifications/read-all'
  },
  accidentRate: {
    calculate: 'https://project.demo.uvix10.com/SSMS/api/AccidentRate/calculate'
  },

  auditLogs: {
    list: '/AuditLogs',
    byId: (id: string) => `/AuditLogs/${id}`,
    byUser: (userId: string) => `/AuditLogs/user/${userId}`,
    myLogs: '/AuditLogs/my-logs',
    byEntity: (entityName: string) => `/AuditLogs/entity/${encodeURIComponent(entityName)}`,
    recent: '/AuditLogs/recent',
    statistics: '/AuditLogs/statistics',
    export: '/AuditLogs/export'
  },

  niosh: {
    calculate: '/Niosh/calculate',
    calculateAndSave: '/Niosh/calculate-and-save',
    analyses: '/Niosh/analyses',
    byId: (id: string) => `/Niosh/analysis/${id}`
  },

  reports: {
    statistics: '/Reports/statistics',
    list: '/Reports',
    byId: (id: string) => `/Reports/${id}`,
    download: (id: string) => `/Reports/${id}/download`,
    generate: '/Reports/generate',
    generateNumber: '/Reports/generate-number',
    templates: {
      list: '/Reports/templates',
      byId: (id: string) => `/Reports/templates/${id}`,
      toggle: (id: string) => `/Reports/templates/${id}/toggle`
    },
    schedules: {
      list: '/Reports/schedules',
      byId: (id: string) => `/Reports/schedules/${id}`,
      toggle: (id: string) => `/Reports/schedules/${id}/toggle`,
      run: (id: string) => `/Reports/schedules/${id}/run`
    },
    kpis: {
      list: '/Reports/kpis',
      byId: (id: string) => `/Reports/kpis/${id}`,
      toggle: (id: string) => `/Reports/kpis/${id}/toggle`,
      values: (id: string) => `/Reports/kpis/${id}/values`
    },
    prebuilt: {
      employeeFull: '/Reports/generate/employee-full',
      equipmentDrivers: '/Reports/generate/equipment-drivers',
      openCorrectiveActions: '/Reports/generate/open-corrective-actions',
      incidentAnalysis: '/Reports/generate/incident-analysis',
      completedTraining: '/Reports/generate/completed-training',
      safetyBudget: '/Reports/generate/safety-budget'
    }
  }
}
