export const ENDPOINT_PATHS = {
  training: {
    statistics: '/Training/statistics'
  },
  auth: {
    register: '/Auth/register'
  },
  departments: '/Departments',
  sites: '/Sites/paged',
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
    correctiveActions: '/Incident/corrective-actions',
    reports: '/Incident/reports',
    details: '/Incident/{id}',
    update: '/Incident/{id}',
    assignOfficer: '/Incident/{id}/assign-officer/{officerId}',
    injuries: '/Incident/{incidentId}/injuries',
    injuryById: '/Incident/injuries/{id}',
    witnesses: '/Incident/{incidentId}/witnesses',
    witnessById: '/Incident/witnesses/{id}',
    decideInvestigation: '/Incident/{id}/decide-investigation'
  },
  users: {
    users: '/Users',
    paged: '/Users/paged'
  },
  Risk: {
    listing: '/Risk/paged',
    create: '/Risk',
    byId: '/Risk',
    controls: '/Risk/controls',
    risks: '/Risk/risks',
    statuses: '/Risk/statuses'
  },
  operationsSafety: {
    inspections: '/Inspections',
    inspectionTemplates: '/Inspections/templates',
    sites: '/Sites',
    departments: '/Departments',
    inspectors: '/Users/get-inspector-users',
    inspectionTypesSettings: '/Inspections/types',
    inspectionChecklistsSettings: '/Inspections/Checklists'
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
  }
}
