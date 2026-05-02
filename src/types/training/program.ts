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

/** POST/PUT body: server fills id, programNumber, display names, audit fields. */
export type CreateProgramRequest = Omit<
  TrainingProgram,
  | 'id'
  | 'programNumber'
  | 'categoryName'
  | 'deliveryTypeName'
  | 'statusName'
  | 'statusColor'
  | 'createdById'
  | 'createdByName'
  | 'createdAt'
  | 'targetDepartmentName'
  | 'providerName'
>
