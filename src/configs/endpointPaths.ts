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
    create: '/Users',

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
    inspectionTemplatesPaged: '/Inspections/templates/paged',
    inspectionTemplateItem: (id: string) => `/Inspections/templates/${id}`,
    inspectionTemplateDelete: (id: string) => `/Inspections/templates/${id}`,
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
    inspectionClose: (inspectionId: string) => `/Inspections/${inspectionId}/close`,
    inspectionsUpload: '/Inspections/upload',
    inspectionsStatistics: `/Inspections/statistics`,
    inspectionTypesSettings: '/Inspections/types',
    inspectionChecklistsSettings: '/Inspections/checklists',
    inspectionChecklistsItems: '/Inspections/items',
    inspectionChecklistItemsPaged: (checklistId: string) => `/Inspections/checklists/${checklistId}/items/paged`,
    inspectionTemplatesToggle: (id: string) => `/Inspections/templates/${id}/toggle`,
    inspectionChecklistsToggle: (id: string) => `/Inspections/checklists/${id}/toggle`,
    inspectionFindingsPaged: '/Inspections/findings/paged',
    inspectionUploadAttachment: '/Inspections/upload-attachment',
    inspectionDeleteUpload: '/Inspections/upload',
    workPermits: {
      workPermitsTypesSettings: '/Permits/types',
      workPermitsTemplatesSettings: '/Permits/templates',
      permits: {
        list: '/Permits/paged',
        listFlat: '/Permits',
        detail: (id: string) => `/Permits/${id}`,
        create: '/Permits',
        delete: (id: string) => `/Permits/${id}`,
        generateNumber: '/Permits/generate-number',
        status: (id: string) => `/Permits/${id}/status`,
        signDeptHead: (id: string) => `/Permits/${id}/sign/dept-head`,
        signGroupSupervisor: (id: string) => `/Permits/${id}/sign/group-supervisor`,
        signSafetySupervisor: (id: string) => `/Permits/${id}/sign/safety-supervisor`,
        signExecutorCompletion: (id: string) => `/Permits/${id}/sign/executor-completion`,
        signSafetyManager: (id: string) => `/Permits/${id}/sign/safety-manager`,
        startWork: (id: string) => `/Permits/${id}/start-work`
      },
      safetyOfficerUsers: '/Users/get-safety-officer-users',
      safetyManagerUsers: '/Users/get-safety-manager-users',
      workers: {
        list: (permitId: string) => `/Permits/${permitId}/workers`,
        listPaged: (permitId: string) => `/Permits/${permitId}/workers/paged`,
        acknowledge: (permitId: string, workerId: string) => `/Permits/${permitId}/workers/${workerId}/acknowledge`
      },
      requirements: {
        list: (permitId: string) => `/Permits/${permitId}/requirements`,
        listPaged: (permitId: string) => `/Permits/${permitId}/requirements/paged`,
        update: (permitId: string, requirementId: string) => `/Permits/${permitId}/requirements/${requirementId}`
      },
      templates: {
        list: '/Permits/templates',
        listPaged: '/Permits/templates/paged',
        detail: (id: string) => `/Permits/templates/${id}`,
        create: '/Permits/templates',
        update: (id: string) => `/Permits/templates/${id}`,
        delete: (id: string) => `/Permits/templates/${id}`,
        toggle: (id: string) => `/Permits/templates/${id}/toggle`
      },
      types: {
        list: '/Permits/types',
        listPaged: '/Permits/types/paged',
        detail: (id: number) => `/Permits/types/${id}`,
        create: '/Permits/types',
        update: (id: number) => `/Permits/types/${id}`,
        delete: (id: number) => `/Permits/types/${id}`
      }
    },

    // ── EHS Environmental Cases ──────────────────────────────────────────────
    // SOURCE OF TRUTH for all /Environmental/* endpoints.
    // ALL services and server actions MUST import from here.
    // NO raw string URLs allowed anywhere else in the EHS domain.
    environmental: {
      cases: {
        /** GET /Environmental/cases/paged — paginated list */
        list: '/Environmental/cases/paged',

        /** GET /Environmental/cases — flat list */
        listFlat: '/Environmental/cases',

        /** GET /Environmental/cases/{id} — full detail */
        detail: (id: string) => `/Environmental/cases/${id}`,

        /** POST /Environmental/cases — template-based creation */
        create: '/Environmental/cases',

        /** PUT /Environmental/cases/{id} — update metadata */
        update: (id: string) => `/Environmental/cases/${id}`,

        /** POST /Environmental/cases/{id}/close — fails if any requirement not approved */
        close: (id: string) => `/Environmental/cases/${id}/close`,

        /** GET /Environmental/cases/generate-number — auto-generate case number */
        generateNumber: '/Environmental/cases/generate-number'
      },
      requirements: {
        /** GET /Environmental/cases/{caseId}/requirements/paged — paginated requirements */
        listByCasePaged: (caseId: string) => `/Environmental/cases/${caseId}/requirements/paged`,

        /** GET /Environmental/cases/{caseId}/requirements — all requirements for a case */
        listByCase: (caseId: string) => `/Environmental/cases/${caseId}/requirements`,

        /** GET /Environmental/requirements/{id} — single requirement detail */
        detail: (id: string) => `/Environmental/requirements/${id}`,

        /** PUT /Environmental/requirements/{id} — update assignment / due date */
        update: (id: string) => `/Environmental/requirements/${id}`,

        /** POST /Environmental/requirements/{id}/complete — employee execution */
        complete: (id: string) => `/Environmental/requirements/${id}/complete`,

        /** POST /Environmental/requirements/{id}/approve — manager approval OR rejection.
         *  Use isApproved: true for approval, isApproved: false + rejectionReason for rejection.
         *  There is NO separate /reject endpoint.
         */
        approve: (id: string) => `/Environmental/requirements/${id}/approve`
      },
      templates: {
        /** GET /Environmental/templates/paged — paginated admin list */
        listPaged: '/Environmental/templates/paged',

        /** GET /Environmental/templates — all active templates for case creation */
        list: '/Environmental/templates',

        /** GET /Environmental/templates/{id} — single template with predefined requirements */
        detail: (id: string) => `/Environmental/templates/${id}`,

        /** POST /Environmental/templates — create new template */
        create: '/Environmental/templates',

        /** PUT /Environmental/templates/{id} — update template */
        update: (id: string) => `/Environmental/templates/${id}`,

        /** DELETE /Environmental/templates/{id} — delete template */
        delete: (id: string) => `/Environmental/templates/${id}`
      },
      caseTypes: {
        /** GET /Environmental/case-types/paged — paginated admin list */
        listPaged: '/Environmental/case-types/paged',

        /** GET /Environmental/case-types — flat lookup list */
        list: '/Environmental/case-types',

        /** GET /Environmental/case-types/{id} */
        detail: (id: string) => `/Environmental/case-types/${id}`,

        /** POST /Environmental/case-types */
        create: '/Environmental/case-types',

        /** PUT /Environmental/case-types/{id} */
        update: (id: string) => `/Environmental/case-types/${id}`,

        /** DELETE /Environmental/case-types/{id} */
        delete: (id: string) => `/Environmental/case-types/${id}`
      },
      types: {
        /** GET /Environmental/case-types — lookup list for form dropdowns (alias for caseTypes.list) */
        caseTypes: '/Environmental/case-types'
      },
      statistics: {
        /** GET /Environmental/statistics — aggregate case + requirement counts */
        overview: '/Environmental/statistics',

        /** GET /Environmental/reports/overdue — overdue requirements report */
        overdue: '/Environmental/reports/overdue'
      },
      upload: {
        /** POST /Environmental/upload — file upload for requirement completion attachments */
        file: '/Environmental/upload'
      }
    },

    // ── Confined Spaces ─────────────────────────────────────────────────────
    // SOURCE OF TRUTH for all /ConfinedSpace/* endpoints.
    // ALL services and server actions MUST import from here.
    // NO raw string URLs allowed anywhere else.
    confinedSpace: {
      permits: {
        /** GET /ConfinedSpace/permits/paged — paginated list */
        list: '/ConfinedSpace/permits/paged',

        /** GET /ConfinedSpace/permits — flat list */
        listFlat: '/ConfinedSpace/permits',

        /** GET /ConfinedSpace/permits/{id} — full detail */
        detail: (id: string) => `/ConfinedSpace/permits/${id}`,

        /** POST /ConfinedSpace/permits — template-based creation */
        create: '/ConfinedSpace/permits',

        /** PUT /ConfinedSpace/permits/{id} — update permit */
        update: (id: string) => `/ConfinedSpace/permits/${id}`,

        /** DELETE /ConfinedSpace/permits/{id} — delete permit */
        delete: (id: string) => `/ConfinedSpace/permits/${id}`,

        /** POST /ConfinedSpace/permits/{id}/sign-safety-supervisor */
        signSafetySupervisor: (id: string) => `/ConfinedSpace/permits/${id}/sign-safety-supervisor`,

        /** POST /ConfinedSpace/permits/{id}/start-work */
        startWork: (id: string) => `/ConfinedSpace/permits/${id}/start-work`,

        /** POST /ConfinedSpace/permits/{id}/complete-work */
        completeWork: (id: string) => `/ConfinedSpace/permits/${id}/complete-work`,

        /** POST /ConfinedSpace/permits/{id}/close */
        close: (id: string) => `/ConfinedSpace/permits/${id}/close`,

        /** GET /ConfinedSpace/permits/generate-number */
        generateNumber: '/ConfinedSpace/permits/generate-number',

        /** PATCH /ConfinedSpace/permits/{id}/status */
        updateStatus: (id: string) => `/ConfinedSpace/permits/${id}/status`
      },
      workers: {
        /** GET /ConfinedSpace/permits/{permitId}/workers — all workers */
        list: (permitId: string) => `/ConfinedSpace/permits/${permitId}/workers`,

        /** GET /ConfinedSpace/permits/{permitId}/workers/paged — paginated */
        listPaged: (permitId: string) => `/ConfinedSpace/permits/${permitId}/workers/paged`,

        /** POST /ConfinedSpace/permits/{permitId}/workers/acknowledge */
        acknowledge: (permitId: string) => `/ConfinedSpace/permits/${permitId}/workers/acknowledge`,

        /** POST /ConfinedSpace/permits/{permitId}/workers/complete */
        complete: (permitId: string) => `/ConfinedSpace/permits/${permitId}/workers/complete`
      },
      gasReadings: {
        /** GET /ConfinedSpace/permits/{permitId}/gas-readings — all readings */
        list: (permitId: string) => `/ConfinedSpace/permits/${permitId}/gas-readings`,

        /** GET /ConfinedSpace/permits/{permitId}/gas-readings/paged — paginated */
        listPaged: (permitId: string) => `/ConfinedSpace/permits/${permitId}/gas-readings/paged`,

        /** POST /ConfinedSpace/gas-readings — create reading */
        create: '/ConfinedSpace/gas-readings'
      },
      templates: {
        /** GET /ConfinedSpace/templates/paged — paginated admin list */
        listPaged: '/ConfinedSpace/templates/paged',

        /** GET /ConfinedSpace/templates — all active templates */
        list: '/ConfinedSpace/templates',

        /** GET /ConfinedSpace/templates/{id} — single template detail */
        detail: (id: string) => `/ConfinedSpace/templates/${id}`,

        /** POST /ConfinedSpace/templates — create new template */
        create: '/ConfinedSpace/templates',

        /** PUT /ConfinedSpace/templates/{id} — update template */
        update: (id: string) => `/ConfinedSpace/templates/${id}`,

        /** DELETE /ConfinedSpace/templates/{id} — delete template */
        delete: (id: string) => `/ConfinedSpace/templates/${id}`,

        /** PATCH /ConfinedSpace/templates/{id}/toggle — activate/deactivate */
        toggle: (id: string) => `/ConfinedSpace/templates/${id}/toggle`
      },
      statistics: {
        /** GET /ConfinedSpace/statistics — aggregate counts */
        overview: '/ConfinedSpace/statistics'
      }
    },
    audits: {
      base: '/Audits',
      statistics: '/Audits/statistics',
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
        assignDepartment: (findingId: string, departmentId: string) =>
          `/Audits/findings/${findingId}/assign-department/${departmentId}`,
        attachments: (id: string | number) => `/Audits/findings/${id}/attachments`,
        deleteAttachment: (id: string | number, filePath: string) =>
          `/Audits/findings/${id}/attachments?filePath=${encodeURIComponent(filePath)}`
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
  notify: {
    base: '/Notify',
    create: '/Notify/create',
    sendToUser: (userId: string) => `/Notify/send/user/${userId}`,
    sendToRole: (roleName: string) => `/Notify/send/role/${roleName}`,
    sendToAll: '/Notify/send/all'
  },

  // ── Equipment Module ─────────────────────────────────────────────────────────
  // SOURCE OF TRUTH for all /Equipment/* endpoints.
  // ALL services and server actions MUST import from here.
  // NO raw string URLs allowed anywhere else in the Equipment domain.
  equipment: {
    // Equipment Types
    types: {
      /** GET /Equipment/types/paged — paginated admin list */
      listPaged: '/Equipment/types/paged',

      /** GET /Equipment/types — flat lookup list */
      list: '/Equipment/types',

      /** GET /Equipment/types/{id} */
      detail: (id: string) => `/Equipment/types/${id}`,

      /** POST /Equipment/types */
      create: '/Equipment/types',

      /** PUT /Equipment/types/{id} — full update */
      update: (id: string) => `/Equipment/types/${id}`,

      /** DELETE /Equipment/types/{id} */
      delete: (id: string) => `/Equipment/types/${id}`,

      /** PATCH /Equipment/types/{id}/toggle?isActive={boolean} — toggle only */
      toggle: (id: string, isActive: boolean) => `/Equipment/types/${id}/toggle?isActive=${isActive}`
    },

    // Equipment (Assets)
    assets: {
      /** GET /Equipment/paged — paginated list */
      listPaged: '/Equipment/paged',

      /** GET /Equipment — flat list */
      list: '/Equipment',

      /** GET /Equipment/{id} */
      detail: (id: string) => `/Equipment/${id}`,

      /** POST /Equipment */
      create: '/Equipment',

      /** PUT /Equipment/{id} — full update (NO PATCH for equipment) */
      update: (id: string) => `/Equipment/${id}`,

      /** DELETE /Equipment/{id} */
      delete: (id: string) => `/Equipment/${id}`,

      /** GET /Equipment/generate-number */
      generateNumber: '/Equipment/generate-number'
    },

    // Checklists
    checklists: {
      /** GET /Equipment/checklists/paged */
      listPaged: '/Equipment/checklists/paged',

      /** GET /Equipment/checklists */
      list: '/Equipment/checklists',

      /** GET /Equipment/checklists/{id} */
      detail: (id: string) => `/Equipment/checklists/${id}`,

      /** POST /Equipment/checklists */
      create: '/Equipment/checklists',

      /** PUT /Equipment/checklists/{id} */
      update: (id: string) => `/Equipment/checklists/${id}`,

      /** DELETE /Equipment/checklists/{id} */
      delete: (id: string) => `/Equipment/checklists/${id}`
    },

    // Inspections — create + read only (no patch/put)
    inspections: {
      /** GET /Equipment/inspections/paged */
      listPaged: '/Equipment/inspections/paged',

      /** GET /Equipment/inspections */
      list: '/Equipment/inspections',

      /** GET /Equipment/inspections/{id} */
      detail: (id: string) => `/Equipment/inspections/${id}`,

      /** POST /Equipment/inspections */
      create: '/Equipment/inspections'
    },

    // PPMs — create + complete action
    ppms: {
      /** GET /Equipment/ppms/paged */
      listPaged: '/Equipment/ppms/paged',

      /** GET /Equipment/ppms */
      list: '/Equipment/ppms',

      /** GET /Equipment/ppms/{id} */
      detail: (id: string) => `/Equipment/ppms/${id}`,

      /** POST /Equipment/ppms */
      create: '/Equipment/ppms',

      /** POST /Equipment/ppms/{id}/complete */
      complete: (id: string) => `/Equipment/ppms/${id}/complete`
    },

    // Calibrations — create + read only
    calibrations: {
      /** GET /Equipment/calibrations/paged */
      listPaged: '/Equipment/calibrations/paged',

      /** GET /Equipment/calibrations */
      list: '/Equipment/calibrations',

      /** GET /Equipment/calibrations/{id} */
      detail: (id: string) => `/Equipment/calibrations/${id}`,

      /** POST /Equipment/calibrations */
      create: '/Equipment/calibrations'
    },

    // Attachments — multipart upload + delete
    attachments: {
      /** GET /Equipment/{equipmentId}/attachments/paged */
      listPaged: (equipmentId: string) => `/Equipment/${equipmentId}/attachments/paged`,

      /** GET /Equipment/{equipmentId}/attachments */
      list: (equipmentId: string) => `/Equipment/${equipmentId}/attachments`,

      /** POST /Equipment/{equipmentId}/attachments — multipart/form-data */
      upload: (equipmentId: string) => `/Equipment/${equipmentId}/attachments`,

      /** DELETE /Equipment/attachments/{attachmentId} */
      delete: (attachmentId: string) => `/Equipment/attachments/${attachmentId}`
    },

    // Statistics
    statistics: {
      /** GET /Equipment/statistics */
      overview: '/Equipment/statistics'
    }
  },

  // ── Accident Rate (standalone, used by safety components) ────────────────
  accidentRate: {
    /** POST /AccidentRate/calculate */
    calculate: '/AccidentRate/calculate'
  },

  // ── SPI Module ──────────────────────────────────────────────────────────────
  // SOURCE OF TRUTH for all /SPI/* endpoints.
  spi: {
    /** POST /SPI/accident-rate/calculate */
    accidentRateCalculate: '/SPI/accident-rate/calculate',

    /** POST /SPI/ltir/calculate */
    ltirCalculate: '/SPI/ltir/calculate',

    /** POST /SPI/ltifr/calculate */
    ltifrCalculate: '/SPI/ltifr/calculate',

    /** POST /SPI/accident-cost-rate/calculate */
    accidentCostRateCalculate: '/SPI/accident-cost-rate/calculate',

    /** GET /SPI/history */
    history: '/SPI/history',

    /** GET /SPI/history?type={type} */
    historyByType: (type: string) => `/SPI/history?type=${type}`,

    /** POST /SPI/history */
    saveHistory: '/SPI/history',

    /** DELETE /SPI/history/{id} */
    deleteHistory: (id: string) => `/SPI/history/${id}`,

    /** GET /SPI/statistics */
    statistics: '/SPI/statistics'
  },

  // ── Evacuation Module ────────────────────────────────────────────────────────
  // SOURCE OF TRUTH for all /Evacuation/* endpoints.
  // ALL services and server actions MUST import from here.
  // NO raw string URLs allowed anywhere else in the Evacuation domain.
  evacuation: {
    /** GET /Evacuation/paged — paginated list with filters */
    list: '/Evacuation/paged',

    /** GET /Evacuation/{id} — full detail */
    byId: (id: string) => `/Evacuation/${id}`,

    /** POST /Evacuation — create */
    create: '/Evacuation',

    /** PUT /Evacuation/{id} — update */
    update: (id: string) => `/Evacuation/${id}`,

    /** DELETE /Evacuation/{id} */
    delete: (id: string) => `/Evacuation/${id}`,

    /** GET /Evacuation/generate-number */
    generateNumber: '/Evacuation/generate-number',

    // Lifecycle
    /** POST /Evacuation/{id}/start — body: ISO date string */
    start: (id: string) => `/Evacuation/${id}/start`,

    /** POST /Evacuation/{id}/end — body: EndEvacuationPayload */
    end: (id: string) => `/Evacuation/${id}/end`,

    /** POST /Evacuation/{id}/cancel — body: reason string */
    cancel: (id: string) => `/Evacuation/${id}/cancel`,

    // Team Members
    /** GET /Evacuation/{evacuationId}/team-members */
    teamMembers: (evacuationId: string) => `/Evacuation/${evacuationId}/team-members`,

    /** POST /Evacuation/{evacuationId}/team-members/{memberId}/complete */
    completeMember: (evacuationId: string, memberId: string) =>
      `/Evacuation/${evacuationId}/team-members/${memberId}/complete`,

    // Team Assignments (Admin)
    /** GET /Evacuation/team-assignments */
    teamAssignments: '/Evacuation/team-assignments',

    /** POST /Evacuation/team-assignments */
    createTeamAssignment: '/Evacuation/team-assignments',

    /** PATCH /Evacuation/team-assignments/{id}?isActive={boolean} */
    patchTeamAssignment: (id: string, isActive: boolean) => `/Evacuation/team-assignments/${id}?isActive=${isActive}`,

    /** DELETE /Evacuation/team-assignments/{id} */
    deleteTeamAssignment: (id: string) => `/Evacuation/team-assignments/${id}`,

    // Statistics
    /** GET /Evacuation/statistics */
    statistics: '/Evacuation/statistics',

    // Emergency trigger
    /** POST /Evacuation/emergency */
    emergency: '/Evacuation/emergency',

    // Attachments
    attachments: {
      /** GET /Evacuation/{evacuationId}/attachments — list */
      list: (evacuationId: string) => `/Evacuation/${evacuationId}/attachments`,

      /** POST /Evacuation/{evacuationId}/attachments — upload (multipart/form-data) */
      upload: (evacuationId: string) => `/Evacuation/${evacuationId}/attachments`,

      /** DELETE /Evacuation/attachments/{attachmentId} */
      delete: (attachmentId: string) => `/Evacuation/attachments/${attachmentId}`
    },

    // Corrective Actions
    correctiveActions: {
      /** GET /Evacuation/{evacuationId}/corrective-actions — list */
      list: (evacuationId: string) => `/Evacuation/${evacuationId}/corrective-actions`,

      /** POST /Evacuation/{evacuationId}/corrective-actions — create */
      create: (evacuationId: string) => `/Evacuation/${evacuationId}/corrective-actions`,

      /** PATCH /Evacuation/corrective-actions/{actionId}/complete */
      complete: (actionId: string) => `/Evacuation/corrective-actions/${actionId}/complete`
    },

    // ── Evacuation Templates ──────────────────────────────────────────────────
    // SOURCE OF TRUTH for all /Evacuation/templates/* endpoints.
    templates: {
      /** GET /Evacuation/templates — full list (all templates) */
      list: '/Evacuation/templates',

      /** GET /Evacuation/templates/active — active templates only (used in create form dropdown) */
      active: '/Evacuation/templates/active',

      /** GET /Evacuation/templates/{id} — full template detail */
      detail: (id: string) => `/Evacuation/templates/${id}`,

      /** POST /Evacuation/templates — create template */
      create: '/Evacuation/templates',

      /** PUT /Evacuation/templates/{id} — update template */
      update: (id: string) => `/Evacuation/templates/${id}`,

      /** DELETE /Evacuation/templates/{id} — delete template */
      delete: (id: string) => `/Evacuation/templates/${id}`,

      /** PATCH /Evacuation/templates/{id}/toggle?isActive={boolean} — toggle active */
      toggle: (id: string, isActive: boolean) => `/Evacuation/templates/${id}/toggle?isActive=${isActive}`
    }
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
    create: '/Reports',
    byId: (id: string) => `/Reports/${id}`,
    download: (id: string) => `/Reports/${id}/download`,
    generate: '/Reports/generate',
    generateNumber: '/Reports/generate-number',
    templates: {
      list: '/Reports/templates',
      byId: (id: string) => `/Reports/templates/${id}`,
      toggle: (id: string, isActive: boolean) => `/Reports/templates/${id}/toggle?isActive=${isActive}`
    },
    schedules: {
      list: '/Reports/schedules',
      byId: (id: string) => `/Reports/schedules/${id}`,
      toggle: (id: string, isActive: boolean) => `/Reports/schedules/${id}/toggle?isActive=${isActive}`,
      run: (id: string) => `/Reports/schedules/${id}/run`
    },
    kpis: {
      list: '/Reports/kpis',
      byId: (id: string) => `/Reports/kpis/${id}`,
      toggle: (id: string, isActive: boolean) => `/Reports/kpis/${id}/toggle?isActive=${isActive}`,
      values: (id: string) => `/Reports/kpis/${id}/values`
    },
    prebuilt: {
      employeeFull: '/Reports/generate/employee-full',
      employeeTraining: '/Reports/generate/employee-training',
      scbaUsers: '/Reports/generate/scba-users',
      equipmentDrivers: '/Reports/generate/equipment-drivers',
      incidentCost: '/Reports/generate/incident-cost',
      openCorrectiveActions: '/Reports/generate/open-corrective-actions',
      correctiveActionsAll: '/Reports/generate/corrective-actions',
      incidentAnalysis: '/Reports/generate/incident-analysis',
      chemicalExposure: '/Reports/generate/chemical-exposure',
      injuries: '/Reports/generate/injuries',
      infectiousDiseases: '/Reports/generate/infectious-diseases',
      inspection: '/Reports/generate/inspection',
      investigation: '/Reports/generate/investigation',
      wasteManagement: '/Reports/generate/waste-management',
      completedTraining: '/Reports/generate/completed-training',
      riskRegister: '/Reports/generate/risk-register',
      ppeInventory: '/Reports/generate/ppe-inventory',
      confinedSpacePermits: '/Reports/generate/confined-space-permits',
      contractorEvaluation: '/Reports/generate/contractor-evaluation',
      contractorPermits: '/Reports/generate/contractor-permits',
      hotWorkPermits: '/Reports/generate/hot-work-permits',
      equipmentSafety: '/Reports/generate/equipment-safety',
      jsaAnalysis: '/Reports/generate/jsa-analysis',
      jsaTaskAnalysis: '/Reports/generate/jsa-task-analysis',
      loto: '/Reports/generate/loto',
      processSafety: '/Reports/generate/process-safety',
      safetyBudget: '/Reports/generate/safety-budget'
    }
  },

  // ── Task ─────────────────────────────────────────────────────────────────
  // SOURCE OF TRUTH for all /Task/* endpoints.
  task: {
    /** GET /Task/statistics — dashboard aggregate counts */
    statistics: '/Task/statistics',

    /** GET /Task/generate-number — auto-generate reference number */
    generateNumber: '/Task/generate-number',

    /** POST /Task — create new task */
    create: '/Task',

    /** GET /Task — list all (status, source filters) */
    list: '/Task',

    /** GET /Task/paged — paginated list with full filters */
    listPaged: '/Task/paged',

    /** GET /Task/{id} — full detail */
    detail: (id: string) => `/Task/${id}`,

    /** GET /Task/my — current user's tasks (unpaginated) */
    myList: '/Task/my',

    /** GET /Task/my/paged — current user's tasks (paginated) */
    myListPaged: '/Task/my/paged',

    /** PUT /Task/{id} — review & assign (full update) */
    review: (id: string) => `/Task/${id}/review`,

    /** PUT /Task/{id} — update existing task */
    update: (id: string) => `/Task/${id}`,

    /** POST /Task/{id}/complete — complete (InProgress → Completed) */
    complete: (id: string) => `/Task/${id}/complete`,

    /** POST /Task/{id}/approve — approve (Completed → Approved) */
    approve: (id: string) => `/Task/${id}/approve`,

    /** POST /Task/{id}/reassign/{newAssigneeId} — reassign task */
    reassign: (id: string, newAssigneeId: string) => `/Task/${id}/reassign/${newAssigneeId}`,

    /** GET /Task/department/{departmentId} — department tasks (flat) */
    departmentList: (departmentId: string) => `/Task/department/${departmentId}`,

    /** GET /Task/department/{departmentId}/paged — department tasks (paginated) */
    departmentPaged: (departmentId: string) => `/Task/department/${departmentId}/paged`,

    ratings: {
      /** GET /Task/ratings — all ratings */
      list: '/Task/ratings',

      /** GET /Task/ratings/paged — paginated ratings (year/month filters) */
      listPaged: '/Task/ratings/paged',

      /** GET /Task/ratings/my — current user's ratings */
      myList: '/Task/ratings/my'
    },

    /** GET /Task/leaderboard — top performers */
    leaderboard: '/Task/leaderboard',

    attachments: {
      /** GET /Task/{taskId}/attachments — list */
      list: (taskId: string) => `/Task/${taskId}/attachments`,

      /** GET /Task/{taskId}/attachments/paged — paginated */
      listPaged: (taskId: string) => `/Task/${taskId}/attachments/paged`,

      /** POST /Task/{taskId}/attachments — upload */
      upload: (taskId: string) => `/Task/${taskId}/attachments`,

      /** DELETE /Task/attachments/{attachmentId} — delete */
      delete: (attachmentId: string) => `/Task/attachments/${attachmentId}`
    }
  },

  // ── Tasks (Unified Read-Only) ──────────────────────────────────────────────
  // SOURCE OF TRUTH for all /Tasks/* endpoints (plural, unified queries).
  // These are GET-only, cross-module aggregated task views for admin tracking.
  tasks: {
    /** GET /Tasks — paginated unified list with rich filters */
    list: '/Tasks',

    /** GET /Tasks/user/{userId} — paginated tasks for a specific user */
    userList: (userId: string) => `/Tasks/user/${userId}`,

    /** GET /Tasks/department/{departmentId} — paginated tasks for a department */
    departmentList: (departmentId: string) => `/Tasks/department/${departmentId}`,

    /** GET /Tasks/summary — aggregated summary statistics */
    summary: '/Tasks/summary'
  },

  // ── Observation ──────────────────────────────────────────────────────────
  // SOURCE OF TRUTH for all /Observation/* endpoints.
  observation: {
    /** GET /Observation/statistics — dashboard aggregate counts */
    statistics: '/Observation/statistics',

    /** GET /Observation/generate-number — auto-generate reference number */
    generateNumber: '/Observation/generate-number',

    /** POST /Observation — create new observation */
    create: '/Observation',

    /** GET /Observation — list all (status, type filters) */
    list: '/Observation',

    /** GET /Observation/paged — paginated list with full filters */
    listPaged: '/Observation/paged',

    /** GET /Observation/{id} — full detail */
    detail: (id: string) => `/Observation/${id}`,

    /** GET /Observation/my — current user's observations (unpaginated) */
    myList: '/Observation/my',

    /** GET /Observation/my/paged — current user's observations (paginated) */
    myListPaged: '/Observation/my/paged',

    /** POST /Observation/{id}/review — review & assign */
    review: (id: string) => `/Observation/${id}/review`,

    /** POST /Observation/{id}/complete — complete with signature */
    complete: (id: string) => `/Observation/${id}/complete`,

    /** POST /Observation/{id}/close — close observation */
    close: (id: string) => `/Observation/${id}/close`,

    attachments: {
      /** GET /Observation/{observationId}/attachments — list */
      list: (observationId: string) => `/Observation/${observationId}/attachments`,

      /** GET /Observation/{observationId}/attachments/paged — paginated */
      listPaged: (observationId: string) => `/Observation/${observationId}/attachments/paged`,

      /** POST /Observation/{observationId}/attachments — upload */
      upload: (observationId: string) => `/Observation/${observationId}/attachments`,

      /** DELETE /Observation/attachments/{attachmentId} — delete */
      delete: (attachmentId: string) => `/Observation/attachments/${attachmentId}`
    }
  }
}
