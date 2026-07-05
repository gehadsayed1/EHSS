import type { ListExportColumn } from '@/utils/listExcelColumns'

const n = (field: string, arField?: string) => (row: any) => {
  if (arField) return row[arField] || row[field] || '-'
  return row[field] ?? '-'
}

// ─── Module 3: Incidents ─────────────────────────────────────────────────────

import type { IncidentListItem, CorrectiveAction } from '@/types/incidents'

export const incidentExportColumns: ListExportColumn<IncidentListItem>[] = [
  { key: (_, idx) => (idx ?? 0) + 1, label: '#', width: 5, align: 'center' },
  { key: 'incidentNumber', label: 'Incident Number', width: 18 },
  { key: 'typeName', label: 'Type', width: 20 },
  { key: 'statusName', label: 'Status', width: 16 },
  { key: 'incidentDateTime', label: 'Date/Time', width: 22, format: 'date' },
  { key: (row) => row.location || row.locationAr || '-', label: 'Location', width: 25 },
  { key: 'reportedByName', label: 'Reported By', width: 20 },
  { key: 'reportedAt', label: 'Reported At', width: 22, format: 'date' },
  { key: 'directOfficerName', label: 'Direct Officer', width: 20 },
  { key: 'priorityName', label: 'Priority', width: 12 }
]

export const correctiveActionExportColumns: ListExportColumn<any>[] = [
  { key: n('description', 'descriptionAr'), label: 'Description', width: 30 },
  { key: 'descriptionAr', label: 'Description (AR)', width: 30 },
  { key: 'actionTypeName', label: 'Type', width: 15 },
  { key: 'priorityName', label: 'Priority', width: 12 },
  { key: 'statusName', label: 'Status', width: 15 },
  { key: 'assignedToUserName', label: 'Assigned To', width: 20 },
  { key: 'dueDate', label: 'Due Date', width: 15, format: 'date' }
]

// ─── Module 6: Risk Management ───────────────────────────────────────────────

export const riskExportColumns: ListExportColumn<any>[] = [
  { key: 'riskNumber', label: 'Risk #', width: 15 },
  { key: (row) => row.titleAr || row.title || '-', label: 'Title', width: 25 },
  { key: 'statusName', label: 'Status', width: 15 },
  { key: 'departmentName', label: 'Department', width: 20 },
  { key: 'locationName', label: 'Site', width: 20 },
  { key: 'activityName', label: 'Activity', width: 20 },
  { key: 'riskOwnerName', label: 'Risk Owner', width: 20 },
  { key: 'responsiblePartyName', label: 'Responsible Party', width: 20 }
]

export const hazardExportColumns: ListExportColumn<any>[] = [
  { key: 'hazardNumber', label: 'Hazard #', width: 15 },
  { key: 'hazardType', label: 'Type', width: 18 },
  { key: (row) => row.descriptionAr || row.description || '-', label: 'Description', width: 25 },
  { key: 'source', label: 'Source', width: 15 },
  { key: 'statusName', label: 'Status', width: 15 },
  { key: 'locationName', label: 'Location', width: 20 }
]

export const controlExportColumns: ListExportColumn<any>[] = [
  { key: 'controlNumber', label: 'Control #', width: 15 },
  { key: (row) => row.descriptionAr || row.description || '-', label: 'Description', width: 25 },
  { key: 'controlTypeName', label: 'Type', width: 18 },
  { key: 'responsibleUserName', label: 'Responsible', width: 20 },
  { key: 'responsibleDepartmentName', label: 'Department', width: 20 },
  { key: 'dueDate', label: 'Due Date', width: 15, format: 'date' },
  { key: 'verificationStatusName', label: 'Verification', width: 15 }
]

export const jsaExportColumns: ListExportColumn<any>[] = [
  { key: 'jsaNumber', label: 'JSA #', width: 15 },
  { key: (row) => row.taskNameAr || row.taskName || '-', label: 'Task Name', width: 25 },
  { key: 'statusName', label: 'Status', width: 15 },
  { key: 'locationName', label: 'Location', width: 20 },
  { key: 'createdByName', label: 'Created By', width: 20 },
  { key: 'createdAt', label: 'Created Date', width: 15, format: 'date' }
]

