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
  planId?: string
  programId: string
  startDate: string
  endDate: string
  startTime: string
  endTime: string
  location?: string
  locationAr?: string
  onlineLink?: string
  trainerId?: string
  externalTrainerName?: string
  externalTrainerNameAr?: string
  plannedParticipants: number
  employeeIds: string[]
}
