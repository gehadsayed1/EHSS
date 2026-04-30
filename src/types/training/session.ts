import type { SessionStatus } from './enums'

export interface TrainingSession {
  id: string
  programId: string
  programName: string
  programNameAr: string
  planId?: string
  trainerId: string
  trainerName: string
  trainerNameAr: string
  location: string
  locationAr: string
  startDate: string
  endDate: string
  status: SessionStatus
  capacity: number
  attendeesCount: number
}

export interface CreateSessionRequest {
  programId: string
  planId?: string
  trainerId: string
  location: string
  startDate: string
  endDate: string
  capacity: number
}