export const reviewExportColumns: ListExportColumn<any>[] = [
  { key: 'riskNumber', label: 'Risk #', width: 15 },
  { key: 'riskTitle', label: 'Risk Title', width: 25 },
  { key: 'reviewDate', label: 'Review Date', width: 15, format: 'date' },
  { key: 'reviewedByName', label: 'Reviewed By', width: 20 },
  { key: 'effectivenessResultName', label: 'Effectiveness', width: 15 },
  { key: (row) => row.requiresUpdate ? 'Yes' : 'No', label: 'Requires Update', width: 15 },
  { key: 'nextReviewDate', label: 'Next Review', width: 15, format: 'date' }
]

// ─── Module 2: Operations Safety — Inspections ──────────────────────────────

import type { InspectionListItemDTO, FindingType } from '@/services/operations-safety-services/inspections'

export const inspectionExportColumns: ListExportColumn<InspectionListItemDTO>[] = [
  { key: 'inspectionNumber', label: 'Inspection #', width: 16 },
  { key: 'templateName', label: 'Template', width: 25 },
  { key: n('location', 'locationAr'), label: 'Location', width: 22 },
  { key: 'departmentName', label: 'Department', width: 20 },
  { key: 'inspectorName', label: 'Inspector', width: 20 },
  { key: 'scheduledDate', label: 'Scheduled Date', width: 18, format: 'date' },
  { key: 'statusName', label: 'Status', width: 16 },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date' }
]

export const correctorExportColumns: ListExportColumn<FindingType>[] = [
  { key: 'descriptionAr', label: 'Finding', width: 30 },
  { key: 'correctiveActionAr', label: 'Corrective Action', width: 25 },
  { key: 'severity', label: 'Severity', width: 14 },
  { key: 'assignedToUserName', label: 'Assigned To', width: 20 },
  { key: 'assignedToDepartmentName', label: 'Department', width: 20 },
  { key: 'dueDate', label: 'Due Date', width: 16, format: 'date' },
  { key: 'correctiveStatusName', label: 'Status', width: 16 },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date' }
]

// ─── Module 2: Operations Safety — Work Permits ────────────────────────────

import type { WorkPermitListItem } from '@/services/operations-safety-services/workPermits'

export const permitExportColumns: ListExportColumn<WorkPermitListItem>[] = [
  { key: 'permitNumber', label: 'Permit #', width: 16 },
  { key: 'templateName', label: 'Template', width: 22 },
  { key: n('location', 'locationAr'), label: 'Location', width: 22 },
  { key: 'executorName', label: 'Executor', width: 20 },
  { key: 'startTime', label: 'Start Time', width: 18, format: 'date' },
  { key: 'endTime', label: 'End Time', width: 18, format: 'date' },
  { key: 'issueDate', label: 'Issue Date', width: 18, format: 'date' }
]

// ─── Module 2: Operations Safety — Confined Spaces ─────────────────────────

import type { ConfinedSpacePermitListItemDTO } from '@/services/operations-safety-services/confinedSpace'

export const confinedSpaceExportColumns: ListExportColumn<ConfinedSpacePermitListItemDTO>[] = [
  { key: 'permitNumber', label: 'Permit #', width: 16 },
  { key: 'templateName', label: 'Template', width: 22 },
  { key: n('location', 'locationAr'), label: 'Location', width: 22 },
  { key: 'supervisorName', label: 'Supervisor', width: 20 },
  { key: 'startDate', label: 'Start Date', width: 18, format: 'date' },
  { key: 'endDate', label: 'End Date', width: 18, format: 'date' },
  { key: 'statusName', label: 'Status', width: 16 }
]

// ─── Module 2: Operations Safety — Environmental Cases ─────────────────────

import type { CaseListItemDTO } from '@/services/operations-safety-services/environmental'

export const caseExportColumns: ListExportColumn<CaseListItemDTO>[] = [
  { key: 'caseNumber', label: 'Case #', width: 16 },
  { key: 'templateName', label: 'Template', width: 22 },
  { key: 'caseTypeName', label: 'Case Type', width: 20 },
  { key: n('location', 'locationAr'), label: 'Location', width: 22 },
  { key: 'createdByName', label: 'Created By', width: 20 },
  { key: 'statusName', label: 'Status', width: 16 },
  { key: 'completedRequirements', label: 'Completed', width: 14 },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date' }
]

