import type { ProgramStatus } from './enums'

export interface TrainingProgram {
  id: string
  programNumber: string
  name: string
  nameAr: string
  category: number
  categoryName: string
  deliveryType: number
  deliveryTypeName: string
  targetDepartmentId?: string | null
  targetDepartmentName?: string | null
  objective: string
  objectiveAr: string
  durationHours: number
  providerId?: string | null
  providerName?: string | null
  status: ProgramStatus
  statusName: string
  statusColor: string
  hasPreTest: boolean
  hasPostTest: boolean
  passingScore: number
  createdById: string
  createdByName: string
  createdAt: string
}
