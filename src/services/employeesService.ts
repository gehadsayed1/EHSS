import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import axiosInstance from '@/libs/axios'

/** Unwrap GET /Employees when the API returns an array or wraps it in `items`, `data`, etc. */
function normalizeEmployeesListPayload(raw: unknown): unknown[] {
  let data = raw
  if (typeof data === 'string') {
    try {
      data = JSON.parse(data) as unknown
    } catch {
      return []
    }
  }
  if (data == null) return []
  if (Array.isArray(data)) return data
  if (typeof data !== 'object') return []

  const o = data as Record<string, unknown>
  const keys = ['items', 'data', 'value', 'results', 'employees', '$values', 'Items', 'Data']
  for (const key of keys) {
    const v = o[key]
    if (Array.isArray(v)) return v
  }

  return []
}

export const getEmployees = async () => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.employees)

    return response.data?.items || []
  } catch (error) {
    console.error('Error fetching employees:', error)
    throw error
  }
}

/** GET /Employees — full list for training session trainers & participants. */
export const getEmployeesAll = async () => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.employeesAll)
    const list = normalizeEmployeesListPayload(response.data)

    return list
  } catch (error) {
    console.error('Error fetching employees (all):', error)
    throw error
  }
}

/** Row from GET /Employees/employee-with-user-lookup */
export type EmployeeWithUserLookupRow = {
  id: string
  name: string
  nameAr?: string
  userId: string
}

function mapEmployeeWithUserLookupRow(raw: unknown): EmployeeWithUserLookupRow | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  const id = r.id ?? r.Id
  const userId = r.userId ?? r.UserId
  if (id == null || userId == null || String(id) === '' || String(userId) === '') return null

  return {
    id: String(id),
    name: String(r.name ?? r.Name ?? ''),
    nameAr: (r.nameAr ?? r.NameAr) as string | undefined,
    userId: String(userId)
  }
}

/** GET /Employees/employee-with-user-lookup — `{ id, name, nameAr, userId }[]` */
export const getEmployeesWithUserLookup = async (): Promise<EmployeeWithUserLookupRow[]> => {
  const { data } = await axiosInstance.get(ENDPOINT_PATHS.employeesWithUserLookup)
  const list = normalizeEmployeesListPayload(data)

  return list.map(mapEmployeeWithUserLookupRow).filter((x): x is EmployeeWithUserLookupRow => x != null)
}