// ─── Module 2: Operations Safety — Evacuations ────────────────────────────

import type { EvacuationListItemDto } from '@/views/smss/module2/evacuations/types/evacuation-contracts'

export const evacuationExportColumns: ListExportColumn<EvacuationListItemDto>[] = [
  { key: 'evacuationNumber', label: 'Evacuation #', width: 18 },
  { key: 'typeName', label: 'Type', width: 20 },
  { key: n('location', 'locationAr'), label: 'Location', width: 22 },
  { key: 'triggeredBy', label: 'Triggered By', width: 20 },
  { key: 'triggeredAt', label: 'Triggered At', width: 18, format: 'date' },
  { key: 'statusName', label: 'Status', width: 16 },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date' }
]

// ─── Audits ──────────────────────────────────────────────────────────────────

import type {
  AuditListItemDTO,
  AuditFinding,
  AuditTemplateListItemDTO,
  AuditType
} from '@/services/operations-safety-services/audits/types'

export const auditExportColumns: ListExportColumn<AuditListItemDTO>[] = [
  { key: 'auditNumber', label: 'Audit #', width: 16 },
  { key: 'auditTypeName', label: 'Type', width: 18 },
  { key: 'templateName', label: 'Template', width: 20 },
  { key: 'departmentName', label: 'Department', width: 20 },
  { key: 'auditDate', label: 'Audit Date', width: 18, format: 'date' },
  { key: 'statusName', label: 'Status', width: 16 },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date' }
]

export const findingExportColumns: ListExportColumn<AuditFinding>[] = [
  { key: 'finding', label: 'Finding', width: 30 },
  { key: 'recommendation', label: 'Recommendation', width: 25 },
  { key: 'assignedToUserName', label: 'Assigned To', width: 20 },
  { key: 'assignedToDepartmentName', label: 'Department', width: 18 },
  { key: 'statusName', label: 'Status', width: 16 },
  { key: 'dueDate', label: 'Due Date', width: 16, format: 'date' },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date' }
]

export const myFindingExportColumns: ListExportColumn<AuditFinding>[] = [
  { key: 'finding', label: 'Finding', width: 30 },
  { key: 'recommendation', label: 'Recommendation', width: 25 },
  { key: 'statusName', label: 'Status', width: 16 },
  { key: 'dueDate', label: 'Due Date', width: 16, format: 'date' },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date' }
]

export const templateExportColumns: ListExportColumn<AuditTemplateListItemDTO>[] = [
  { key: n('name', 'nameAr'), label: 'Name', width: 25 },
  { key: 'auditTypeName', label: 'Type', width: 18 },
  { key: n('description', 'descriptionAr'), label: 'Description', width: 30 },
  { key: 'createdByName', label: 'Created By', width: 20 },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date' }
]

export const auditTypeExportColumns: ListExportColumn<AuditType>[] = [
  { key: n('name', 'nameAr'), label: 'Name', width: 25 },
  { key: n('description', 'descriptionAr'), label: 'Description', width: 40 },
  { key: 'displayOrder', label: 'Order', width: 10 },
  { key: (row) => row.isActive ? 'Active' : 'Inactive', label: 'Active', width: 10 }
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
  { key: 'equipmentNumber', label: 'Equipment #', width: 18 },
  { key: n('name', 'nameAr'), label: 'Name', width: 22 },
  { key: 'equipmentTypeName', label: 'Type', width: 18 },
  { key: 'departmentName', label: 'Department', width: 20 },
  { key: n('location', 'locationAr'), label: 'Location', width: 22 },
  { key: 'statusName', label: 'Status', width: 16 },
  { key: 'inServiceDate', label: 'In Service', width: 16, format: 'date' },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date' }
]

