import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import type { CreateAttendanceRequest, TrainingAttendance, UpdateAttendanceRequest } from '@/types/training'

export const getAttendancesBySession = async (sessionId: string): Promise<TrainingAttendance[]> => {
  const { data } = await axiosInstance.get(ENDPOINT_PATHS.training.sessions.sessionAttendances(sessionId))
  if (Array.isArray(data)) return data
  if (data?.items && Array.isArray(data.items)) return data.items
  return []
}

/** POST /Training/sessions/{id}/attendances/bulk — body is JSON array of employee id strings (not `{ employeeIds }`). */
export const bulkAddAttendancesToSession = async (sessionId: string, employeeIds: string[]) => {
  const { data } = await axiosInstance.post(
    ENDPOINT_PATHS.training.sessions.sessionAttendancesBulk(sessionId),
    employeeIds
  )
  return data
}

export const createAttendance = async (body: CreateAttendanceRequest) => {
  const wire = {
    sessionId: body.sessionId,
    employeeId: body.employeeId,
    status: body.status,
    attendanceTime: body.attendanceTime,
    signature: body.signature ?? '',
    notes: body.notes ?? ''
  }
  const { data } = await axiosInstance.post(ENDPOINT_PATHS.training.attendances.base, wire)

  return data
}

export const updateAttendance = async (body: UpdateAttendanceRequest) => {
  const { data } = await axiosInstance.put(ENDPOINT_PATHS.training.attendances.byId(body.id), body)
  return data
}
