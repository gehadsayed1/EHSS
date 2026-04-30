import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

export interface TrainingStats {
  totalPrograms: number
  activePrograms: number
  totalSessions: number
  completedSessions: number
  plannedSessions: number
  totalAttendees: number
  attendanceRate: number
  totalCertificates: number
  expiringCertificates: number
  avgTrainerRating: number
  avgSatisfaction: number
}

export const getTrainingStats = async (): Promise<TrainingStats> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.training.statistics)


return response.data
  } catch (error) {
    console.error('Error fetching training stats:', error)
    throw error
  }
}