export const eqInspExportColumns: ListExportColumn<InspectionDTO>[] = [
  { key: 'inspectionNumber', label: 'Inspection #', width: 18 },
  { key: 'equipmentName', label: 'Equipment', width: 22 },
  { key: 'checklistName', label: 'Checklist', width: 20 },
  { key: 'inspectorName', label: 'Inspector', width: 20 },
  { key: 'inspectionDate', label: 'Date', width: 18, format: 'date' },
  { key: 'passCount', label: 'Pass', width: 10 },
  { key: 'failCount', label: 'Fail', width: 10 }
]

export const ppmExportColumns: ListExportColumn<PPMDTO>[] = [
  { key: 'ppmNumber', label: 'PPM #', width: 16 },
  { key: 'equipmentName', label: 'Equipment', width: 22 },
  { key: 'typeName', label: 'Type', width: 16 },
  { key: 'scheduledDate', label: 'Scheduled', width: 16, format: 'date' },
  { key: 'completedDate', label: 'Completed', width: 16, format: 'date' },
  { key: 'performedByName', label: 'Performed By', width: 20 },
  { key: (row) => row.isCompleted ? 'Completed' : 'Pending', label: 'Status', width: 12 }
]

export const calibrationExportColumns: ListExportColumn<CalibrationDTO>[] = [
  { key: 'calibrationNumber', label: 'Calibration #', width: 18 },
  { key: 'equipmentName', label: 'Equipment', width: 22 },
  { key: 'calibrationDate', label: 'Date', width: 16, format: 'date' },
  { key: 'nextCalibrationDate', label: 'Next Due', width: 16, format: 'date' },
  { key: 'performedBy', label: 'Performed By', width: 20 },
  { key: 'certificateNumber', label: 'Certificate #', width: 18 }
]

export const checklistExportColumns: ListExportColumn<ChecklistDTO>[] = [
  { key: n('name', 'nameAr'), label: 'Name', width: 25 },
  { key: 'equipmentTypeName', label: 'Equipment Type', width: 20 },
  { key: n('description', 'descriptionAr'), label: 'Description', width: 35 },
  { key: (row) => row.isActive ? 'Active' : 'Inactive', label: 'Active', width: 10 }
]

export const eqTypeExportColumns: ListExportColumn<EquipmentTypeDTO>[] = [
  { key: n('name', 'nameAr'), label: 'Name', width: 25 },
  { key: n('description', 'descriptionAr'), label: 'Description', width: 30 },
  { key: 'ppmCycleDays', label: 'PPM Cycle (days)', width: 18 },
  { key: 'calibrationCycleDays', label: 'Cal. Cycle (days)', width: 18 },
  { key: 'inspectionCycleDays', label: 'Insp. Cycle (days)', width: 18 },
  { key: (row) => row.isActive ? 'Active' : 'Inactive', label: 'Active', width: 10 }
]

// ─── Phase 3: Training — Programs ───────────────────────────────────────────

import type { TrainingProgram } from '@/types/training'

export const programExportColumns: ListExportColumn<TrainingProgram>[] = [
  { key: 'programNumber', label: 'Program #', width: 15 },
  { key: (row) => row.nameAr || row.name || '-', label: 'Name', width: 22 },
  { key: 'categoryName', label: 'Category', width: 18 },
  { key: 'durationHours', label: 'Duration (hrs)', width: 14 },
  { key: 'statusName', label: 'Status', width: 14 },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date' }
]

import type { TrainingSession } from '@/types/training'

export const sessionExportColumns: ListExportColumn<TrainingSession>[] = [
  { key: 'sessionNumber', label: 'Session #', width: 15 },
  { key: 'programName', label: 'Program', width: 22 },
  { key: 'trainerName', label: 'Trainer', width: 20 },
  { key: n('location', 'locationAr'), label: 'Location', width: 20 },
  { key: 'startDate', label: 'Start Date', width: 16, format: 'date' },
  { key: 'endDate', label: 'End Date', width: 16, format: 'date' },
  { key: 'status', label: 'Status', width: 14 }
]

import type { TrainingPlan } from '@/types/training'

export const planExportColumns: ListExportColumn<TrainingPlan>[] = [
  { key: (row) => row.titleAr || row.title || '-', label: 'Title', width: 25 },
  { key: 'year', label: 'Year', width: 10 },
  { key: 'sessionCount', label: 'Sessions', width: 12 },
  { key: 'createdByName', label: 'Created By', width: 20 },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date' }
]

