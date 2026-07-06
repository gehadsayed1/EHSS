import type { ListExportColumn } from '@/utils/listExcelColumns'

const n = (field: string, arField?: string) => (row: any) => {
  if (arField) return row[arField] || row[field] || '-'
  return row[field] ?? '-'
}

// ─── Module 3: Incidents ─────────────────────────────────────────────────────

import type { IncidentListItem, CorrectiveAction, InjuryDetails, Witness, InvestigationDetails, IncidentAttachment } from '@/types/incidents'

export const incidentExportColumns: ListExportColumn<IncidentListItem>[] = [
  { key: (_, idx) => (idx ?? 0) + 1, label: '#', width: 5, align: 'center' },
  { key: 'incidentNumber', label: 'Incident Number', width: 18, labelKey: 'module_3.incidents.table.columns.incidentNumber' },
  { key: 'typeName', label: 'Type', width: 20, labelKey: 'module_3.incidents.table.columns.typeName' },
  { key: 'statusName', label: 'Status', width: 16, labelKey: 'module_3.incidents.table.columns.statusName' },
  { key: 'incidentDateTime', label: 'Date/Time', width: 22, format: 'date', labelKey: 'module_3.incidents.table.columns.incidentDateTime' },
  { key: (row) => row.locationAr || row.location || '-', label: 'Location', width: 25, labelKey: 'module_3.incidents.table.columns.location' },
  { key: 'reportedByName', label: 'Reported By', width: 20, labelKey: 'module_3.incidents.table.columns.reportedByName' },
  { key: 'reportedAt', label: 'Reported At', width: 22, format: 'date', labelKey: 'module_3.incidents.table.columns.reportedAt' },
  { key: 'directOfficerName', label: 'Direct Officer', width: 20, labelKey: 'module_3.incidents.table.columns.directOfficerName' },
  { key: 'priorityName', label: 'Priority', width: 12, labelKey: 'module_3.incidents.table.columns.priorityName' }
]

export const correctiveActionExportColumns: ListExportColumn<any>[] = [
  { key: n('description', 'descriptionAr'), label: 'Description', width: 30, labelKey: 'module_3.incidents.correctiveActions.columns.description' },
  { key: 'descriptionAr', label: 'Description (AR)', width: 30, labelKey: 'module_3.incidents.correctiveActions.columns.descriptionAr' },
  { key: 'actionTypeName', label: 'Type', width: 15, labelKey: 'module_3.incidents.correctiveActions.columns.actionTypeName' },
  { key: 'priorityName', label: 'Priority', width: 12, labelKey: 'module_3.incidents.correctiveActions.columns.priorityName' },
  { key: 'statusName', label: 'Status', width: 15, labelKey: 'module_3.incidents.correctiveActions.columns.statusName' },
  { key: 'assignedToUserName', label: 'Assigned To', width: 20, labelKey: 'module_3.incidents.correctiveActions.columns.assignedToUserName' },
  { key: 'dueDate', label: 'Due Date', width: 15, format: 'date', labelKey: 'module_3.incidents.correctiveActions.columns.dueDate' }
]

export const incidentDetailOverviewColumns: ListExportColumn<any>[] = [
  { key: '_section', label: 'Section', width: 15 },
  { key: 'incidentNumber', label: 'Incident Number', width: 18, labelKey: 'module_3.incidents.table.columns.incidentNumber' },
  { key: 'typeName', label: 'Type', width: 20, labelKey: 'module_3.incidents.table.columns.typeName' },
  { key: 'statusName', label: 'Status', width: 16, labelKey: 'module_3.incidents.table.columns.statusName' },
  { key: 'incidentDateTime', label: 'Date/Time', width: 22, format: 'date', labelKey: 'module_3.incidents.table.columns.incidentDateTime' },
  { key: (row) => row.locationAr || row.location || '-', label: 'Location', width: 25, labelKey: 'module_3.incidents.detail.columns.overview.location' },
  { key: (row) => row.descriptionAr || row.description || '-', label: 'Description', width: 30, labelKey: 'module_3.incidents.detail.columns.overview.description' },
  { key: 'reportedByName', label: 'Reported By', width: 20, labelKey: 'module_3.incidents.table.columns.reportedByName' },
  { key: 'directOfficerName', label: 'Direct Officer', width: 20, labelKey: 'module_3.incidents.table.columns.directOfficerName' },
  { key: 'financialLoss', label: 'Financial Loss', width: 16, labelKey: 'module_3.incidents.detail.columns.overview.financialLoss' },
  { key: (row) => (row.requiresInvestigation ? 'Yes' : 'No'), label: 'Requires Investigation', width: 20, labelKey: 'module_3.incidents.detail.columns.overview.requiresInvestigation' }
]

export const incidentInjuryExportColumns: ListExportColumn<any>[] = [
  { key: '_section', label: 'Section', width: 15 },
  { key: n('personName', 'personNameAr'), label: 'Person Name', width: 25, labelKey: 'module_3.incidents.detail.columns.injuries.personName' },
  { key: 'jobTitle', label: 'Job Title', width: 20, labelKey: 'module_3.incidents.detail.columns.injuries.jobTitle' },
  { key: 'injuryTypeName', label: 'Injury Type', width: 18, labelKey: 'module_3.incidents.detail.columns.injuries.injuryTypeName' },
  { key: n('bodyArea', 'bodyAreaAr'), label: 'Body Area', width: 18, labelKey: 'module_3.incidents.detail.columns.injuries.bodyArea' },
  { key: 'firstAidTypeName', label: 'First Aid Type', width: 20, labelKey: 'module_3.incidents.detail.columns.injuries.firstAidTypeName' },
  { key: 'healthStatusName', label: 'Health Status', width: 18, labelKey: 'module_3.incidents.detail.columns.injuries.healthStatusName' },
  { key: 'medicalFacility', label: 'Medical Facility', width: 22, labelKey: 'module_3.incidents.detail.columns.injuries.medicalFacility' },
  { key: (row) => (row.isEmployee ? 'Yes' : 'No'), label: 'Employee', width: 12, labelKey: 'module_3.incidents.detail.columns.injuries.isEmployee' }
]

export const incidentWitnessExportColumns: ListExportColumn<any>[] = [
  { key: '_section', label: 'Section', width: 15 },
  { key: 'name', label: 'Name', width: 25, labelKey: 'module_3.incidents.detail.columns.witnesses.name' },
  { key: 'jobTitle', label: 'Job Title', width: 20, labelKey: 'module_3.incidents.detail.columns.witnesses.jobTitle' },
  { key: 'contactNumber', label: 'Contact', width: 18, labelKey: 'module_3.incidents.detail.columns.witnesses.contactNumber' },
  { key: 'email', label: 'Email', width: 25, labelKey: 'module_3.incidents.detail.columns.witnesses.email' },
  { key: 'statement', label: 'Statement', width: 30, labelKey: 'module_3.incidents.detail.columns.witnesses.statement' },
  { key: 'witnessDate', label: 'Date', width: 16, format: 'date', labelKey: 'module_3.incidents.detail.columns.witnesses.witnessDate' },
  { key: (row) => (row.isEmployee ? 'Yes' : 'No'), label: 'Employee', width: 12, labelKey: 'module_3.incidents.detail.columns.witnesses.isEmployee' }
]

export const incidentInvestigationExportColumns: ListExportColumn<any>[] = [
  { key: '_section', label: 'Section', width: 15 },
  { key: 'taskNumber', label: 'Task #', width: 18, labelKey: 'module_3.incidents.detail.columns.investigations.taskNumber' },
  { key: n('title', 'titleAr'), label: 'Title', width: 25, labelKey: 'module_3.incidents.detail.columns.investigations.title' },
  { key: 'investigatorName', label: 'Investigator', width: 20, labelKey: 'module_3.incidents.detail.columns.investigations.investigatorName' },
  { key: 'stageName', label: 'Stage', width: 16, labelKey: 'module_3.incidents.detail.columns.investigations.stageName' },
  { key: 'startDate', label: 'Start Date', width: 18, format: 'date', labelKey: 'module_3.incidents.detail.columns.investigations.startDate' },
  { key: 'dueDate', label: 'Due Date', width: 18, format: 'date', labelKey: 'module_3.incidents.detail.columns.investigations.dueDate' },
  { key: 'statusName', label: 'Status', width: 16, labelKey: 'module_3.incidents.detail.columns.investigations.statusName' }
]

