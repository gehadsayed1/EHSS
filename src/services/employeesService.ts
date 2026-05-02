import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import axiosInstance from '@/libs/axios'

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
    const data = response.data
    if (Array.isArray(data)) return data
    if (data?.items && Array.isArray(data.items)) return data.items
    return []
  } catch (error) {
    console.error('Error fetching employees (all):', error)
    throw error
  }
}