import type { TrainingCertificate } from '@/services/training/certificates'

export const certificateExportColumns: ListExportColumn<TrainingCertificate>[] = [
  { key: 'certificateNumber', label: 'Certificate #', width: 16 },
  { key: 'employeeName', label: 'Employee', width: 22 },
  { key: 'programName', label: 'Program', width: 22 },
  { key: 'issueDate', label: 'Issue Date', width: 16, format: 'date' },
  { key: 'expiryDate', label: 'Expiry Date', width: 16, format: 'date' },
  { key: 'issuedByName', label: 'Issued By', width: 20 },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date' }
]

// ─── Phase 3: First Aid ────────────────────────────────────────────────────

import type { FirstAidBox, FirstAidAlert, ItemCatalog } from '@/services/firstAidService'

export const boxExportColumns: ListExportColumn<FirstAidBox>[] = [
  { key: 'boxNumber', label: 'Box #', width: 15 },
  { key: (row) => row.locationNameAr || row.locationName || '-', label: 'Location', width: 22 },
  { key: 'responsibleUserName', label: 'Responsible', width: 20 },
  { key: 'lastInspectionDate', label: 'Last Inspection', width: 18, format: 'date' },
  { key: (row) => row.isActive ? 'Active' : 'Inactive', label: 'Active', width: 10 }
]

export const itemCatalogExportColumns: ListExportColumn<ItemCatalog>[] = [
  { key: (row) => row.nameAr || row.name || '-', label: 'Name', width: 30 }
]

export const alertExportColumns: ListExportColumn<FirstAidAlert>[] = [
  { key: 'boxNumber', label: 'Box #', width: 15 },
  { key: 'firstAidItemName', label: 'Item', width: 20 },
  { key: 'alertTypeName', label: 'Type', width: 16 },
  { key: 'statusName', label: 'Status', width: 14 },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date' }
]

// ─── Phase 3: Observation & Task ───────────────────────────────────────────

export const observationExportColumns: ListExportColumn<any>[] = [
  { key: 'observationNumber', label: 'Observation #', width: 16 },
  { key: 'typeName', label: 'Type', width: 16 },
  { key: (row: any) => row.locationAr || row.location || '-', label: 'Location', width: 22 },
  { key: (row: any) => row.reporterNameAr || row.reporterName || '-', label: 'Reporter', width: 20 },
  { key: 'statusName', label: 'Status', width: 14 },
  { key: 'assignedToUserName', label: 'Assigned To', width: 20 },
  { key: 'dueDate', label: 'Due Date', width: 16, format: 'date' },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date' }
]

export const taskExportColumns: ListExportColumn<any>[] = [
  { key: 'taskNumber', label: 'Task #', width: 15 },
  { key: n('title', 'titleAr'), label: 'Title', width: 22 },
  { key: 'sourceName', label: 'Source', width: 16 },
  { key: (row: any) => row.locationAr || row.location || '-', label: 'Location', width: 22 },
  { key: 'assignedToUserName', label: 'Assigned To', width: 20 },
  { key: 'statusName', label: 'Status', width: 14 },
  { key: 'dueDate', label: 'Due Date', width: 16, format: 'date' },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date' }
]

// ─── Phase 4: Admin & Compliance — Contracts ──────────────────────────────

import type { Contract } from '@/types/smss/companyDataModule/contractsTypes'

export const contractExportColumns: ListExportColumn<Contract>[] = [
  { key: 'contractNumber', label: 'Contract #', width: 16 },
  { key: (row: any) => (row as any).contractorNameAr || (row as any).contractorName || '-', label: 'Contractor', width: 22 },
  { key: 'endDate', label: 'End Date', width: 16, format: 'date' },
  { key: 'value', label: 'Value', width: 14 },
  { key: 'status', label: 'Status', width: 14 }
]

import type { Employee } from '@/types/smss/companyDataModule/employeeTypes'

export const employeeExportColumns: ListExportColumn<Employee>[] = [
  { key: 'employeeNumber', label: 'Employee #', width: 16 },
  { key: (row) => row.fullNameAr || row.fullName || '-', label: 'Name', width: 22 },
  { key: 'departmentName', label: 'Department', width: 20 },
  { key: 'employmentStatus', label: 'Status', width: 14 },
  { key: 'certificationsCount', label: 'Certifications', width: 14 }
]