export const incidentAttachmentExportColumns: ListExportColumn<any>[] = [
  { key: '_section', label: 'Section', width: 15 },
  { key: 'fileName', label: 'File Name', width: 30, labelKey: 'module_3.incidents.detail.columns.attachments.fileName' },
  { key: 'fileType', label: 'Type', width: 15, labelKey: 'module_3.incidents.detail.columns.attachments.fileType' },
  { key: 'fileSize', label: 'Size', width: 12, labelKey: 'module_3.incidents.detail.columns.attachments.fileSize' },
  { key: 'uploadedByName', label: 'Uploaded By', width: 20, labelKey: 'module_3.incidents.detail.columns.attachments.uploadedByName' },
  { key: 'uploadedAt', label: 'Uploaded At', width: 20, format: 'date', labelKey: 'module_3.incidents.detail.columns.attachments.uploadedAt' }
]

// ─── Module 6: Risk Management ───────────────────────────────────────────────

export const riskExportColumns: ListExportColumn<any>[] = [
  { key: 'riskNumber', label: 'Risk #', width: 15, labelKey: 'risk.table.columns.riskNumber' },
  { key: (row) => row.titleAr || row.title || '-', label: 'Title', width: 25, labelKey: 'risk.table.columns.title' },
  { key: 'statusName', label: 'Status', width: 15, labelKey: 'risk.table.columns.status' },
  { key: 'departmentName', label: 'Department', width: 20, labelKey: 'risk.table.columns.department' },
  { key: 'locationName', label: 'Site', width: 20, labelKey: 'risk.table.columns.location' },
  { key: 'activityName', label: 'Activity', width: 20, labelKey: 'risk.table.columns.activity' },
  { key: 'riskOwnerName', label: 'Risk Owner', width: 20, labelKey: 'risk.table.columns.riskOwner' },
  { key: 'responsiblePartyName', label: 'Responsible Party', width: 20, labelKey: 'risk.table.columns.responsibleParty' }
]

export const hazardExportColumns: ListExportColumn<any>[] = [
  { key: 'hazardNumber', label: 'Hazard #', width: 15, labelKey: 'risk.hazard.columns.hazardNumber' },
  { key: 'hazardType', label: 'Type', width: 18, labelKey: 'risk.hazard.columns.hazard' },
  { key: (row) => row.descriptionAr || row.description || '-', label: 'Description', width: 25, labelKey: 'risk.hazard.columns.description' },
  { key: 'source', label: 'Source', width: 15, labelKey: 'risk.hazard.columns.source' },
  { key: 'statusName', label: 'Status', width: 15, labelKey: 'risk.hazard.columns.status' },
  { key: 'locationName', label: 'Location', width: 20, labelKey: 'risk.hazard.columns.location' }
]

export const controlExportColumns: ListExportColumn<any>[] = [
  { key: 'controlNumber', label: 'Control #', width: 15, labelKey: 'risk.controls.columns.controlNumber' },
  { key: (row) => row.descriptionAr || row.description || '-', label: 'Description', width: 25, labelKey: 'risk.controls.columns.description' },
  { key: 'controlTypeName', label: 'Type', width: 18, labelKey: 'risk.controls.columns.controlType' },
  { key: 'responsibleUserName', label: 'Responsible', width: 20, labelKey: 'risk.controls.columns.responsibleUser' },
  { key: 'responsibleDepartmentName', label: 'Department', width: 20, labelKey: 'risk.controls.columns.responsibleDepartment' },
  { key: 'dueDate', label: 'Due Date', width: 15, format: 'date', labelKey: 'risk.controls.columns.dueDate' },
  { key: 'verificationStatusName', label: 'Verification', width: 15, labelKey: 'risk.controls.columns.verificationStatus' }
]

export const jsaExportColumns: ListExportColumn<any>[] = [
  { key: 'jsaNumber', label: 'JSA #', width: 15, labelKey: 'risk.jsa.columns.jsaNumber' },
  { key: (row) => row.taskNameAr || row.taskName || '-', label: 'Task Name', width: 25, labelKey: 'risk.jsa.columns.task' },
  { key: 'statusName', label: 'Status', width: 15, labelKey: 'risk.jsa.columns.status' },
  { key: 'locationName', label: 'Location', width: 20, labelKey: 'risk.jsa.columns.location' },
  { key: 'createdByName', label: 'Created By', width: 20, labelKey: 'risk.jsa.columns.created' },
  { key: 'createdAt', label: 'Created Date', width: 15, format: 'date', labelKey: 'risk.jsa.columns.createdAt' }
]

export const hazardDetailOverviewColumns: ListExportColumn<any>[] = [
  { key: '_section', label: 'Section', width: 15 },
  { key: 'hazardNumber', label: 'Hazard #', width: 15, labelKey: 'risk.hazard.columns.hazardNumber' },
  { key: 'hazardType', label: 'Type', width: 18, labelKey: 'risk.hazard.columns.hazard' },
  { key: n('description', 'descriptionAr'), label: 'Description', width: 25, labelKey: 'risk.hazard.detail.columns.overview.description' },
  { key: n('taskOrProcess', 'taskOrProcessAr'), label: 'Task / Process', width: 25, labelKey: 'risk.hazard.detail.columns.overview.taskOrProcess' },
  { key: n('potentialConsequence', 'potentialConsequenceAr'), label: 'Potential Consequence', width: 25, labelKey: 'risk.hazard.detail.columns.overview.potentialConsequence' },
  { key: 'locationName', label: 'Location', width: 20, labelKey: 'risk.hazard.detail.columns.overview.location' },
  { key: 'source', label: 'Source', width: 15, labelKey: 'risk.hazard.detail.columns.overview.source' },
  { key: 'reportedByName', label: 'Reported By', width: 20, labelKey: 'risk.hazard.detail.columns.overview.reportedByName' },
  { key: 'reportedAt', label: 'Reported At', width: 18, format: 'date', labelKey: 'risk.hazard.detail.columns.overview.reportedAt' },
  { key: 'statusName', label: 'Status', width: 15, labelKey: 'risk.hazard.detail.columns.overview.statusName' }
]

export const hazardControlExportColumns: ListExportColumn<any>[] = [
  { key: '_section', label: 'Section', width: 15 },
  { key: 'controlTypeName', label: 'Control Type', width: 18, labelKey: 'risk.hazard.detail.columns.controls.controlTypeName' },
  { key: n('description', 'descriptionAr'), label: 'Description', width: 30, labelKey: 'risk.hazard.detail.columns.controls.description' },
  { key: (row) => (Array.isArray(row.requiredPPE) ? row.requiredPPE.join(', ') : row.requiredPPE || '-'), label: 'Required PPE', width: 25, labelKey: 'risk.hazard.detail.columns.controls.requiredPPE' }
]

