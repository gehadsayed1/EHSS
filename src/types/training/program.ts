import type { ProgramStatus } from './enums'

/** API string enums for POST/PUT (README / Swagger). */
export const PROGRAM_CATEGORY_API = ['Developmental', 'Qualification', 'Specialized', 'Workshops'] as const
export const PROGRAM_DELIVERY_API = ['InPerson', 'Online', 'Practical', 'Workshop'] as const

export type ProgramCategoryApi = (typeof PROGRAM_CATEGORY_API)[number]
export type ProgramDeliveryApi = (typeof PROGRAM_DELIVERY_API)[number]

export interface TrainingProgram {
  id: string
  programNumber: string
  name: string
  nameAr: string
  /** API may return numeric legacy values or string enum names. */
  category: number | string
  categoryName: string
  deliveryType: number | string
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

/** POST/PUT body — form layer uses string enums; JSON sends numeric enums per Swagger. */
export interface CreateProgramRequest {
  name: string
  nameAr: string
  category: ProgramCategoryApi | string
  deliveryType: ProgramDeliveryApi | string
  targetDepartmentId?: string | null
  objective: string
  objectiveAr: string
  durationHours: number
  providerId?: string | null
  hasPreTest: boolean
  hasPostTest: boolean
  passingScore: number
}

export type UpdateProgramRequest = Partial<CreateProgramRequest> & {
  id?: string
  programNumber?: string
  status?: ProgramStatus
}


/** Map legacy numeric enums from older responses to API strings. */
export function programCategoryToApi(value: number | string | undefined): ProgramCategoryApi {
  if (value === undefined || value === null) return 'Developmental'
  if (typeof value === 'string') {
    if ((PROGRAM_CATEGORY_API as readonly string[]).includes(value)) return value as ProgramCategoryApi
    return 'Developmental'
  }
  const map: Record<number, ProgramCategoryApi> = {
    0: 'Developmental',
    1: 'Qualification',
    2: 'Specialized',
    5: 'Workshops'
  }
  return map[value] ?? 'Developmental'
}

export function programDeliveryToApi(value: number | string | undefined): ProgramDeliveryApi {
  if (value === undefined || value === null) return 'InPerson'
  if (typeof value === 'string') {
    if ((PROGRAM_DELIVERY_API as readonly string[]).includes(value)) return value as ProgramDeliveryApi
    return 'InPerson'
  }
  const map: Record<number, ProgramDeliveryApi> = {
    0: 'InPerson',
    1: 'Online',
    2: 'Practical',
    3: 'Workshop'
  }
  return map[value] ?? 'InPerson'
}

/** Swagger: `category` is int — Developmental 0, Qualification 1, Specialized 2, Workshops 5. */
export function programCategoryToApiNumber(value: number | string | undefined): number {
  if (value === undefined || value === null) return 0
  if (typeof value === 'number') return value
  const map: Record<ProgramCategoryApi, number> = {
    Developmental: 0,
    Qualification: 1,
    Specialized: 2,
    Workshops: 5
  }
  return map[value as ProgramCategoryApi] ?? 0
}

/** Swagger: `deliveryType` is int — InPerson 0, Online 1, Practical 2, Workshop 3. */
export function programDeliveryToApiNumber(value: number | string | undefined): number {
  if (value === undefined || value === null) return 0
  if (typeof value === 'number') return value
  const map: Record<ProgramDeliveryApi, number> = {
    InPerson: 0,
    Online: 1,
    Practical: 2,
    Workshop: 3
  }
  return map[value as ProgramDeliveryApi] ?? 0
}