import type { ExternalEntity } from '@/types/smss/companyDataModule/externalEntitiesTypes'

export const extEntityExportColumns: ListExportColumn<ExternalEntity>[] = [
  { key: (row) => row.nameAr || row.name || '-', label: 'Name', width: 25 },
  { key: 'entityType', label: 'Type', width: 16 },
  { key: 'contactPerson', label: 'Contact Person', width: 20 },
  { key: 'phoneNumber', label: 'Phone', width: 16 },
  { key: (row) => row.isActive ? 'Active' : 'Inactive', label: 'Active', width: 10 }
]

import type { LicenseDataType } from '@/types/smss/companyDataModule/licensesTypes'

export const licenseExportColumns: ListExportColumn<LicenseDataType>[] = [
  { key: 'licenseNumber', label: 'License #', width: 16 },
  { key: 'licenseTypeName', label: 'Type', width: 20 },
  { key: 'issuingAuthorityName', label: 'Authority', width: 22 },
  { key: 'expiryDate', label: 'Expiry Date', width: 16, format: 'date' },
  { key: 'status', label: 'Status', width: 14 }
]

import type { User } from '@/types/smss/companyDataModule/userPermissionsTypes'

export const userExportColumns: ListExportColumn<User>[] = [
  { key: (row) => row.fullNameAr || row.fullName || '-', label: 'Name', width: 22 },
  { key: 'departmentName', label: 'Department', width: 20 },
  { key: 'siteName', label: 'Site', width: 18 },
  { key: 'jobTitle', label: 'Job Title', width: 20 },
  { key: (row) => row.isActive ? 'Active' : 'Inactive', label: 'Active', width: 10 }
]

import type { UnifiedTaskItemDTO } from '@/types/unified-task.types'

export const taskListExportColumns: ListExportColumn<UnifiedTaskItemDTO>[] = [
  { key: 'taskNumber', label: 'Task #', width: 15 },
  { key: n('title', 'titleAr'), label: 'Title', width: 22 },
  { key: 'sourceTypeName', label: 'Source', width: 16 },
  { key: 'assignedToUserName', label: 'Assigned To', width: 20 },
  { key: 'statusName', label: 'Status', width: 14 },
  { key: 'dueDate', label: 'Due Date', width: 16, format: 'date' },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date' }
]

import type { NioshListItemDTO } from '@/services/nioshService'

export const nioshExportColumns: ListExportColumn<NioshListItemDTO>[] = [
  { key: 'taskName', label: 'Task Name', width: 22 },
  { key: 'analystName', label: 'Analyst', width: 20 },
  { key: 'departmentName', label: 'Department', width: 20 },
  { key: 'li', label: 'Lifting Index', width: 14 },
  { key: 'rwL_Kg', label: 'RWL (Kg)', width: 14 },
  { key: 'lRiskStatus', label: 'Risk', width: 14 },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date' }
]

import type { ActivityListItemDTO, RegionListItemDTO, CityListItemDTO } from '@/services/lookupService'

export const activityExportColumns: ListExportColumn<ActivityListItemDTO>[] = [
  { key: (row) => row.nameAr || row.name || '-', label: 'Name', width: 25 },
  { key: 'displayOrder', label: 'Order', width: 10 },
  { key: (row) => row.isActive ? 'Active' : 'Inactive', label: 'Active', width: 10 }
]

export const regionExportColumns: ListExportColumn<RegionListItemDTO>[] = [
  { key: (row) => row.nameAr || row.name || '-', label: 'Name', width: 25 },
  { key: 'cityCount', label: 'Cities', width: 10 },
  { key: (row) => row.isActive ? 'Active' : 'Inactive', label: 'Active', width: 10 }
]

export const cityExportColumns: ListExportColumn<CityListItemDTO>[] = [
  { key: (row) => row.nameAr || row.name || '-', label: 'Name', width: 25 },
  { key: 'regionName', label: 'Region', width: 20 },
  { key: (row) => row.isActive ? 'Active' : 'Inactive', label: 'Active', width: 10 }
]