export const jsaDetailOverviewColumns: ListExportColumn<any>[] = [
  { key: '_section', label: 'Section', width: 15 },
  { key: 'jsaNumber', label: 'JSA #', width: 15, labelKey: 'risk.jsa.columns.jsaNumber' },
  { key: n('taskName', 'taskNameAr'), label: 'Task Name', width: 25, labelKey: 'risk.jsa.detail.columns.overview.taskName' },
  { key: 'locationName', label: 'Location', width: 20, labelKey: 'risk.jsa.detail.columns.overview.locationName' },
  { key: 'departmentName', label: 'Department', width: 20, labelKey: 'risk.jsa.detail.columns.overview.departmentName' },
  { key: 'statusName', label: 'Status', width: 15, labelKey: 'risk.jsa.detail.columns.overview.statusName' },
  { key: 'createdByName', label: 'Created By', width: 20, labelKey: 'risk.jsa.detail.columns.overview.createdByName' },
  { key: 'createdAt', label: 'Created Date', width: 18, format: 'date', labelKey: 'risk.jsa.detail.columns.overview.createdAt' },
  { key: 'approvedByName', label: 'Approved By', width: 20, labelKey: 'risk.jsa.detail.columns.overview.approvedByName' },
  { key: 'approvedAt', label: 'Approved At', width: 18, format: 'date', labelKey: 'risk.jsa.detail.columns.overview.approvedAt' },
  { key: 'expiryDate', label: 'Expiry Date', width: 15, format: 'date', labelKey: 'risk.jsa.detail.columns.overview.expiryDate' }
]

export const jsaStepExportColumns: ListExportColumn<any>[] = [
  { key: '_section', label: 'Section', width: 15 },
  { key: 'stepNumber', label: 'Step #', width: 10, labelKey: 'risk.jsa.detail.columns.steps.stepNumber' },
  { key: n('stepDescription', 'stepDescriptionAr'), label: 'Step Description', width: 25, labelKey: 'risk.jsa.detail.columns.steps.description' },
  { key: n('hazardType', 'hazardTypeAr'), label: 'Hazard Type', width: 18, labelKey: 'risk.jsa.detail.columns.steps.hazardType' },
  { key: n('hazardDescription', 'hazardDescriptionAr'), label: 'Hazard Description', width: 25, labelKey: 'risk.jsa.detail.columns.steps.hazardDescription' },
  { key: 'controlTypeName', label: 'Control Type', width: 18, labelKey: 'risk.jsa.detail.columns.steps.controlTypeName' },
  { key: n('controlDescription', 'controlDescriptionAr'), label: 'Control Description', width: 25, labelKey: 'risk.jsa.detail.columns.steps.controlDescription' },
  { key: (row) => (Array.isArray(row.requiredPPE) ? row.requiredPPE.join(', ') : row.requiredPPE || '-'), label: 'Required PPE', width: 25, labelKey: 'risk.jsa.detail.columns.steps.requiredPPE' }
]

export const reviewExportColumns: ListExportColumn<any>[] = [
  { key: 'riskNumber', label: 'Risk #', width: 15, labelKey: 'risk.review.monitoring.columns.risk' },
  { key: 'riskTitle', label: 'Risk Title', width: 25, labelKey: 'risk.review.monitoring.columns.riskTitle' },
  { key: 'reviewDate', label: 'Review Date', width: 15, format: 'date', labelKey: 'risk.review.monitoring.columns.reviewDate' },
  { key: 'reviewedByName', label: 'Reviewed By', width: 20, labelKey: 'risk.review.monitoring.columns.reviewedBy' },
  { key: 'effectivenessResultName', label: 'Effectiveness', width: 15, labelKey: 'risk.review.monitoring.columns.effectiveness' },
  { key: (row) => row.requiresUpdate ? 'Yes' : 'No', label: 'Requires Update', width: 15, labelKey: 'risk.review.monitoring.columns.requiresUpdate' },
  { key: 'nextReviewDate', label: 'Next Review', width: 15, format: 'date', labelKey: 'risk.review.monitoring.columns.nextReview' }
]

// ─── Module 2: Operations Safety — Inspections ──────────────────────────────

import type { InspectionListItemDTO, FindingType } from '@/services/operations-safety-services/inspections'

export const inspectionExportColumns: ListExportColumn<InspectionListItemDTO>[] = [
  { key: 'inspectionNumber', label: 'Inspection #', width: 16, labelKey: 'module_2.inspections.table.columns.number' },
  { key: 'templateName', label: 'Template', width: 25, labelKey: 'module_2.inspections.table.columns.type' },
  { key: n('location', 'locationAr'), label: 'Location', width: 22, labelKey: 'module_2.inspections.table.columns.location' },
  { key: 'departmentName', label: 'Department', width: 20, labelKey: 'module_2.inspections.table.columns.department' },
  { key: 'inspectorName', label: 'Inspector', width: 20, labelKey: 'module_2.inspections.table.columns.inspector' },
  { key: 'scheduledDate', label: 'Scheduled Date', width: 18, format: 'date', labelKey: 'module_2.inspections.table.columns.date' },
  { key: 'statusName', label: 'Status', width: 16, labelKey: 'module_2.inspections.table.columns.status' },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date', labelKey: 'module_2.inspections.table.columns.createdAt' }
]

export const correctorExportColumns: ListExportColumn<FindingType>[] = [
  { key: 'descriptionAr', label: 'Finding', width: 30, labelKey: 'auditModule.corrector.columns.finding' },
  { key: 'correctiveActionAr', label: 'Corrective Action', width: 25, labelKey: 'auditModule.corrector.columns.correctiveAction' },
  { key: 'severity', label: 'Severity', width: 14, labelKey: 'auditModule.corrector.columns.severity' },
  { key: 'assignedToUserName', label: 'Assigned To', width: 20, labelKey: 'auditModule.corrector.columns.assignedToUserName' },
  { key: 'assignedToDepartmentName', label: 'Department', width: 20, labelKey: 'auditModule.corrector.columns.assignedToDepartmentName' },
  { key: 'dueDate', label: 'Due Date', width: 16, format: 'date', labelKey: 'auditModule.corrector.columns.dueDate' },
  { key: 'correctiveStatusName', label: 'Status', width: 16, labelKey: 'auditModule.corrector.columns.correctiveStatusName' },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date', labelKey: 'auditModule.corrector.columns.createdAt' }
]

// ─── Module 2: Operations Safety — Work Permits ────────────────────────────

import type { WorkPermitListItem } from '@/services/operations-safety-services/workPermits'

export const permitExportColumns: ListExportColumn<WorkPermitListItem>[] = [
  { key: 'permitNumber', label: 'Permit #', width: 16, labelKey: 'workPermitModule.table.columns.permitNumber' },
  { key: 'templateName', label: 'Template', width: 22, labelKey: 'workPermitModule.table.columns.template' },
  { key: n('location', 'locationAr'), label: 'Location', width: 22, labelKey: 'workPermitModule.table.columns.location' },
  { key: 'executorName', label: 'Executor', width: 20, labelKey: 'workPermitModule.table.columns.executor' },
  { key: 'startTime', label: 'Start Time', width: 18, format: 'date', labelKey: 'workPermitModule.table.columns.startTime' },
  { key: 'endTime', label: 'End Time', width: 18, format: 'date', labelKey: 'workPermitModule.table.columns.endTime' },
  { key: 'issueDate', label: 'Issue Date', width: 18, format: 'date', labelKey: 'workPermitModule.table.columns.issueDate' }
]

// ─── Module 2: Operations Safety — Confined Spaces ─────────────────────────

import type { ConfinedSpacePermitListItemDTO } from '@/services/operations-safety-services/confinedSpace'

export const confinedSpaceExportColumns: ListExportColumn<ConfinedSpacePermitListItemDTO>[] = [
  { key: 'permitNumber', label: 'Permit #', width: 16, labelKey: 'confinedSpaceModule.table.columns.permitNumber' },
  { key: 'templateName', label: 'Template', width: 22, labelKey: 'confinedSpaceModule.table.columns.template' },
  { key: n('location', 'locationAr'), label: 'Location', width: 22, labelKey: 'confinedSpaceModule.table.columns.location' },
  { key: 'supervisorName', label: 'Supervisor', width: 20, labelKey: 'confinedSpaceModule.table.columns.supervisor' },
  { key: 'startDate', label: 'Start Date', width: 18, format: 'date', labelKey: 'confinedSpaceModule.table.columns.startDate' },
  { key: 'endDate', label: 'End Date', width: 18, format: 'date', labelKey: 'confinedSpaceModule.table.columns.endDate' },
  { key: 'statusName', label: 'Status', width: 16, labelKey: 'confinedSpaceModule.table.columns.status' }
]

