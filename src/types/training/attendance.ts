export interface TrainingAttendance {
  id: string
  sessionId: string
  employeeId: string
  employeeName?: string
  status: string | number
  attendanceTime?: string
  signature?: string
  rating?: string
  preTestScore?: number
  postTestScore?: number
  notes?: string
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
  rating?: string
  preTestScore?: number
  postTestScore?: number
  notes?: string
  status?: string | number
}
