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
