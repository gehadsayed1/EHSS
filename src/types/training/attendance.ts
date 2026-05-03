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

export interface CreateAttendanceRequest {
  sessionId: string
  employeeId: string
  status: string | number
  attendanceTime?: string
  signature?: string
}

export interface UpdateAttendanceRequest {
  id: string
  rating?: string
  preTestScore?: number
  postTestScore?: number
  notes?: string
  status?: string | number
}
