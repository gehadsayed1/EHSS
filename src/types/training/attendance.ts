export interface TrainingAttendance {
  id: string
  sessionId: string
  employeeId: string
  employeeName?: string
  employeeNameAr?: string
  /** API numeric enum e.g. 0 Present, 1 Absent, 2 Excused */
  status: string | number
  /** Localized label from API e.g. "حاضر" */
  statusName?: string | null
  /** Optional emoji / indicator from API e.g. "🟢" */
  statusColor?: string | null
  attendanceTime?: string
  departureTime?: string | null
  signature?: string
  /** API may return int 0–4 or enum name string */
  rating?: string | number | null
  /** Pre-formatted stars from API */
  ratingStars?: string | null
  preTestScore?: number | null
  postTestScore?: number | null
  notes?: string | null
  notesAr?: string | null
}

/** POST /Training/attendances — wire shape from API. */
export interface CreateAttendanceRequest {
  sessionId: string
  employeeId: string
  status: number
  attendanceTime: string
  signature: string
  notes: string
}

export interface UpdateAttendanceRequest {
  id: string
  status?: string | number
  /** ISO 8601 — PUT /Training/attendances/{id} (Swagger). */
  departureTime?: string | null
  /** UI: trainee rating code; service maps to API int (0–4). */
  rating?: string | number
  preTestScore?: number
  postTestScore?: number
  notes?: string
  notesAr?: string
}
