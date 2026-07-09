import type { SessionStatus } from './enums'

/** Attendance record nested inside a session detail response. */
export interface SessionAttendance {
  id: string
  sessionId: string
  employeeId: string
  employeeName?: string | null
  employeeNameAr?: string | null
  attendanceTime?: string | null
  departureTime?: string | null
  status?: number | string
  statusName?: string | null
  notes?: string | null
  signature?: string | null
  rating?: number | null
  ratingStars?: number | null
  preTestScore?: number | null
  postTestScore?: number | null
}

/** List/detail session from API (fields optional where backend may omit). */
export interface TrainingSession {
  id: string
  programId: string
  programName: string
  programNameAr: string
  planId?: string
  planName?: string
  sessionNumber?: string
  trainerId?: string | null
  externalTrainerName?: string | null
  externalTrainerNameAr?: string | null
  /** Internal employee trainer; null when external trainer is used. */
  trainerName?: string | null
  trainerNameAr?: string | null
  location: string
  locationAr: string
  startDate: string
  endDate: string
  /** ISO datetime or time string from API */
  startTime?: string
  endTime?: string
  onlineLink?: string
  status: SessionStatus | string | number
  capacity?: number
  attendeesCount?: number
  plannedParticipants?: number
  actualParticipants?: number
  employeeIds?: string[]
  recordingUrl?: string
  planYear?: number
  category?: number
  durationHours?: number
  /** Detail endpoint returns attendees as nested attendance records. */
  attendances?: SessionAttendance[]
}

/** Matches POST /Training/sessions contract (optional fields may be null). */
export interface CreateSessionRequest {
  planId?: string | null
  programId: string
  startDate: string
  endDate: string
  startTime: string
  endTime: string
  location?: string | null
  locationAr?: string | null
  onlineLink?: string | null
  trainerId?: string | null
  externalTrainerName?: string | null
  externalTrainerNameAr?: string | null
  plannedParticipants: number
  employeeIds: string[]
}

/** Matches PUT /Training/sessions/{id} contract. */
export interface UpdateSessionRequest {
  id: string
  startDate: string
  endDate: string
  startTime: string
  endTime: string
  location: string
  locationAr: string
  onlineLink: string
  trainerId: string | null
  externalTrainerName: string
  externalTrainerNameAr: string
  plannedParticipants: number
  status: number
  recordingUrl: string
}

/** Prefer internal trainer name; fall back to external trainer (API returns nulls for the unused path). */
export function getSessionTrainerDisplayName(session: TrainingSession, locale: string): string {
  const internal = locale === 'ar' ? session.trainerNameAr : session.trainerName
  if (internal != null && String(internal).trim()) return String(internal).trim()
  const external = locale === 'ar' ? session.externalTrainerNameAr : session.externalTrainerName
  if (external != null && String(external).trim()) return String(external).trim()
  return ''
}

/** Format API startTime/endTime (ISO or HH:mm) for display. */
export function formatSessionTimeLabel(value: string | undefined, locale: string): string {
  if (!value) return '—'
  if (value.includes('T')) {
    const d = new Date(value)
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleTimeString(locale === 'ar' ? 'ar-EG' : undefined, { hour: '2-digit', minute: '2-digit' })
    }
  }
  return value.length >= 5 ? value.slice(0, 5) : value
}