// ─── Module 2: Operations Safety — Environmental Cases ─────────────────────

import type { CaseListItemDTO } from '@/services/operations-safety-services/environmental'

export const caseExportColumns: ListExportColumn<CaseListItemDTO>[] = [
  { key: 'caseNumber', label: 'Case #', width: 16, labelKey: 'environmentalModule.table.columns.caseNumber' },
  { key: 'templateName', label: 'Template', width: 22, labelKey: 'environmentalModule.table.columns.type' },
  { key: 'caseTypeName', label: 'Case Type', width: 20, labelKey: 'environmentalModule.table.columns.caseType' },
  { key: n('location', 'locationAr'), label: 'Location', width: 22, labelKey: 'environmentalModule.table.columns.location' },
  { key: 'createdByName', label: 'Created By', width: 20, labelKey: 'environmentalModule.table.columns.createdBy' },
  { key: 'statusName', label: 'Status', width: 16, labelKey: 'environmentalModule.table.columns.status' },
  { key: 'completedRequirements', label: 'Completed', width: 14, labelKey: 'environmentalModule.table.columns.requirements' },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date', labelKey: 'environmentalModule.table.columns.createdAt' }
]

// ─── Module 2: Operations Safety — Evacuations ────────────────────────────

import type { EvacuationListItemDto } from '@/views/smss/module2/evacuations/types/evacuation-contracts'

export const evacuationExportColumns: ListExportColumn<EvacuationListItemDto>[] = [
  { key: 'evacuationNumber', label: 'Evacuation #', width: 18, labelKey: 'evacuationModule.table.columns.evacuationNumber' },
  { key: 'typeName', label: 'Type', width: 20, labelKey: 'evacuationModule.table.columns.type' },
  { key: n('location', 'locationAr'), label: 'Location', width: 22, labelKey: 'evacuationModule.table.columns.location' },
  { key: 'triggeredBy', label: 'Triggered By', width: 20, labelKey: 'evacuationModule.table.columns.triggeredBy' },
  { key: 'triggeredAt', label: 'Triggered At', width: 18, format: 'date', labelKey: 'evacuationModule.table.columns.startTime' },
  { key: 'statusName', label: 'Status', width: 16, labelKey: 'evacuationModule.table.columns.status' },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date', labelKey: 'evacuationModule.table.columns.createdAt' }
]

// ─── Audits ──────────────────────────────────────────────────────────────────

import type {
  AuditListItemDTO,
  AuditFinding,
  AuditTemplateListItemDTO,
  AuditType
} from '@/services/operations-safety-services/audits/types'

export const auditExportColumns: ListExportColumn<AuditListItemDTO>[] = [
  { key: 'auditNumber', label: 'Audit #', width: 16, labelKey: 'auditModule.table.columns.number' },
  { key: 'auditTypeName', label: 'Type', width: 18, labelKey: 'auditModule.table.columns.type' },
  { key: 'templateName', label: 'Template', width: 20, labelKey: 'auditModule.table.columns.template' },
  { key: 'departmentName', label: 'Department', width: 20, labelKey: 'auditModule.table.columns.department' },
  { key: 'auditDate', label: 'Audit Date', width: 18, format: 'date', labelKey: 'auditModule.table.columns.date' },
  { key: 'statusName', label: 'Status', width: 16, labelKey: 'auditModule.table.columns.status' },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date', labelKey: 'auditModule.table.columns.createdAt' }
]

export const findingExportColumns: ListExportColumn<AuditFinding>[] = [
  { key: 'finding', label: 'Finding', width: 30, labelKey: 'auditModule.findings.columns.finding' },
  { key: 'recommendation', label: 'Recommendation', width: 25, labelKey: 'auditModule.findings.columns.recommendation' },
  { key: 'assignedToUserName', label: 'Assigned To', width: 20, labelKey: 'auditModule.findings.columns.assignedToUserName' },
  { key: 'assignedToDepartmentName', label: 'Department', width: 18, labelKey: 'auditModule.findings.columns.assignedToDepartmentName' },
  { key: 'statusName', label: 'Status', width: 16, labelKey: 'auditModule.findings.columns.statusName' },
  { key: 'dueDate', label: 'Due Date', width: 16, format: 'date', labelKey: 'auditModule.findings.columns.dueDate' },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date', labelKey: 'auditModule.findings.columns.createdAt' }
]

export const myFindingExportColumns: ListExportColumn<AuditFinding>[] = [
  { key: 'finding', label: 'Finding', width: 30, labelKey: 'auditModule.findings.columns.finding' },
  { key: 'recommendation', label: 'Recommendation', width: 25, labelKey: 'auditModule.findings.columns.recommendation' },
  { key: 'statusName', label: 'Status', width: 16, labelKey: 'auditModule.findings.columns.statusName' },
  { key: 'dueDate', label: 'Due Date', width: 16, format: 'date', labelKey: 'auditModule.findings.columns.dueDate' },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date', labelKey: 'auditModule.findings.columns.createdAt' }
]

export const templateExportColumns: ListExportColumn<AuditTemplateListItemDTO>[] = [
  { key: n('name', 'nameAr'), label: 'Name', width: 25, labelKey: 'auditModule.templates.columns.name' },
  { key: 'auditTypeName', label: 'Type', width: 18, labelKey: 'auditModule.templates.columns.category' },
  { key: n('description', 'descriptionAr'), label: 'Description', width: 30, labelKey: 'auditModule.templates.columns.description' },
  { key: 'createdByName', label: 'Created By', width: 20, labelKey: 'auditModule.templates.columns.createdBy' },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date', labelKey: 'auditModule.templates.columns.createdAt' }
]

export const auditTypeExportColumns: ListExportColumn<AuditType>[] = [
  { key: n('name', 'nameAr'), label: 'Name', width: 25, labelKey: 'auditModule.settings.columns.name' },
  { key: n('description', 'descriptionAr'), label: 'Description', width: 40, labelKey: 'auditModule.settings.columns.description' },
  { key: 'displayOrder', label: 'Order', width: 10, labelKey: 'auditModule.settings.columns.displayOrder' },
  { key: (row: any) => (row as any).isActiveStatus || ((row as any).isActive ? 'Active' : 'Inactive'), label: 'Active', width: 10 }
]

// ─── Equipment ────────────────────────────────────────────────────────────────

import type {
  EquipmentDTO,
  InspectionDTO,
  PPMDTO,
  CalibrationDTO,
  ChecklistDTO,
  EquipmentTypeDTO
} from '@/types/equipment'

export const equipmentExportColumns: ListExportColumn<EquipmentDTO>[] = [
  { key: 'equipmentNumber', label: 'Equipment #', width: 18, labelKey: 'equipmentModule.table.columns.equipmentNumber' },
  { key: n('name', 'nameAr'), label: 'Name', width: 22, labelKey: 'equipmentModule.table.columns.name' },
  { key: 'equipmentTypeName', label: 'Type', width: 18, labelKey: 'equipmentModule.table.columns.type' },
  { key: 'departmentName', label: 'Department', width: 20, labelKey: 'equipmentModule.table.columns.department' },
  { key: n('location', 'locationAr'), label: 'Location', width: 22, labelKey: 'equipmentModule.table.columns.location' },
  { key: 'statusName', label: 'Status', width: 16, labelKey: 'equipmentModule.table.columns.status' },
  { key: 'inServiceDate', label: 'In Service', width: 16, format: 'date', labelKey: 'equipmentModule.table.columns.inServiceDate' },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date', labelKey: 'equipmentModule.table.columns.createdAt' }
]