// ═══ Phase 5 — Settings & Secondary ═══════════════════════════════════════════

import type { InspectionTypesDataType, InspectionTemplateType, InspectionChecklistsDataType } from '@/services/operations-safety-services/inspections'

export const inspTypeExportColumns: ListExportColumn<InspectionTypesDataType>[] = [
  { key: n('name', 'nameAr'), label: 'Name', width: 25 },
  { key: 'frequencyDays', label: 'Frequency (Days)', width: 18 },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date' },
  { key: (row) => row.isActive ? 'Active' : 'Inactive', label: 'Active', width: 10 }
]

export const inspTemplateExportColumns: ListExportColumn<InspectionTemplateType>[] = [
  { key: (row) => row.nameAr || row.name || '-', label: 'Name', width: 22 },
  { key: n('inspectionTypeName', 'inspectionTypeNameAr'), label: 'Type', width: 18 },
  { key: n('checklistName', 'checklistNameAr'), label: 'Checklist', width: 20 },
  { key: (row) => row.isActive ? 'Active' : 'Inactive', label: 'Active', width: 10 },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date' }
]

export const inspChecklistExportColumns: ListExportColumn<InspectionChecklistsDataType>[] = [
  { key: n('name', 'nameAr'), label: 'Name', width: 25 },
  { key: 'source', label: 'Source', width: 18 },
  { key: 'itemsCount', label: 'Items', width: 10 },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date' },
  { key: (row) => row.isActive ? 'Active' : 'Inactive', label: 'Active', width: 10 }
]

import type { WorkPermitType, WorkPermitTemplate } from '@/services/operations-safety-services/workPermits'

export const wpTypeExportColumns: ListExportColumn<WorkPermitType>[] = [
  { key: n('name', 'nameAr'), label: 'Name', width: 25 },
  { key: (row) => row.isActive ? 'Active' : 'Inactive', label: 'Status', width: 10 }
]

export const wpTemplateExportColumns: ListExportColumn<WorkPermitTemplate>[] = [
  { key: n('name', 'nameAr'), label: 'Name', width: 25 },
  { key: n('description', 'descriptionAr'), label: 'Description', width: 30 },
  { key: (row) => row.isActive ? 'Active' : 'Inactive', label: 'Active', width: 10 }
]

import type { CaseTypeDetailType, EnvironmentalTemplateListItemDTO } from '@/services/operations-safety-services/environmental'

export const caseTypeExportColumns: ListExportColumn<CaseTypeDetailType>[] = [
  { key: (row) => row.nameAr || row.name || '-', label: 'Name', width: 25 },
  { key: (row) => row.isActive ? 'Active' : 'Inactive', label: 'Active', width: 10 },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date' }
]

export const envTemplateExportColumns: ListExportColumn<EnvironmentalTemplateListItemDTO>[] = [
  { key: n('name', 'nameAr'), label: 'Name', width: 25 },
  { key: 'caseTypeName', label: 'Case Type', width: 20 },
  { key: (row) => row.isActive ? 'Active' : 'Inactive', label: 'Active', width: 10 },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date' }
]

import type { ConfinedSpaceTemplateListItemDTO } from '@/services/operations-safety-services/confinedSpace'

export const confinedTemplateExportColumns: ListExportColumn<ConfinedSpaceTemplateListItemDTO>[] = [
  { key: n('name', 'nameAr'), label: 'Name', width: 25 },
  { key: 'permitCount', label: 'Permits', width: 10 },
  { key: (row) => row.isActive ? 'Active' : 'Inactive', label: 'Active', width: 10 },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date' }
]

import type { EvacuationTemplateDto } from '@/views/smss/module2/evacuations/types/evacuation-contracts'

export const evacTemplateExportColumns: ListExportColumn<EvacuationTemplateDto>[] = [
  { key: n('name', 'nameAr'), label: 'Name', width: 25 },
  { key: n('description', 'descriptionAr'), label: 'Description', width: 30 },
  { key: (row) => row.isActive ? 'Active' : 'Inactive', label: 'Active', width: 10 },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date' }
]

import type { ReportListItemDTO, ReportTemplate, ReportSchedule, KPI } from '@/types/reports'

