import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import {
  type CreateAttendanceRequest,
  type TrainingAttendance,
  type UpdateAttendanceRequest,
  traineeRatingToApi
} from '@/types/training'

function mapAttendanceApiRow(raw: unknown): TrainingAttendance | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  const id = r.id ?? r.Id
  const sessionId = r.sessionId ?? r.SessionId
  const employeeId = r.employeeId ?? r.EmployeeId
  if (id == null || String(id) === '' || sessionId == null || employeeId == null) return null

  const num = (v: unknown): number | null | undefined => {
    if (v === null) return null
    if (v === undefined) return undefined
    const n = Number(v)
    return Number.isFinite(n) ? n : undefined
  }

  return {
    id: String(id),
    sessionId: String(sessionId),
    employeeId: String(employeeId),
    employeeName: (r.employeeName ?? r.EmployeeName) as string | undefined,
    employeeNameAr: (r.employeeNameAr ?? r.EmployeeNameAr) as string | undefined,
    status: (r.status ?? r.Status ?? 0) as string | number,
    statusName: (r.statusName ?? r.StatusName) as string | null | undefined,
    statusColor: (r.statusColor ?? r.StatusColor) as string | null | undefined,
    attendanceTime: (r.attendanceTime ?? r.AttendanceTime) as string | undefined,
    departureTime: (r.departureTime ?? r.DepartureTime) as string | null | undefined,
    signature: (r.signature ?? r.Signature) as string | undefined,
    rating: (r.rating ?? r.Rating) as string | null | undefined,
    ratingStars: (r.ratingStars ?? r.RatingStars) as string | null | undefined,
    preTestScore: num(r.preTestScore ?? r.PreTestScore) as number | null | undefined,
    postTestScore: num(r.postTestScore ?? r.PostTestScore) as number | null | undefined,
    notes: (r.notes ?? r.Notes) as string | null | undefined,
    notesAr: (r.notesAr ?? r.NotesAr) as string | null | undefined
  }
}

export const getAttendancesBySession = async (sessionId: string): Promise<TrainingAttendance[]> => {
  const { data } = await axiosInstance.get(ENDPOINT_PATHS.training.sessions.sessionAttendances(sessionId))
  const rows: unknown[] = Array.isArray(data) ? data : data?.items && Array.isArray(data.items) ? data.items : []

  return rows.map(mapAttendanceApiRow).filter((x): x is TrainingAttendance => x != null)
}

/** POST /Training/sessions/{id}/attendances/bulk — body is a JSON array of id strings only: `["id1","id2"]` (API binds `List<string>`, not `{ employeeIds }`). */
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

/**
 * PUT /Training/attendances/{id} — flat JSON per Swagger (no `model` wrapper).
 * `rating` is int (0–4). `id` in body must match route id.
 */
export const updateAttendance = async (body: UpdateAttendanceRequest) => {
  const { id, status, departureTime, rating, preTestScore, postTestScore, notes, notesAr } = body

  const statusNum =
    typeof status === 'number' && Number.isFinite(status)
      ? Math.trunc(status)
      : typeof status === 'string' && status !== ''
        ? Number(status)
        : undefined

  const score = (v: unknown) => {
    if (v === null || v === undefined || v === '') return 0
    const n = Number(v)

    return Number.isFinite(n) ? n : 0
  }

  const ratingWire = traineeRatingToApi(rating)

  const payload: Record<string, unknown> = {
    id,
    status: statusNum ?? 0,
    departureTime: departureTime ?? null,
    rating: ratingWire ?? null,
    preTestScore: score(preTestScore),
    postTestScore: score(postTestScore),
    notes: notes ?? '',
    notesAr: notesAr ?? ''
  }

  const { data } = await axiosInstance.put(ENDPOINT_PATHS.training.attendances.byId(id), payload)

  return data
}