export const eqInspExportColumns: ListExportColumn<InspectionDTO>[] = [
  { key: 'inspectionNumber', label: 'Inspection #', width: 18, labelKey: 'equipmentModule.inspections.list.columns.inspectionNumber' },
  { key: 'equipmentName', label: 'Equipment', width: 22, labelKey: 'equipmentModule.inspections.list.columns.equipment' },
  { key: 'checklistName', label: 'Checklist', width: 20, labelKey: 'equipmentModule.inspections.list.columns.checklist' },
  { key: 'inspectorName', label: 'Inspector', width: 20, labelKey: 'equipmentModule.inspections.list.columns.inspector' },
  { key: 'inspectionDate', label: 'Date', width: 18, format: 'date', labelKey: 'equipmentModule.inspections.list.columns.date' },
  { key: 'passCount', label: 'Pass', width: 10, labelKey: 'equipmentModule.inspections.list.columns.result' },
  { key: 'failCount', label: 'Fail', width: 10, labelKey: 'equipmentModule.inspections.list.columns.failCount' }
]

export const ppmExportColumns: ListExportColumn<PPMDTO>[] = [
  { key: 'ppmNumber', label: 'PPM #', width: 16, labelKey: 'equipmentModule.ppms.list.columns.ppmNumber' },
  { key: 'equipmentName', label: 'Equipment', width: 22, labelKey: 'equipmentModule.ppms.list.columns.equipment' },
  { key: 'typeName', label: 'Type', width: 16, labelKey: 'equipmentModule.ppms.list.columns.type' },
  { key: 'scheduledDate', label: 'Scheduled', width: 16, format: 'date', labelKey: 'equipmentModule.ppms.list.columns.scheduledDate' },
  { key: 'completedDate', label: 'Completed', width: 16, format: 'date', labelKey: 'equipmentModule.ppms.list.columns.completedDate' },
  { key: 'performedByName', label: 'Performed By', width: 20, labelKey: 'equipmentModule.ppms.list.columns.performedBy' },
  { key: (row: any) => (row as any).completionStatus || ((row as any).isCompleted ? 'Completed' : 'Pending'), label: 'Status', width: 12, labelKey: 'equipmentModule.ppms.list.columns.status' }
]

export const calibrationExportColumns: ListExportColumn<CalibrationDTO>[] = [
  { key: 'calibrationNumber', label: 'Calibration #', width: 18, labelKey: 'equipmentModule.calibrations.list.columns.calibrationNumber' },
  { key: 'equipmentName', label: 'Equipment', width: 22, labelKey: 'equipmentModule.calibrations.list.columns.equipment' },
  { key: 'calibrationDate', label: 'Date', width: 16, format: 'date', labelKey: 'equipmentModule.calibrations.list.columns.date' },
  { key: 'nextCalibrationDate', label: 'Next Due', width: 16, format: 'date', labelKey: 'equipmentModule.calibrations.list.columns.nextDate' },
  { key: 'performedBy', label: 'Performed By', width: 20, labelKey: 'equipmentModule.calibrations.list.columns.performedBy' },
  { key: 'certificateNumber', label: 'Certificate #', width: 18, labelKey: 'equipmentModule.calibrations.list.columns.certificate' }
]

export const checklistExportColumns: ListExportColumn<ChecklistDTO>[] = [
  { key: n('name', 'nameAr'), label: 'Name', width: 25, labelKey: 'equipmentModule.checklists.list.columns.name' },
  { key: 'equipmentTypeName', label: 'Equipment Type', width: 20, labelKey: 'equipmentModule.checklists.list.columns.equipmentType' },
  { key: n('description', 'descriptionAr'), label: 'Description', width: 35 },
  { key: (row: any) => (row as any).isActiveStatus || ((row as any).isActive ? 'Active' : 'Inactive'), label: 'Active', width: 10 }
]

export const eqTypeExportColumns: ListExportColumn<EquipmentTypeDTO>[] = [
  { key: n('name', 'nameAr'), label: 'Name', width: 25, labelKey: 'equipmentModule.types.list.columns.name' },
  { key: n('description', 'descriptionAr'), label: 'Description', width: 30 },
  { key: 'ppmCycleDays', label: 'PPM Cycle (days)', width: 18, labelKey: 'equipmentModule.types.list.columns.ppmCycle' },
  { key: 'calibrationCycleDays', label: 'Cal. Cycle (days)', width: 18, labelKey: 'equipmentModule.types.list.columns.calibrationCycle' },
  { key: 'inspectionCycleDays', label: 'Insp. Cycle (days)', width: 18, labelKey: 'equipmentModule.types.list.columns.inspectionCycleDays' },
  { key: (row: any) => (row as any).isActiveStatus || ((row as any).isActive ? 'Active' : 'Inactive'), label: 'Active', width: 10 }
]

// ─── Phase 3: Training — Programs ───────────────────────────────────────────

import type { TrainingProgram } from '@/types/training'

export const programExportColumns: ListExportColumn<TrainingProgram>[] = [
  { key: 'programNumber', label: 'Program #', width: 15, labelKey: 'training.programs.columns.programNumber' },
  { key: (row) => row.nameAr || row.name || '-', label: 'Name', width: 22, labelKey: 'training.programs.columns.name' },
  { key: 'categoryName', label: 'Category', width: 18, labelKey: 'training.programs.columns.categoryName' },
  { key: 'durationHours', label: 'Duration (hrs)', width: 14, labelKey: 'training.programs.columns.durationHours' },
  { key: 'statusName', label: 'Status', width: 14, labelKey: 'training.programs.columns.statusName' },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date', labelKey: 'training.programs.columns.createdAt' }
]

import type { TrainingSession } from '@/types/training'

export const sessionExportColumns: ListExportColumn<TrainingSession>[] = [
  { key: 'sessionNumber', label: 'Session #', width: 15, labelKey: 'training.sessions.columns.sessionNumber' },
  { key: 'programName', label: 'Program', width: 22, labelKey: 'training.sessions.columns.programName' },
  { key: 'trainerName', label: 'Trainer', width: 20, labelKey: 'training.sessions.columns.trainerName' },
  { key: n('location', 'locationAr'), label: 'Location', width: 20, labelKey: 'training.sessions.columns.location' },
  { key: 'startDate', label: 'Start Date', width: 16, format: 'date', labelKey: 'training.sessions.columns.startDate' },
  { key: 'endDate', label: 'End Date', width: 16, format: 'date', labelKey: 'training.sessions.columns.endDate' },
  { key: (row: any) => row.statusName || row.status, label: 'Status', width: 14, labelKey: 'training.sessions.columns.status' }
]

import type { TrainingPlan } from '@/types/training'

export const planExportColumns: ListExportColumn<TrainingPlan>[] = [
  { key: (row) => row.titleAr || row.title || '-', label: 'Title', width: 25, labelKey: 'lookups.training.plans.columns.title' },
  { key: 'year', label: 'Year', width: 10, labelKey: 'lookups.training.plans.columns.year' },
  { key: 'sessionCount', label: 'Sessions', width: 12, labelKey: 'lookups.training.plans.columns.sessionCount' },
  { key: 'createdByName', label: 'Created By', width: 20, labelKey: 'lookups.training.plans.columns.createdByName' },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date', labelKey: 'lookups.training.plans.columns.createdAt' }
]

import type { TrainingCertificate } from '@/services/training/certificates'

export const certificateExportColumns: ListExportColumn<TrainingCertificate>[] = [
  { key: 'certificateNumber', label: 'Certificate #', width: 16, labelKey: 'lookups.training.certificates.columns.certificateNumber' },
  { key: 'employeeName', label: 'Employee', width: 22, labelKey: 'lookups.training.certificates.columns.employeeName' },
  { key: 'programName', label: 'Program', width: 22, labelKey: 'lookups.training.certificates.columns.programName' },
  { key: 'issueDate', label: 'Issue Date', width: 16, format: 'date', labelKey: 'lookups.training.certificates.columns.issueDate' },
  { key: 'expiryDate', label: 'Expiry Date', width: 16, format: 'date', labelKey: 'lookups.training.certificates.columns.expiryDate' },
  { key: 'issuedByName', label: 'Issued By', width: 20, labelKey: 'lookups.training.certificates.columns.issuedByName' },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date', labelKey: 'lookups.training.certificates.columns.createdAt' }
]