export const reportExportColumns: ListExportColumn<ReportListItemDTO>[] = [
  { key: (row: any) => (row as any).reportTypeName || (row as any).reportType, label: 'Type', width: 20 },
  { key: (row: any) => (row as any).formatName || (row as any).format, label: 'Format', width: 14 },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date' },
  { key: (row: any) => (row as any).statusName || (row as any).status, label: 'Status', width: 14 }
]

export const reportTemplateExportColumns: ListExportColumn<ReportTemplate>[] = [
  { key: n('name', 'nameAr'), label: 'Name', width: 25 },
  { key: n('description', 'descriptionAr'), label: 'Description', width: 30 },
  { key: (row: any) => (row as any).reportTypeName, label: 'Type', width: 18 },
  { key: (row) => row.isActive ? 'Active' : 'Inactive', label: 'Active', width: 10 },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date' }
]

export const scheduleExportColumns: ListExportColumn<ReportSchedule>[] = [
  { key: n('name', 'nameAr'), label: 'Name', width: 25 },
  { key: (row: any) => (row as any).templateName, label: 'Template', width: 22 },
  { key: (row: any) => (row as any).periodName || (row as any).period, label: 'Period', width: 14 },
  { key: (row) => row.isActive ? 'Active' : 'Inactive', label: 'Active', width: 10 },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date' }
]

export const kpiExportColumns: ListExportColumn<KPI>[] = [
  { key: n('name', 'nameAr'), label: 'Name', width: 25 },
  { key: (row: any) => (row as any).categoryName || (row as any).category, label: 'Category', width: 18 },
  { key: (row: any) => (row as any).target, label: 'Target', width: 14 },
  { key: (row) => row.isActive ? 'Active' : 'Inactive', label: 'Active', width: 10 }
]

import type { SafetyRole } from '@/types/smss/companyDataModule/safetyStructureTypes'

export const safetyRoleExportColumns: ListExportColumn<SafetyRole>[] = [
  { key: (row) => row.nameAr || row.name || '-', label: 'Name', width: 22 },
  { key: (row: any) => (row as any).employeeCount ?? (row as any).membersCount, label: 'Employees', width: 12 },
  { key: (row) => row.isActive ? 'Active' : 'Inactive', label: 'Active', width: 10 }
]

import type { Department, Site } from '@/types/smss/companyDataModule/departmentsSitesTypes'

export const departmentExportColumns: ListExportColumn<Department>[] = [
  { key: (row) => row.nameAr || row.name || '-', label: 'Name', width: 22 },
  { key: (row: any) => (row as any).siteName, label: 'Site', width: 20 },
  { key: (row) => row.isActive ? 'Active' : 'Inactive', label: 'Active', width: 10 }
]

export const siteExportColumns: ListExportColumn<Site>[] = [
  { key: (row) => row.nameAr || row.name || '-', label: 'Name', width: 22 },
  { key: (row: any) => (row as any).cityName, label: 'City', width: 20 },
  { key: (row) => row.isActive ? 'Active' : 'Inactive', label: 'Active', width: 10 }
]

import type { SafetyPolicy } from '@/types/smss/companyDataModule/safetyPolicyTypes'

export const safetyPolicyExportColumns: ListExportColumn<SafetyPolicy>[] = [
  { key: (row: any) => (row as any).titleAr || (row as any).title || '-', label: 'Title', width: 22 },
  { key: (row: any) => (row as any).departmentName, label: 'Department', width: 20 },
  { key: (row: any) => (row as any).statusName || (row as any).status, label: 'Status', width: 14 },
  { key: 'createdAt', label: 'Created At', width: 18, format: 'date' }
]

import type { AuditLog } from '@/views/audit-logs/types/auditLog.types'

export const auditLogExportColumns: ListExportColumn<AuditLog>[] = [
  { key: 'action', label: 'Action', width: 20 },
  { key: 'entityName', label: 'Entity', width: 20 },
  { key: 'userName', label: 'User', width: 20 },
  { key: 'timestamp', label: 'Timestamp', width: 22, format: 'date' },
  { key: (row) => [row.oldValues, row.newValues].filter(Boolean).join(' → '), label: 'Changes', width: 35 }
]
