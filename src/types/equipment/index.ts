/**
 * Equipment Module — Full DTO Type System
 *
 * SOURCE OF TRUTH: docs/operations-safety/equipment/interfacesAndEndpointspath.md
 *
 * Rules:
 *   - All types reflect backend contract exactly
 *   - No frontend-only computed fields in DTOs
 *   - PagedResult<T> is the universal pagination wrapper
 */

// ─── Enums ────────────────────────────────────────────────────────────────────

export enum EquipmentStatus {
  READY = 0,
  NEEDS_MAINTENANCE = 1,
  OUT_OF_SERVICE = 2
}

export enum InspectionResult {
  PASS = 0,
  FAIL = 1,
  NOT_APPLICABLE = 2
}

export enum PPMType {
  PREVENTIVE = 0,
  CORRECTIVE = 1
}

// ─── Equipment Types ──────────────────────────────────────────────────────────

export interface EquipmentTypeDTO {
  id: string
  name: string
  nameAr: string
  description?: string
  descriptionAr?: string
  ppmCycleDays: number
  calibrationCycleDays: number
  requiresInspection: boolean
  inspectionCycleDays: number
  isActive: boolean
  displayOrder: number
  createdAt: string
}

// ─── Equipment (Asset) ────────────────────────────────────────────────────────

export interface EquipmentDTO {
  id: string
  equipmentNumber: string
  name: string
  nameAr: string
  equipmentTypeId: string
  equipmentTypeName?: string
  equipmentTypeNameAr?: string
  departmentId: string
  departmentName?: string
  location: string
  locationAr: string
  manufacturer: string
  model: string
  serialNumber: string
  inServiceDate: string
  isUnderWarranty: boolean
  status: EquipmentStatus
  statusName?: string
  statusColor?: string
  lastCalibrationDate?: string
  nextCalibrationDate?: string
  lastPpmDate?: string
  nextPpmDate?: string
  lastInspectionDate?: string
  nextInspectionDate?: string
  notes?: string
  notesAr?: string
  createdAt: string
}

// ─── Checklists ───────────────────────────────────────────────────────────────

export interface ChecklistItemDTO {
  id: string
  text: string
  textAr: string
  displayOrder: number
  isRequired: boolean
}

export interface ChecklistDTO {
  id: string
  equipmentTypeId: string
  equipmentTypeName?: string
  name: string
  nameAr: string
  description?: string
  descriptionAr?: string
  items: ChecklistItemDTO[]
  isActive?: boolean
}

// ─── Inspections ──────────────────────────────────────────────────────────────

export interface InspectionResultItemDTO {
  itemId: string
  itemText: string
  itemTextAr: string
  result: InspectionResult
  resultName?: string
  notes?: string
}

export interface InspectionDTO {
  id: string
  inspectionNumber: string
  equipmentId: string
  equipmentName?: string
  checklistId: string
  checklistName?: string
  inspectionDate: string
  inspectorId: string
  inspectorName?: string
  results: InspectionResultItemDTO[]
  passCount: number
  failCount: number
  notApplicableCount: number
  findings?: string
  findingsAr?: string
  correctiveActions?: string
  correctiveActionsAr?: string
  inspectorSignature?: string
  createdAt: string
}

// ─── PPM (Preventive Maintenance) ────────────────────────────────────────────

export interface PPMDTO {
  id: string
  ppmNumber: string
  equipmentId: string
  equipmentName?: string
  type: PPMType
  typeName?: string
  scheduledDate: string
  completedDate?: string
  performedById?: string
  performedByName?: string
  description?: string
  descriptionAr?: string
  partsReplaced?: string
  notes?: string
  signature?: string
  isCompleted: boolean
  nextPpmDate?: string
  createdAt: string
}

// ─── Calibration ──────────────────────────────────────────────────────────────

export interface CalibrationDTO {
  id: string
  calibrationNumber: string
  equipmentId: string
  equipmentName?: string
  calibrationDate: string
  nextCalibrationDate?: string
  /** performedBy is a free-text string, NOT a user ID */
  performedBy: string
  certificateNumber?: string
  attachmentUrl?: string | null
  notes?: string
  signature?: string
  createdAt: string
}