// ─── Phase 3: First Aid ────────────────────────────────────────────────────

import type { FirstAidBox, FirstAidAlert, ItemCatalog } from '@/services/firstAidService'

export const boxExportColumns: ListExportColumn<FirstAidBox>[] = [
  { key: 'boxNumber', label: 'Box #', width: 15, labelKey: 'first_aid.boxes.columns.boxNumber' },
  { key: (row) => row.locationNameAr || row.locationName || '-', label: 'Location', width: 22, labelKey: 'first_aid.boxes.columns.location' },
  { key: 'responsibleUserName', label: 'Responsible', width: 20, labelKey: 'first_aid.boxes.columns.responsibleUserName' },
  { key: 'lastInspectionDate', label: 'Last Inspection', width: 18, format: 'date', labelKey: 'first_aid.boxes.columns.lastInspectionDate' },
  { key: (row: any) => (row as any).isActiveStatus || ((row as any).isActive ? 'Active' : 'Inactive'), label: 'Active', width: 10 }
]

export const itemCatalogExportColumns: ListExportColumn<ItemCatalog>[] = [
  { key: (row) => row.nameAr || row.name || '-', label: 'Name', width: 30, labelKey: 'first_aid.item_catalog.columns.name' }
]

export const alertExportColumns: ListExportColumn<FirstAidAlert>[] = [
  { key: 'boxNumber', label: 'Box #', width: 15, labelKey: 'first_aid.alerts.columns.boxNumber' },
  { key: 'firstAidItemName', label: 'Item', width: 20, labelKey: 'first_aid.alerts.columns.firstAidItemName' },
  { key: 'alertTypeName', label: 'Type', width: 16, labelKey: 'first_aid.alerts.columns.alertTypeName' },
  { key: 'statusName', label: 'Status', width: 14, labelKey: 'first_aid.alerts.columns.statusName' },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date', labelKey: 'first_aid.alerts.columns.createdAt' }
]

// ─── Phase 3: Observation & Task ───────────────────────────────────────────

export const observationExportColumns: ListExportColumn<any>[] = [
  { key: 'observationNumber', label: 'Observation #', width: 16, labelKey: 'observationModule.table.columns.observationNumber' },
  { key: 'typeName', label: 'Type', width: 16, labelKey: 'observationModule.table.columns.type' },
  { key: (row: any) => row.locationAr || row.location || '-', label: 'Location', width: 22, labelKey: 'observationModule.table.columns.location' },
  { key: (row: any) => row.reporterNameAr || row.reporterName || '-', label: 'Reporter', width: 20, labelKey: 'observationModule.table.columns.reporter' },
  { key: 'statusName', label: 'Status', width: 14, labelKey: 'observationModule.table.columns.status' },
  { key: 'assignedToUserName', label: 'Assigned To', width: 20, labelKey: 'observationModule.table.columns.assignedTo' },
  { key: 'dueDate', label: 'Due Date', width: 16, format: 'date' },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date', labelKey: 'observationModule.table.columns.createdAt' }
]

export const taskExportColumns: ListExportColumn<any>[] = [
  { key: 'taskNumber', label: 'Task #', width: 15, labelKey: 'taskModule.table.columns.taskNumber' },
  { key: n('title', 'titleAr'), label: 'Title', width: 22, labelKey: 'taskModule.table.columns.title' },
  { key: 'sourceName', label: 'Source', width: 16, labelKey: 'taskModule.table.columns.source' },
  { key: (row: any) => row.locationAr || row.location || '-', label: 'Location', width: 22, labelKey: 'taskModule.table.columns.location' },
  { key: 'assignedToUserName', label: 'Assigned To', width: 20, labelKey: 'taskModule.table.columns.assignedTo' },
  { key: 'statusName', label: 'Status', width: 14, labelKey: 'taskModule.table.columns.status' },
  { key: 'dueDate', label: 'Due Date', width: 16, format: 'date' },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date', labelKey: 'taskModule.table.columns.createdAt' }
]

// ─── Phase 4: Admin & Compliance — Contracts ──────────────────────────────

import type { Contract } from '@/types/smss/companyDataModule/contractsTypes'

export const contractExportColumns: ListExportColumn<Contract>[] = [
  { key: 'contractNumber', label: 'Contract #', width: 16, labelKey: 'module_1.contracts.columns.contractNumber' },
  { key: (row: any) => (row as any).contractorNameAr || (row as any).contractorName || '-', label: 'Contractor', width: 22, labelKey: 'module_1.contracts.columns.contractingParty' },
  { key: 'endDate', label: 'End Date', width: 16, format: 'date', labelKey: 'module_1.contracts.columns.endDate' },
  { key: 'value', label: 'Value', width: 14, labelKey: 'module_1.contracts.columns.value' },
  { key: (row: any) => (row as any).statusName || (row as any).status, label: 'Status', width: 14, labelKey: 'module_1.contracts.columns.status' }
]

import type { Employee } from '@/types/smss/companyDataModule/employeeTypes'

export const employeeExportColumns: ListExportColumn<Employee>[] = [
  { key: 'employeeNumber', label: 'Employee #', width: 16, labelKey: 'module_1.employees.table.columns.employeeNumber' },
  { key: (row) => row.fullNameAr || row.fullName || '-', label: 'Name', width: 22, labelKey: 'module_1.employees.table.columns.fullName' },
  { key: 'departmentName', label: 'Department', width: 20, labelKey: 'module_1.employees.table.columns.departmentName' },
  { key: (row: any) => (row as any).employmentStatusName || (row as any).employmentStatus, label: 'Status', width: 14, labelKey: 'module_1.employees.table.columns.employmentStatus' },
  { key: 'certificationsCount', label: 'Certifications', width: 14, labelKey: 'module_1.employees.table.columns.certificationsCount' }
]

import type { ExternalEntity } from '@/types/smss/companyDataModule/externalEntitiesTypes'

export const extEntityExportColumns: ListExportColumn<ExternalEntity>[] = [
  { key: (row) => row.nameAr || row.name || '-', label: 'Name', width: 25, labelKey: 'module_1.entities.columns.name' },
  { key: 'entityType', label: 'Type', width: 16, labelKey: 'module_1.entities.columns.entityType' },
  { key: 'contactPerson', label: 'Contact Person', width: 20, labelKey: 'module_1.entities.columns.contactPerson' },
  { key: 'phoneNumber', label: 'Phone', width: 16, labelKey: 'module_1.entities.columns.phoneNumber' },
  { key: (row: any) => (row as any).isActiveStatus || ((row as any).isActive ? 'Active' : 'Inactive'), label: 'Active', width: 10 }
]

import type { LicenseDataType } from '@/types/smss/companyDataModule/licensesTypes'

export const licenseExportColumns: ListExportColumn<LicenseDataType>[] = [
  { key: 'licenseNumber', label: 'License #', width: 16, labelKey: 'module_1.licenses.columns.licenseNumber' },
  { key: 'licenseTypeName', label: 'Type', width: 20, labelKey: 'module_1.licenses.columns.licenseType' },
  { key: 'issuingAuthorityName', label: 'Authority', width: 22, labelKey: 'module_1.licenses.columns.issuingAuthority' },
  { key: 'expiryDate', label: 'Expiry Date', width: 16, format: 'date', labelKey: 'module_1.licenses.columns.expiryDate' },
  { key: (row: any) => (row as any).statusName || (row as any).status, label: 'Status', width: 14, labelKey: 'module_1.licenses.columns.status' }
]

import type { User } from '@/types/smss/companyDataModule/userPermissionsTypes'

