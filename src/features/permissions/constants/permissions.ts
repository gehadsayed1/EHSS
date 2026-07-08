export const PERMISSIONS = {
  // ── Company Profile (51 perms, 11 sub-modules) ──
  COMPANY: {
    VIEW: 'Company.View' as const,
    EDIT: 'Company.Edit' as const,
    MANAGE: 'Company.Manage' as const,
  },
  SAFETY_POLICY: {
    VIEW: 'SafetyPolicy.View' as const,
    CREATE: 'SafetyPolicy.Create' as const,
    EDIT: 'SafetyPolicy.Edit' as const,
    APPROVE: 'SafetyPolicy.Approve' as const,
    DISTRIBUTE: 'SafetyPolicy.Distribute' as const,
  },
  SAFETY_ROLES: {
    VIEW: 'SafetyRoles.View' as const,
    MANAGE: 'SafetyRoles.Manage' as const,
    ASSIGN: 'SafetyRoles.Assign' as const,
  },
  LICENSES: {
    VIEW: 'Licenses.View' as const,
    CREATE: 'Licenses.Create' as const,
    EDIT: 'Licenses.Edit' as const,
    DELETE: 'Licenses.Delete' as const,
    RENEW: 'Licenses.Renew' as const,
  },
  CONTRACTS: {
    VIEW: 'Contracts.View' as const,
    CREATE: 'Contracts.Create' as const,
    EDIT: 'Contracts.Edit' as const,
    DELETE: 'Contracts.Delete' as const,
    RENEW: 'Contracts.Renew' as const,
  },
  EXTERNAL: {
    VIEW_ONLY: 'External.ViewOnly' as const,
    COMMENT: 'External.Comment' as const,
    REPLY: 'External.Reply' as const,
    SIGN: 'External.Sign' as const,
    SEND: 'External.Send' as const,
  },
  EMPLOYEES: {
    VIEW: 'Employees.View' as const,
    CREATE: 'Employees.Create' as const,
    EDIT: 'Employees.Edit' as const,
    DELETE: 'Employees.Delete' as const,
    HEALTH_VIEW: 'Employees.HealthView' as const,
  },
  DEPARTMENTS: {
    VIEW: 'Departments.View' as const,
    CREATE: 'Departments.Create' as const,
    EDIT: 'Departments.Edit' as const,
    DELETE: 'Departments.Delete' as const,
  },
  SITES: {
    VIEW: 'Sites.View' as const,
    CREATE: 'Sites.Create' as const,
    EDIT: 'Sites.Edit' as const,
    DELETE: 'Sites.Delete' as const,
  },
  USERS: {
    VIEW: 'Users.View' as const,
    CREATE: 'Users.Create' as const,
    EDIT: 'Users.Edit' as const,
    DELETE: 'Users.Delete' as const,
    MANAGE_ROLES: 'Users.ManageRoles' as const,
    MANAGE_PERMISSIONS: 'Users.ManagePermissions' as const,
    VIEW_PERMISSIONS: 'Users.ViewPermissions' as const,
  },
  ROLES: {
    VIEW: 'Roles.View' as const,
    CREATE: 'Roles.Create' as const,
    EDIT: 'Roles.Edit' as const,
    DELETE: 'Roles.Delete' as const,
    MANAGE_PERMISSIONS: 'Roles.ManagePermissions' as const,
  },

  // ── Operations Safety ──
  PERMITS: {
    CREATE: 'Permits.Create' as const,
    VIEW: 'Permits.View' as const,
    EDIT: 'Permits.Edit' as const,
    APPROVE: 'Permits.Approve' as const,
    CLOSE: 'Permits.Close' as const,
    DELETE: 'Permits.Delete' as const,
  },
  INSPECTIONS: {
    CREATE: 'Inspections.Create' as const,
    VIEW: 'Inspections.View' as const,
    EDIT: 'Inspections.Edit' as const,
    APPROVE: 'Inspections.Approve' as const,
    DELETE: 'Inspections.Delete' as const,
    CHECKLISTS_MANAGE: 'Inspections.Checklists.Manage' as const,
  },
  AUDITS: {
    CREATE: 'Audits.Create' as const,
    VIEW: 'Audits.View' as const,
    EDIT: 'Audits.Edit' as const,
    APPROVE: 'Audits.Approve' as const,
    CLOSE: 'Audits.Close' as const,
    DELETE: 'Audits.Delete' as const,
    TEMPLATES_MANAGE: 'Audits.Templates.Manage' as const,
  },
  ENVIRONMENTAL: {
    VIEW: 'Environmental.View' as const,
    CREATE: 'Environmental.Create' as const,
    EDIT: 'Environmental.Edit' as const,
    CLOSE: 'Environmental.Close' as const,
    TEMPLATES_MANAGE: 'Environmental.Templates.Manage' as const,
  },
  CONFINED_SPACES: {
    CREATE: 'ConfinedSpaces.Create' as const,
    VIEW: 'ConfinedSpaces.View' as const,
    EDIT: 'ConfinedSpaces.Edit' as const,
    APPROVE: 'ConfinedSpaces.Approve' as const,
    CLOSE: 'ConfinedSpaces.Close' as const,
    TEMPLATES_MANAGE: 'ConfinedSpaces.Templates.Manage' as const,
  },
  EVACUATION: {
    CREATE: 'Evacuation.Create' as const,
    VIEW: 'Evacuation.View' as const,
    EDIT: 'Evacuation.Edit' as const,
    START: 'Evacuation.Start' as const,
    END: 'Evacuation.End' as const,
    CANCEL: 'Evacuation.Cancel' as const,
    TEMPLATES_MANAGE: 'Evacuation.Templates.Manage' as const,
    TEAM_ASSIGN: 'Evacuation.Team.Assign' as const,
  },
  EQUIPMENT: {
    VIEW: 'Equipment.View' as const,
    CREATE: 'Equipment.Create' as const,
    EDIT: 'Equipment.Edit' as const,
    DELETE: 'Equipment.Delete' as const,
    INSPECT: 'Equipment.Inspect' as const,
    PPM_MANAGE: 'Equipment.Ppm.Manage' as const,
    CALIBRATION_MANAGE: 'Equipment.Calibration.Manage' as const,
    TYPES_MANAGE: 'Equipment.Types.Manage' as const,
  },

  // ── Observations & Tasks ──
  OBSERVATIONS: {
    CREATE: 'Observations.Create' as const,
    VIEW: 'Observations.View' as const,
    EDIT: 'Observations.Edit' as const,
    REVIEW: 'Observations.Review' as const,
    CLOSE: 'Observations.Close' as const,
    REJECT: 'Observations.Reject' as const,
  },
  TASKS: {
    CREATE: 'Tasks.Create' as const,
    VIEW: 'Tasks.View' as const,
    EDIT: 'Tasks.Edit' as const,
    COMPLETE: 'Tasks.Complete' as const,
    APPROVE: 'Tasks.Approve' as const,
    REASSIGN: 'Tasks.Reassign' as const,
    DELETE: 'Tasks.Delete' as const,
    LEADERBOARD_VIEW: 'Tasks.Leaderboard.View' as const,
  },

  // ── Incidents (23 perms) ──
  INCIDENTS: {
    CREATE: 'Incidents.Create' as const,
    VIEW: 'Incidents.View' as const,
    EDIT: 'Incidents.Edit' as const,
    DELETE: 'Incidents.Delete' as const,
    APPROVE: 'Incidents.Approve' as const,
    CLOSE: 'Incidents.Close' as const,
    ASSIGN: 'Incidents.Assign' as const,
  },
  INVESTIGATIONS: {
    CREATE: 'Investigations.Create' as const,
    VIEW: 'Investigations.View' as const,
    EDIT: 'Investigations.Edit' as const,
    DELETE: 'Investigations.Delete' as const,
    APPROVE: 'Investigations.Approve' as const,
    FIELD: 'Investigations.Field' as const,
    INTERVIEW: 'Investigations.Interview' as const,
  },
  ROOT_CAUSE_ANALYSIS: {
    CREATE: 'RootCauseAnalysis.Create' as const,
    VIEW: 'RootCauseAnalysis.View' as const,
    EDIT: 'RootCauseAnalysis.Edit' as const,
  },
  CORRECTIVE_ACTIONS: {
    CREATE: 'CorrectiveActions.Create' as const,
    VIEW: 'CorrectiveActions.View' as const,
    EDIT: 'CorrectiveActions.Edit' as const,
    COMPLETE: 'CorrectiveActions.Complete' as const,
    APPROVE: 'CorrectiveActions.Approve' as const,
    DELETE: 'CorrectiveActions.Delete' as const,
  },

  // ── Training (22 perms, 6 sub-modules) ──
  TRAINING_PROGRAMS: {
    CREATE: 'TrainingPrograms.Create' as const,
    VIEW: 'TrainingPrograms.View' as const,
    EDIT: 'TrainingPrograms.Edit' as const,
    DELETE: 'TrainingPrograms.Delete' as const,
  },
  TRAINING_PLANS: {
    CREATE: 'TrainingPlans.Create' as const,
    VIEW: 'TrainingPlans.View' as const,
    EDIT: 'TrainingPlans.Edit' as const,
    DELETE: 'TrainingPlans.Delete' as const,
  },
  TRAINING_SESSIONS: {
    CREATE: 'TrainingSessions.Create' as const,
    VIEW: 'TrainingSessions.View' as const,
    EDIT: 'TrainingSessions.Edit' as const,
    START: 'TrainingSessions.Start' as const,
    END: 'TrainingSessions.End' as const,
    DELETE: 'TrainingSessions.Delete' as const,
  },
  TRAINING_ATTENDANCE: {
    MANAGE: 'TrainingAttendance.Manage' as const,
    VIEW: 'TrainingAttendance.View' as const,
  },
  TRAINING_CERTIFICATES: {
    CREATE: 'TrainingCertificates.Create' as const,
    VIEW: 'TrainingCertificates.View' as const,
    DELETE: 'TrainingCertificates.Delete' as const,
    UPLOAD: 'TrainingCertificates.Upload' as const,
  },
  TRAINING_EVALUATION: {
    CREATE: 'TrainingEvaluation.Create' as const,
    VIEW: 'TrainingEvaluation.View' as const,
  },

  // ── Risk Management (25 perms, 5+ sub-modules) ──
  RISKS: {
    CREATE: 'Risks.Create' as const,
    VIEW: 'Risks.View' as const,
    EDIT: 'Risks.Edit' as const,
    DELETE: 'Risks.Delete' as const,
    CLOSE: 'Risks.Close' as const,
    ASSESS: 'Risks.Assess' as const,
  },
  HAZARDS: {
    CREATE: 'Hazards.Create' as const,
    VIEW: 'Hazards.View' as const,
    EDIT: 'Hazards.Edit' as const,
    DELETE: 'Hazards.Delete' as const,
    LINK: 'Hazards.Link' as const,
  },
  CONTROLS: {
    CREATE: 'Controls.Create' as const,
    VIEW: 'Controls.View' as const,
    EDIT: 'Controls.Edit' as const,
    DELETE: 'Controls.Delete' as const,
    VERIFY: 'Controls.Verify' as const,
  },
  JSA: {
    CREATE: 'JSA.Create' as const,
    VIEW: 'JSA.View' as const,
    EDIT: 'JSA.Edit' as const,
    DELETE: 'JSA.Delete' as const,
    APPROVE: 'JSA.Approve' as const,
  },
  RISK_REVIEWS: {
    CREATE: 'RiskReviews.Create' as const,
    VIEW: 'RiskReviews.View' as const,
    DELETE: 'RiskReviews.Delete' as const,
  },
  CHEMICALS: {
    CREATE: 'Chemicals.Create' as const,
    VIEW: 'Chemicals.View' as const,
    EDIT: 'Chemicals.Edit' as const,
    DELETE: 'Chemicals.Delete' as const,
  },
  PPE: {
    CREATE: 'Ppe.Create' as const,
    VIEW: 'Ppe.View' as const,
    EDIT: 'Ppe.Edit' as const,
    DELETE: 'Ppe.Delete' as const,
  },

  // ── Other Modules ──
  FIRST_AID: {
    VIEW: 'FirstAid.View' as const,
    CREATE: 'FirstAid.Create' as const,
    EDIT: 'FirstAid.Edit' as const,
    DELETE: 'FirstAid.Delete' as const,
    MANAGE: 'FirstAid.Manage' as const,
    USE: 'FirstAid.Use' as const,
  },
  DOCUMENT_LIBRARY: {
    VIEW: 'DocumentLibrary.View' as const,
    UPLOAD: 'DocumentLibrary.Upload' as const,
    EDIT: 'DocumentLibrary.Edit' as const,
    DELETE: 'DocumentLibrary.Delete' as const,
    MANAGE_CATEGORIES: 'DocumentLibrary.ManageCategories' as const,
  },
  REPORTS: {
    VIEW: 'Reports.View' as const,
    EXPORT: 'Reports.Export' as const,
    PRINT: 'Reports.Print' as const,
    MANAGE: 'Reports.Manage' as const,
    KPIS: 'Reports.Kpis' as const,
    SCHEDULE: 'Reports.Schedule' as const,
  },
  DASHBOARD: {
    VIEW: 'Dashboard.View' as const,
    MANAGE: 'Dashboard.Manage' as const,
  },
  AUDIT_LOG: {
    VIEW: 'AuditLog.View' as const,
    EXPORT: 'AuditLog.Export' as const,
  },

  // ── New: Cross-cutting permissions (backend Permissions.cs) ──
  NOTIFICATIONS: {
    VIEW: 'Notifications.View' as const,
    CREATE: 'Notifications.Create' as const,
    SEND: 'Notifications.Send' as const,
    MANAGE: 'Notifications.Manage' as const,
  },
  INTEGRATIONS: {
    VIEW: 'Integrations.View' as const,
    CONFIGURE: 'Integrations.Configure' as const,
    MANAGE: 'Integrations.Manage' as const,
  },
  API_KEYS: {
    MANAGE: 'ApiKeys.Manage' as const,
  },
  WEBHOOKS: {
    MANAGE: 'Webhooks.Manage' as const,
  },
  DOCUMENT_LIBRARY_EXT: {
    DOWNLOAD: 'DocumentLibrary.Download' as const,
    SHARE: 'DocumentLibrary.Share' as const,
    VERSIONS_VIEW: 'DocumentLibrary.Versions.View' as const,
  },
  PROFILE: {
    VIEW_OWN: 'Profile.ViewOwn' as const,
    EDIT_OWN: 'Profile.EditOwn' as const,
    IMPERSONATE: 'Profile.Impersonate' as const,
  },
  IMPORT: {
    BULK_CREATE: 'Import.Bulk.Create' as const,
    BULK_VIEW: 'Import.Bulk.View' as const,
    BULK_MANAGE: 'Import.Bulk.Manage' as const,
  },
  EXPORT: {
    ANY: 'Export.Any' as const,
  },
  PRINT: {
    ANY: 'Print.Any' as const,
  },

  // ── New: Unprotected modules ──
  NIOSH: {
    VIEW: 'Niosh.View' as const,
    CREATE: 'Niosh.Create' as const,
    EDIT: 'Niosh.Edit' as const,
    DELETE: 'Niosh.Delete' as const,
  },
  SPI: {
    VIEW: 'Spi.View' as const,
  },
  LOOKUPS: {
    VIEW: 'Lookups.View' as const,
    CREATE: 'Lookups.Create' as const,
    EDIT: 'Lookups.Edit' as const,
    DELETE: 'Lookups.Delete' as const,
  },
} as const