// ─── Attachments ──────────────────────────────────────────────────────────────

export interface AttachmentDTO {
  id: string
  equipmentId: string
  fileName: string
  fileUrl: string
  fileType?: string
  fileSize?: number
  description?: string
  uploadedById?: string
  uploadedByName?: string
  uploadedAt: string
}

// ─── Statistics ───────────────────────────────────────────────────────────────

export interface EquipmentStatisticsDTO {
  totalEquipments: number
  readyCount: number
  needsMaintenanceCount: number
  damagedCount: number
  expiredCount: number
  totalTypes: number
  totalInspections: number
  totalPpms: number
  totalCalibrations: number
  expiringCalibrations: number
  overdueCalibrations: number
  upcomingPpms: number
  equipmentByType: Record<string, number>
  equipmentByStatus: Record<string, number>
}

// ─── Pagination ───────────────────────────────────────────────────────────────

export interface PagedResult<T> {
  items: T[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

// ─── Query Params ─────────────────────────────────────────────────────────────

export interface EquipmentPagedParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  status?: string
  typeId?: string
}

export interface EquipmentTypesPagedParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  isActive?: string
}

export interface ChecklistsPagedParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  equipmentTypeId?: string
}

export interface InspectionsPagedParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  equipmentId?: string
  from?: string
  to?: string
}

export interface PPMsPagedParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  equipmentId?: string
  isCompleted?: string
  from?: string
  to?: string
}

export interface CalibrationsPagedParams {
  Page?: number
  PageSize?: number
  SortBy?: string
  SortOrder?: string
  SearchTerm?: string
  equipmentId?: string
  from?: string
  to?: string
}

// ─── Mutation Payloads ────────────────────────────────────────────────────────

export interface CreateEquipmentPayload {
  name: string
  nameAr: string
  equipmentTypeId: string
  departmentId: string
  location: string
  locationAr: string
  manufacturer: string
  model: string
  serialNumber: string
  inServiceDate: string
  isUnderWarranty: boolean
  notes?: string
  notesAr?: string
}

export interface UpdateEquipmentPayload extends CreateEquipmentPayload {
  id: string
}

export interface CreateEquipmentTypePayload {
  name: string
  nameAr: string
  description?: string
  descriptionAr?: string
  ppmCycleDays: number
  calibrationCycleDays: number
  requiresInspection: boolean
  inspectionCycleDays: number
  displayOrder: number
}

export interface UpdateEquipmentTypePayload extends CreateEquipmentTypePayload {
  id: string
  isActive: boolean
}

export interface CreateChecklistPayload {
  equipmentTypeId: string
  name: string
  nameAr: string
  description?: string
  descriptionAr?: string
  items: Array<{
    text: string
    textAr: string
    displayOrder: number
    isRequired: boolean
  }>
}

export interface UpdateChecklistPayload extends CreateChecklistPayload {
  id: string
}

export interface CreateInspectionPayload {
  equipmentId: string
  checklistId: string
  inspectionDate: string
  inspectorId: string
  results: Array<{
    itemId: string
    result: InspectionResult
    notes?: string
  }>
  findings?: string
  findingsAr?: string
  correctiveActions?: string
  correctiveActionsAr?: string
  inspectorSignature?: string
}

export interface CreatePPMPayload {
  equipmentId: string
  type: PPMType
  scheduledDate: string
  performedById?: string
  description?: string
  descriptionAr?: string
  partsReplaced?: string
  notes?: string
}

export interface CompletePPMPayload {
  ppmId: string
  completedDate: string
  partsReplaced?: string
  notes?: string
  signature?: string
  nextPpmDate?: string
}

export interface CreateCalibrationPayload {
  equipmentId: string
  calibrationDate: string
  nextCalibrationDate?: string
  /** Free-text string, NOT a user ID */
  performedBy: string
  certificateNumber?: string
  notes?: string
  signature?: string
}