export const userExportColumns: ListExportColumn<User>[] = [
  { key: (row) => row.fullNameAr || row.fullName || '-', label: 'Name', width: 22, labelKey: 'module_1.usersPermissions.columns.fullName' },
  { key: 'departmentName', label: 'Department', width: 20, labelKey: 'module_1.usersPermissions.columns.department' },
  { key: 'siteName', label: 'Site', width: 18, labelKey: 'module_1.usersPermissions.columns.site' },
  { key: 'jobTitle', label: 'Job Title', width: 20 },
  { key: (row: any) => (row as any).isActiveStatus || ((row as any).isActive ? 'Active' : 'Inactive'), label: 'Active', width: 10 }
]

import type { UnifiedTaskItemDTO } from '@/types/unified-task.types'

export const taskListExportColumns: ListExportColumn<UnifiedTaskItemDTO>[] = [
  { key: 'taskNumber', label: 'Task #', width: 15, labelKey: 'adminTasks.list.columns.taskNumber' },
  { key: n('title', 'titleAr'), label: 'Title', width: 22, labelKey: 'adminTasks.list.columns.title' },
  { key: 'sourceTypeName', label: 'Source', width: 16, labelKey: 'adminTasks.list.columns.source' },
  { key: 'assignedToUserName', label: 'Assigned To', width: 20, labelKey: 'adminTasks.list.columns.assignedTo' },
  { key: 'statusName', label: 'Status', width: 14, labelKey: 'adminTasks.list.columns.status' },
  { key: 'dueDate', label: 'Due Date', width: 16, format: 'date', labelKey: 'adminTasks.list.columns.dueDate' },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date', labelKey: 'adminTasks.list.columns.createdAt' }
]

import type { NioshListItemDTO } from '@/services/nioshService'

export const nioshExportColumns: ListExportColumn<NioshListItemDTO>[] = [
  { key: 'taskName', label: 'Task Name', width: 22, labelKey: 'niosh.table.columns.taskName' },
  { key: 'analystName', label: 'Analyst', width: 20, labelKey: 'niosh.table.columns.analyst' },
  { key: 'departmentName', label: 'Department', width: 20, labelKey: 'niosh.table.columns.department' },
  { key: 'li', label: 'Lifting Index', width: 14, labelKey: 'niosh.table.columns.liftingIndex' },
  { key: 'rwL_Kg', label: 'RWL (Kg)', width: 14, labelKey: 'niosh.table.columns.rwl' },
  { key: 'lRiskStatus', label: 'Risk', width: 14, labelKey: 'niosh.table.columns.riskLevel' },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date', labelKey: 'niosh.table.columns.createdAt' }
]

import type { ActivityListItemDTO, RegionListItemDTO, CityListItemDTO } from '@/services/lookupService'

export const activityExportColumns: ListExportColumn<ActivityListItemDTO>[] = [
  { key: (row) => row.nameAr || row.name || '-', label: 'Name', width: 25, labelKey: 'lookups.activities.columns.name' },
  { key: 'displayOrder', label: 'Order', width: 10, labelKey: 'lookups.activities.columns.displayOrder' },
  { key: (row: any) => (row as any).isActiveStatus || ((row as any).isActive ? 'Active' : 'Inactive'), label: 'Active', width: 10 }
]

export const regionExportColumns: ListExportColumn<RegionListItemDTO>[] = [
  { key: (row) => row.nameAr || row.name || '-', label: 'Name', width: 25, labelKey: 'lookups.regions.columns.name' },
  { key: 'cityCount', label: 'Cities', width: 10, labelKey: 'lookups.regions.columns.cities' },
  { key: (row: any) => (row as any).isActiveStatus || ((row as any).isActive ? 'Active' : 'Inactive'), label: 'Active', width: 10 }
]

export const cityExportColumns: ListExportColumn<CityListItemDTO>[] = [
  { key: (row) => row.nameAr || row.name || '-', label: 'Name', width: 25, labelKey: 'lookups.cities.columns.name' },
  { key: 'regionName', label: 'Region', width: 20, labelKey: 'lookups.cities.columns.region' },
  { key: (row: any) => (row as any).isActiveStatus || ((row as any).isActive ? 'Active' : 'Inactive'), label: 'Active', width: 10 }
]

// ═══ Phase 5 — Settings & Secondary ═══════════════════════════════════════════

import type { InspectionTypesDataType, InspectionTemplateType, InspectionChecklistsDataType } from '@/services/operations-safety-services/inspections'

export const inspTypeExportColumns: ListExportColumn<InspectionTypesDataType>[] = [
  { key: n('name', 'nameAr'), label: 'Name', width: 25, labelKey: 'module_2.settings.inspection-types.columns.name' },
  { key: 'frequencyDays', label: 'Frequency (Days)', width: 18, labelKey: 'module_2.settings.inspection-types.columns.frequency' },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date', labelKey: 'module_2.settings.inspection-types.columns.createdAt' },
  { key: (row: any) => (row as any).isActiveStatus || ((row as any).isActive ? 'Active' : 'Inactive'), label: 'Active', width: 10 }
]

export const inspTemplateExportColumns: ListExportColumn<InspectionTemplateType>[] = [
  { key: (row) => row.nameAr || row.name || '-', label: 'Name', width: 22, labelKey: 'module_2.settings.inspection-templates.columns.name' },
  { key: n('inspectionTypeName', 'inspectionTypeNameAr'), label: 'Type', width: 18, labelKey: 'module_2.settings.inspection-templates.columns.type' },
  { key: n('checklistName', 'checklistNameAr'), label: 'Checklist', width: 20, labelKey: 'module_2.settings.inspection-templates.columns.checklist' },
  { key: (row: any) => (row as any).isActiveStatus || ((row as any).isActive ? 'Active' : 'Inactive'), label: 'Active', width: 10, labelKey: 'module_2.settings.inspection-templates.columns.status' },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date', labelKey: 'module_2.settings.inspection-templates.columns.createdAt' }
]

export const inspChecklistExportColumns: ListExportColumn<InspectionChecklistsDataType>[] = [
  { key: n('name', 'nameAr'), label: 'Name', width: 25, labelKey: 'module_2.settings.inspection-checklists.columns.name' },
  { key: 'source', label: 'Source', width: 18, labelKey: 'module_2.settings.inspection-checklists.columns.source' },
  { key: 'itemsCount', label: 'Items', width: 10, labelKey: 'module_2.settings.inspection-checklists.columns.itemsCount' },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date', labelKey: 'module_2.settings.inspection-checklists.columns.createdAt' },
  { key: (row: any) => (row as any).isActiveStatus || ((row as any).isActive ? 'Active' : 'Inactive'), label: 'Active', width: 10 }
]

import type { WorkPermitType, WorkPermitTemplate } from '@/services/operations-safety-services/workPermits'

export const wpTypeExportColumns: ListExportColumn<WorkPermitType>[] = [
  { key: n('name', 'nameAr'), label: 'Name', width: 25, labelKey: 'workPermitModule.settings.types.columns.name' },
  { key: (row: any) => (row as any).isActiveStatus || ((row as any).isActive ? 'Active' : 'Inactive'), label: 'Status', width: 10 }
]

export const wpTemplateExportColumns: ListExportColumn<WorkPermitTemplate>[] = [
  { key: n('name', 'nameAr'), label: 'Name', width: 25, labelKey: 'workPermitModule.settings.templates.columns.name' },
  { key: n('description', 'descriptionAr'), label: 'Description', width: 30 },
  { key: (row: any) => (row as any).isActiveStatus || ((row as any).isActive ? 'Active' : 'Inactive'), label: 'Active', width: 10 }
]

import type { CaseTypeDetailType, EnvironmentalTemplateListItemDTO } from '@/services/operations-safety-services/environmental'

export const caseTypeExportColumns: ListExportColumn<CaseTypeDetailType>[] = [
  { key: (row) => row.nameAr || row.name || '-', label: 'Name', width: 25, labelKey: 'environmentalModule.caseTypes.list.columns.name' },
  { key: (row: any) => (row as any).isActiveStatus || ((row as any).isActive ? 'Active' : 'Inactive'), label: 'Active', width: 10 },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date', labelKey: 'environmentalModule.caseTypes.list.columns.createdAt' }
]

