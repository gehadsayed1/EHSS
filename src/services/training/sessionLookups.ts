import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import type { ProgramLookupItem } from '@/services/training/programLookups'

export type { ProgramLookupItem } from '@/services/training/programLookups'

const normalizeList = (data: unknown): unknown[] => {
  if (Array.isArray(data)) return data
  if (data && typeof data === 'object' && Array.isArray((data as { items?: unknown[] }).items))
    return (data as { items: unknown[] }).items

return []
}

const mapRows = (list: unknown[]): ProgramLookupItem[] =>
  list
    .map((row: unknown) => {
      const r = row as { id?: string; name?: string; nameAr?: string }
      const id = r.id != null ? String(r.id) : ''
      const name = String(r.name ?? '')
      const nameAr = r.nameAr != null ? String(r.nameAr) : ''
      const label = String(r.name ?? r.nameAr ?? '').trim()


return { id, name, nameAr, label }
    })
    .filter(x => x.id)

/** GET /Training/program-lookup — programs for session filters. */
export const fetchProgramLookupForSessions = async (): Promise<ProgramLookupItem[]> => {
  const { data } = await axiosInstance.get(ENDPOINT_PATHS.training.programLookup)


return mapRows(normalizeList(data))
}

/** GET /Training/plan-lookup — plans for session filters. */
export const fetchPlanLookupForSessions = async (): Promise<ProgramLookupItem[]> => {
  const { data } = await axiosInstance.get(ENDPOINT_PATHS.training.planLookup)


return mapRows(normalizeList(data))
}

/** GET /Employees — employees for session filters. */
export const fetchEmployeeLookupForSessions = async (): Promise<ProgramLookupItem[]> => {
  const { data } = await axiosInstance.get(ENDPOINT_PATHS.employeesAll)
  const list = normalizeList(data)


return list
    .map((row: unknown) => {
      const r = row as { id?: string; fullName?: string; fullNameAr?: string; name?: string; nameAr?: string }
      const id = r.id != null ? String(r.id) : ''
      const name = String(r.fullName ?? r.name ?? '')
      const nameAr = String(r.fullNameAr ?? r.nameAr ?? '')
      const label = (name || nameAr).trim()


return { id, name, nameAr, label }
    })
    .filter(x => x.id)
}
