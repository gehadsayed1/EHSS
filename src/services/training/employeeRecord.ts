import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import type { EmployeeTrainingRecord } from '@/types/training/employeeRecord'

export const getEmployeeTrainingRecord = async (employeeId: string): Promise<EmployeeTrainingRecord> => {
  const { data } = await axiosInstance.get(ENDPOINT_PATHS.training.employeeTrainingRecord(employeeId))

  return data
}