export const envTemplateExportColumns: ListExportColumn<EnvironmentalTemplateListItemDTO>[] = [
  { key: n('name', 'nameAr'), label: 'Name', width: 25, labelKey: 'environmentalModule.templates.list.columns.name' },
  { key: 'caseTypeName', label: 'Case Type', width: 20, labelKey: 'environmentalModule.templates.list.columns.caseType' },
  { key: (row: any) => (row as any).isActiveStatus || ((row as any).isActive ? 'Active' : 'Inactive'), label: 'Active', width: 10 },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date', labelKey: 'environmentalModule.templates.list.columns.createdAt' }
]

import type { ConfinedSpaceTemplateListItemDTO } from '@/services/operations-safety-services/confinedSpace'

export const confinedTemplateExportColumns: ListExportColumn<ConfinedSpaceTemplateListItemDTO>[] = [
  { key: n('name', 'nameAr'), label: 'Name', width: 25, labelKey: 'confinedSpaceModule.templates.list.columns.name' },
  { key: 'permitCount', label: 'Permits', width: 10, labelKey: 'confinedSpaceModule.templates.list.columns.permitCount' },
  { key: (row: any) => (row as any).isActiveStatus || ((row as any).isActive ? 'Active' : 'Inactive'), label: 'Active', width: 10 },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date', labelKey: 'confinedSpaceModule.templates.list.columns.createdAt' }
]

import type { EvacuationTemplateDto } from '@/views/smss/module2/evacuations/types/evacuation-contracts'

export const evacTemplateExportColumns: ListExportColumn<EvacuationTemplateDto>[] = [
  { key: n('name', 'nameAr'), label: 'Name', width: 25, labelKey: 'evacuationModule.templates.list.columns.name' },
  { key: n('description', 'descriptionAr'), label: 'Description', width: 30 },
  { key: (row: any) => (row as any).isActiveStatus || ((row as any).isActive ? 'Active' : 'Inactive'), label: 'Active', width: 10 },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date', labelKey: 'evacuationModule.templates.list.columns.createdAt' }
]

import type { ReportListItemDTO, ReportTemplate, ReportSchedule, KPI } from '@/types/reports'

export const reportExportColumns: ListExportColumn<ReportListItemDTO>[] = [
  { key: (row: any) => (row as any).reportTypeName || (row as any).reportType, label: 'Type', width: 20, labelKey: 'reports.list.columns.type' },
  { key: (row: any) => (row as any).formatName || (row as any).format, label: 'Format', width: 14, labelKey: 'reports.list.columns.format' },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date', labelKey: 'reports.list.columns.created' },
  { key: (row: any) => (row as any).statusName || (row as any).status, label: 'Status', width: 14, labelKey: 'reports.list.columns.status' }
]

export const reportTemplateExportColumns: ListExportColumn<ReportTemplate>[] = [
  { key: n('name', 'nameAr'), label: 'Name', width: 25, labelKey: 'reports.templates.columns.name' },
  { key: n('description', 'descriptionAr'), label: 'Description', width: 30, labelKey: 'reports.templates.columns.description' },
  { key: (row: any) => (row as any).reportTypeName, label: 'Type', width: 18, labelKey: 'reports.templates.columns.type' },
  { key: (row: any) => (row as any).isActiveStatus || ((row as any).isActive ? 'Active' : 'Inactive'), label: 'Active', width: 10 },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date', labelKey: 'reports.templates.columns.createdAt' }
]

export const scheduleExportColumns: ListExportColumn<ReportSchedule>[] = [
  { key: n('name', 'nameAr'), label: 'Name', width: 25, labelKey: 'reports.schedules.columns.name' },
  { key: (row: any) => (row as any).templateName, label: 'Template', width: 22 },
  { key: (row: any) => (row as any).periodName || (row as any).period, label: 'Period', width: 14, labelKey: 'reports.schedules.columns.period' },
  { key: 'statusName', label: 'Status', width: 12, labelKey: 'reports.schedules.columns.status' },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date', labelKey: 'reports.schedules.columns.createdAt' }
]

export const kpiExportColumns: ListExportColumn<KPI>[] = [
  { key: n('name', 'nameAr'), label: 'Name', width: 25, labelKey: 'reports.kpis.columns.name' },
  { key: (row: any) => (row as any).categoryName || (row as any).category, label: 'Category', width: 18, labelKey: 'reports.kpis.columns.category' },
  { key: (row: any) => (row as any).target, label: 'Target', width: 14, labelKey: 'reports.kpis.columns.target' },
  { key: (row: any) => (row as any).isActiveStatus || ((row as any).isActive ? 'Active' : 'Inactive'), label: 'Active', width: 10 }
]

import type { SafetyRole } from '@/types/smss/companyDataModule/safetyStructureTypes'

export const safetyRoleExportColumns: ListExportColumn<SafetyRole>[] = [
  { key: (row) => row.nameAr || row.name || '-', label: 'Name', width: 22, labelKey: 'module_1.safetyRoles.columns.name' },
  { key: (row: any) => (row as any).employeeCount ?? (row as any).membersCount, label: 'Employees', width: 12, labelKey: 'module_1.safetyRoles.columns.employeeCount' },
  { key: (row: any) => (row as any).isActiveStatus || ((row as any).isActive ? 'Active' : 'Inactive'), label: 'Active', width: 10 }
]

import type { Department, Site } from '@/types/smss/companyDataModule/departmentsSitesTypes'

export const departmentExportColumns: ListExportColumn<Department>[] = [
  { key: (row) => row.nameAr || row.name || '-', label: 'Name', width: 22, labelKey: 'module_1.departments_sites.departments.columns.name' },
  { key: (row: any) => (row as any).siteName, label: 'Site', width: 20, labelKey: 'module_1.departments_sites.departments.columns.site' },
  { key: (row: any) => (row as any).isActiveStatus || ((row as any).isActive ? 'Active' : 'Inactive'), label: 'Active', width: 10 }
]

export const siteExportColumns: ListExportColumn<Site>[] = [
  { key: (row) => row.nameAr || row.name || '-', label: 'Name', width: 22, labelKey: 'module_1.departments_sites.sites.columns.name' },
  { key: (row: any) => (row as any).cityName, label: 'City', width: 20, labelKey: 'module_1.departments_sites.sites.columns.location' },
  { key: (row: any) => (row as any).isActiveStatus || ((row as any).isActive ? 'Active' : 'Inactive'), label: 'Active', width: 10 }
]

import type { SafetyPolicy } from '@/types/smss/companyDataModule/safetyPolicyTypes'

export const safetyPolicyExportColumns: ListExportColumn<SafetyPolicy>[] = [
  { key: (row: any) => (row as any).titleAr || (row as any).title || '-', label: 'Title', width: 22, labelKey: 'module_1.safetyPolicy.columns.title' },
  { key: (row: any) => (row as any).departmentName, label: 'Department', width: 20, labelKey: 'module_1.safetyPolicy.columns.department' },
  { key: (row: any) => (row as any).statusName || (row as any).status, label: 'Status', width: 14, labelKey: 'module_1.safetyPolicy.columns.status' },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date', labelKey: 'module_1.safetyPolicy.columns.createdAt' }
]

import type { AuditLog } from '@/views/audit-logs/types/auditLog.types'

export const auditLogExportColumns: ListExportColumn<AuditLog>[] = [
  { key: 'action', label: 'Action', width: 20, labelKey: 'auditLogs.table.columns.action' },
  { key: 'entityName', label: 'Entity', width: 20, labelKey: 'auditLogs.table.columns.entity' },
  { key: 'userName', label: 'User', width: 20, labelKey: 'auditLogs.table.columns.user' },
  { key: 'timestamp', label: 'Timestamp', width: 22, format: 'date', labelKey: 'auditLogs.table.columns.timestamp' },
  { key: (row) => [row.oldValues, row.newValues].filter(Boolean).join(' → '), label: 'Changes', width: 35, labelKey: 'auditLogs.table.columns.changes' }
]
