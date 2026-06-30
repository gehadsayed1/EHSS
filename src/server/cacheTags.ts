/**
 * Canonical cache tag registry.
 *
 * ALL updateTag() calls in the codebase MUST use this file.
 * No magic strings allowed anywhere else.
 *
 * updateTag(tag) — single argument only, used in Server Actions for
 * read-your-own-writes semantics (Next.js 16+).
 *
 * Tag granularity:
 *   - List tags  (e.g. CACHE_TAGS.risks)        → invalidated on create/delete
 *   - Detail tags (e.g. CACHE_TAGS.riskById(id)) → invalidated on update of that record
 *   - Scoped tags (e.g. CACHE_TAGS.controlsByRisk(id)) → invalidated when controls of a risk change
 */

export const CACHE_TAGS = {
  // ── Risk domain ────────────────────────────────────────────────────────────
  /** Invalidate: create, delete, status change */
  risks: 'risks',

  /** Invalidate: update of a specific risk record */
  riskById: (id: string) => `risk-${id}`,

  // ── Controls domain ────────────────────────────────────────────────────────
  /** Invalidate: create, delete (standalone controls list) */
  controls: 'controls',

  /** Invalidate: create, delete (standalone controls list) - locale specific */
  controlsByLocale: (locale: string) => `controls-${locale}`,

  /** Invalidate: update/verify of a specific control */
  controlById: (id: string) => `control-${id}`,

  /** Invalidate: create/delete of controls scoped to a risk (detail tab) */
  controlsByRisk: (riskId: string) => `controls-risk-${riskId}`,

  /** Invalidate: create/delete of controls scoped to a risk and locale */
  controlsByRiskAndLocale: (riskId: string, locale: string) => `controls-risk-${riskId}-${locale}`,

  // ── Assessments domain ─────────────────────────────────────────────────────
  /** Invalidate: any assessment change */
  assessments: 'assessments',

  /** Invalidate: create/update/delete of assessments for a specific risk */
  assessmentsByRisk: (riskId: string) => `assessments-${riskId}`,

  // ── Reviews domain ─────────────────────────────────────────────────────────
  /** Invalidate: create/delete in the cross-risk monitoring view */
  reviews: 'reviews',

  /** Invalidate: create/delete of reviews for a specific risk */
  reviewsByRisk: (riskId: string) => `reviews-${riskId}`,

  // ── JSA domain ─────────────────────────────────────────────────────────────
  /** Invalidate: create, delete, approve */
  jsas: 'jsas',

  /** Invalidate: update of a specific JSA */
  jsaById: (id: string) => `jsa-${id}`,

  // ── Hazards domain ─────────────────────────────────────────────────────────
  /** Invalidate: create, delete */
  hazards: 'hazards',

  /** Invalidate: update of a specific hazard */
  hazardById: (id: string) => `hazard-${id}`,

  // ── Statistics ─────────────────────────────────────────────────────────────
  /** Invalidate: any mutation that changes aggregate counts (legacy — use per-domain tags) */
  statistics: 'statistics',

  /** Per-domain statistics tags — granular invalidation, one domain at a time */
  riskStatistics: 'risk-stats',
  incidentStatistics: 'incident-stats',
  trainingStatistics: 'training-stats',
  taskStatistics: 'task-stats',
  observationStatistics: 'observation-stats',
  equipmentStatistics: 'equipment-stats',
  confinedSpaceStatistics: 'confined-space-stats',
  environmentalStatistics: 'env-stats',
  firstAidStatistics: 'first-aid-stats',
  evacuationStatistics: 'evacuation-stats',
  inspectionStatistics: 'inspection-stats',
  reportsStatistics: 'reports-stats',
  documentLibraryStatistics: 'doc-library-stats',
  auditLogStatistics: 'audit-log-stats',
  auditStatistics: 'audit-stats',

  // ── Lookup / reference data ────────────────────────────────────────────────
  /** Departments list — rarely changes; revalidate on department mutations */
  departments: 'departments',

  /** Users list — revalidate on user mutations */
  users: 'users',

  /** Sites/locations list — revalidate on site mutations */
  sites: 'sites',

  /** Activities lookup — revalidate on activity mutations */
  activities: 'activities',

  /** Invalidate: update of a specific activity record */
  activityById: (id: string) => `activity-${id}`,

  /** Regions lookup — revalidate on region mutations */
  regions: 'regions',

  /** Invalidate: update of a specific region record */
  regionById: (id: string) => `region-${id}`,

  /** Cities lookup — revalidate on city mutations */
  cities: 'cities',

  /** Invalidate: update of a specific city record */
  cityById: (id: string) => `city-${id}`,

  /** Lookup module aggregate statistics */
  lookupStatistics: 'lookup-statistics',

  // ── Audit Logs domain ──────────────────────────────────────────────────────
  /** Audit log list — append-only, never invalidated by mutations in this app */
  auditLogs: 'audit-logs',

  /** Audit log statistics — revalidate when new logs arrive */
  auditLogStats: 'audit-log-stats',

  // ── NIOSH Lifting Analysis domain ──────────────────────────────────────────
  /** Invalidate: calculate-and-save, delete */
  niosh: 'niosh',

  /** Invalidate: update of a specific NIOSH analysis record */
  nioshById: (id: string) => `niosh-${id}`,

  // ── Inspection domain ────────────────────────────────────────────────────────
  /** Invalidate: create, delete, status change */
  inspections: 'inspections',

  /** Invalidate: update of a specific inspection record */
  inspectionById: (id: string) => `inspection-${id}`,

  /** Invalidate: user management changes affecting inspectors */
  inspectors: 'inspectors',

  /** Invalidate: create, update, delete, toggle of inspection types */
  inspectionTypes: 'inspection-types',

  /** Invalidate: create, update, delete, toggle of inspection templates */
  inspectionTemplates: 'inspection-templates',

  /** Invalidate: create, update, delete, toggle of inspection checklists */
  inspectionChecklists: 'inspection-checklists',

  /** Invalidate: inspection checklist items (reorder, delete, create) */
  inspectionChecklistItems: 'inspection-checklist-items',

  /** Invalidate: inspection findings paged list */
  inspectionFindings: 'inspection-findings',

  // ── Reports domain ─────────────────────────────────────────────────────────
  /** Invalidate: generate, delete */
  reports: 'reports',

  /** Invalidate: update of a specific report record */
  reportById: (id: string) => `report-${id}`,

  /** Invalidate: create, update, delete, toggle of templates */
  reportTemplates: 'report-templates',

  /** Invalidate: update of a specific template */
  reportTemplateById: (id: string) => `report-template-${id}`,

  /** Invalidate: create, update, delete, toggle of schedules */
  reportSchedules: 'report-schedules',

  /** Invalidate: update of a specific schedule */
  reportScheduleById: (id: string) => `report-schedule-${id}`,

  /** Invalidate: create, update, delete, toggle of KPIs */
  reportKpis: 'report-kpis',

  /** Invalidate: update of a specific KPI */
  reportKpiById: (id: string) => `report-kpi-${id}`,

  /** Invalidate: any mutation that changes report aggregate counts */
  reportStatistics: 'report-statistics',

  // ── EHS Environmental Cases domain ────────────────────────────────────────
  //
  // Invalidation rules:
  //   envCases              → create, delete, status change (list-level)
  //   envCaseById(id)       → update, close of a specific case (detail-level)
  //   envRequirements       → cross-case requirement list (global view)
  //   envRequirementsByCase → complete, approve, reject scoped to one case
  //   envTemplates          → create, update, delete of templates
  //   envStatistics         → any mutation that changes aggregate counts
  //
  // Usage contract:
  //   server/queries/environmentalQueries.ts  → tags: [CACHE_TAGS.envCases]
  //   server/actions/environmentalActions.ts  → updateTag(CACHE_TAGS.envCases)
  //   NO inline tag strings anywhere else.

  /** Invalidate: create, delete, status change — busts the paginated list */
  envCases: 'env-cases',

  /** Invalidate: update or close of a specific case — busts the detail page */
  envCaseById: (id: string) => `env-case-${id}`,

  /** Invalidate: any requirement mutation visible in a cross-case view */
  envRequirements: 'env-requirements',

  /** Invalidate: complete, approve, reject of requirements scoped to one case */
  envRequirementsByCase: (caseId: string) => `env-requirements-case-${caseId}`,

  /** Invalidate: create, update, delete, toggle of EHS templates */
  envTemplates: 'env-templates',

  /** Invalidate: create, update, delete of EHS case types */
  envCaseTypes: 'env-case-types',

  /** Invalidate: any mutation that changes EHS aggregate counts */
  envStatistics: 'env-statistics',

  // ── Equipment domain ───────────────────────────────────────────────────────
  //
  // Invalidation rules:
  //   equipment              → create, delete, status change (list-level)
  //   equipmentById(id)      → update of a specific equipment record
  //   equipmentTypes         → create, update, delete, toggle of types
  //   equipmentChecklists    → create, update, delete of checklists
  //   equipmentInspections   → create of inspections (global view)
  //   equipmentInspectionsByEquipment(id) → inspections scoped to one equipment
  //   equipmentPPMs          → create, complete of PPMs (global view)
  //   equipmentPPMsByEquipment(id)        → PPMs scoped to one equipment
  //   equipmentCalibrations  → create of calibrations (global view)
  //   equipmentCalibrationsByEquipment(id) → calibrations scoped to one equipment
  //   equipmentAttachments(id) → upload, delete of attachments for one equipment
  //   equipmentStatistics    → any mutation that changes aggregate counts
  //
  // Usage contract:
  //   server/queries/equipmentQueries.ts  → tags: [CACHE_TAGS.equipment]
  //   server/actions/equipmentActions.ts  → updateTag(CACHE_TAGS.equipment)
  //   NO inline tag strings anywhere else.

  /** Invalidate: create, delete — busts the paginated equipment list */
  equipment: 'equipment',

  /** Invalidate: update of a specific equipment record */
  equipmentById: (id: string) => `equipment-${id}`,

  /** Invalidate: create, update, delete, toggle of equipment types */
  equipmentTypes: 'equipment-types',

  /** Invalidate: update of a specific equipment type */
  equipmentTypeById: (id: string) => `equipment-type-${id}`,

  /** Invalidate: create, update, delete of checklists */
  equipmentChecklists: 'equipment-checklists',

  /** Invalidate: update of a specific checklist */
  equipmentChecklistById: (id: string) => `equipment-checklist-${id}`,

  /** Invalidate: create of inspections (global cross-equipment view) */
  equipmentInspections: 'equipment-inspections',

  /** Invalidate: create of inspections scoped to one equipment */
  equipmentInspectionsByEquipment: (equipmentId: string) => `equipment-inspections-${equipmentId}`,

  /** Invalidate: create, complete of PPMs (global cross-equipment view) */
  equipmentPPMs: 'equipment-ppms',

  /** Invalidate: create, complete of PPMs scoped to one equipment */
  equipmentPPMsByEquipment: (equipmentId: string) => `equipment-ppms-${equipmentId}`,

  /** Invalidate: create of calibrations (global cross-equipment view) */
  equipmentCalibrations: 'equipment-calibrations',

  /** Invalidate: create of calibrations scoped to one equipment */
  equipmentCalibrationsByEquipment: (equipmentId: string) => `equipment-calibrations-${equipmentId}`,

  /** Invalidate: upload, delete of attachments for one equipment */
  equipmentAttachments: (equipmentId: string) => `equipment-attachments-${equipmentId}`,

  // ── Audit domain ────────────────────────────────────────────────────────────

  /** Invalidate: create, delete, status change */
  audits: 'audits',

  /** Invalidate: update of a specific audit record */
  auditById: (id: string) => `audit-${id}`,

  /** Invalidate: user management changes affecting auditors */
  auditors: 'auditors',

  // ── Evacuation domain ──────────────────────────────────────────────────────
  //
  // Invalidation rules:
  //   evacuations              → create, delete, status change (list-level)
  //   evacuationById(id)       → update, lifecycle of a specific evacuation
  //   evacuationAssignments    → create, update, delete of team assignments
  //   evacuationStats          → any mutation that changes aggregate counts
  //
  // Usage contract:
  //   server/queries/evacuationQueries.ts  → tags: [CACHE_TAGS.evacuations]
  //   server/actions/evacuationActions.ts  → updateTag(CACHE_TAGS.evacuations)
  //   NO inline tag strings anywhere else.

  /** Invalidate: create, delete, lifecycle change — busts the paginated list */
  evacuations: 'evacuations',

  /** Invalidate: update or lifecycle of a specific evacuation — busts the detail page */
  evacuationById: (id: string) => `evacuation-${id}`,

  /** Invalidate: create, update, delete, toggle of team assignments */
  evacuationAssignments: 'evacuation-assignments',

  /** Invalidate: any mutation that changes evacuation aggregate counts */
  evacuationStats: 'evacuation-stats',

  /** Invalidate: create, update, delete, toggle of evacuation templates */
  evacuationTemplates: 'evacuation-templates',

  /** Invalidate: update of a specific evacuation template */
  evacuationTemplateById: (id: string) => `evacuation-template-${id}`,

  /** Invalidate: upload or delete of evacuation attachments */
  evacuationAttachments: (evacuationId: string) => `evacuation-attachments-${evacuationId}`,

  /** Invalidate: create or complete of evacuation corrective actions */
  evacuationCorrectiveActions: (evacuationId: string) => `evacuation-corrective-actions-${evacuationId}`,

  // ── Confined Spaces domain ────────────────────────────────────────────────
  //
  // Invalidation rules:
  //   confinedSpaces                   → create, delete, status change (list-level)
  //   confinedSpaceById(id)            → update, workflow of a specific permit (detail-level)
  //   confinedSpaceTemplates           → create, update, delete, toggle of templates
  //   confinedSpacePermitTypes         → create, update, delete of permit types
  //   confinedSpaceStatistics          → any mutation that changes aggregate counts
  //
  // Usage contract:
  //   server/queries/confinedSpacesQueries.ts  → tags: [CACHE_TAGS.confinedSpaces]
  //   server/actions/confinedSpaceActions.ts  → updateTag(CACHE_TAGS.confinedSpaces)
  //   NO inline tag strings anywhere else.

  /** Invalidate: create, delete, status change — busts the paginated list */
  confinedSpaces: 'confined-spaces',

  /** Invalidate: update or workflow of a specific permit — busts the detail page */
  confinedSpaceById: (id: string) => `confined-space-${id}`,

  /** Invalidate: create, update, delete, toggle of confined space templates */
  confinedSpaceTemplates: 'confined-space-templates',

  /** Invalidate: create, update, delete of confined space permit types */
  confinedSpacePermitTypes: 'confined-space-permit-types',

  // ── Work Permits domain ───────────────────────────────────────────────────
  //
  // Invalidation rules:
  //   workPermits                     → create, delete, status change (list-level)
  //   workPermitById(id)              → update, workflow of a specific permit (detail-level)
  //   workPermitTemplates             → create, update, delete, toggle of templates
  //   workPermitTypes                 → create, update, delete of permit types
  //
  /** Invalidate: create, delete, status change — busts the paginated list */
  workPermits: 'work-permits',

  /** Invalidate: update or workflow of a specific permit — busts the detail page */
  workPermitById: (id: string) => `work-permit-${id}`,

  /** Invalidate: create, update, delete, toggle of work permit templates */
  workPermitTemplates: 'work-permit-templates',

  /** Invalidate: create, update, delete of work permit types */
  workPermitTypes: 'work-permit-types',

  // ── Observation domain ─────────────────────────────────────────────────────
  //
  // Invalidation rules:
  //   observations               → create, delete, status change (list-level)
  //   observationById(id)        → update, workflow of a specific observation (detail-level)
  //   observationStats           → any mutation that changes aggregate counts
  //
  // Usage contract:
  //   server/queries/observationQueries.ts  → tags: [CACHE_TAGS.observations]
  //   server/actions/observationActions.ts  → updateTag(CACHE_TAGS.observations)
  //   NO inline tag strings anywhere else.

  /** Invalidate: create, delete, workflow change — busts the paginated list */
  observations: 'observations',

  /** Invalidate: update or workflow of a specific observation — busts the detail page */
  observationById: (id: string) => `observation-${id}`,

  /** Invalidate: any mutation that changes observation aggregate counts */
  observationStats: 'observation-stats',

  // ── Task domain ──────────────────────────────────────────────────────────
  //
  // Invalidation rules:
  //   tasks                    → create, delete, status change (list-level)
  //   taskById(id)             → update, workflow of a specific task (detail-level)
  //
  // Usage contract:
  //   server/queries/taskQueries.ts  → tags: [CACHE_TAGS.tasks]
  //   server/actions/taskActions.ts  → updateTag(CACHE_TAGS.tasks)

  /** Invalidate: create, delete, workflow change — busts the paginated list */
  tasks: 'tasks',

  /** Invalidate: update or workflow of a specific task — busts the detail page */
  taskById: (id: string) => `task-${id}`,

  /** Invalidate: /api/Tasks (plural) unified queries — busts all admin task views */
  unifiedTasks: 'unifiedTasks'
} as const
