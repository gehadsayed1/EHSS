import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import axiosInstance from '@/libs/axios'

export interface TrainingStatistics {
  totalPrograms: number
  activePrograms: number
  totalSessions: number
  plannedSessions: number
  completedSessions: number
  inProgressSessions: number
  totalAttendees: number
  presentCount: number
  absentCount: number
  attendanceRate: number
  totalCertificates: number
  expiringCertificates: number
  averageTrainerRating: number
  averageContentRating: number
  averageSatisfaction: number
  programsByCategory: {
    [key: string]: number
  }
  sessionsByStatus: {
    [key: string]: number
  }
  certificatesByProgram: {
    [key: string]: number
  }
}

// Type for UI components (transformed data)
export interface TrainingStatisticsUI {
  totalPrograms: number
  activePrograms: number
  totalSessions: number
  attendanceRate: number
  totalCertificates: number
  expiringCertificates: number
  sessionsStatus: {
    completed: number
    inProgress: number
    scheduled: number
    cancelled: number
  }
  programsByCategory: {
    category: string
    count: number
  }[]
  certificatesByProgram: {
    programName: string
    count: number
  }[]
  attendance: {
    present: number
    absent: number
  }
  ratings: {
    trainerRating: number
    contentRating: number
    satisfaction: number
  }
}

export const getTrainingStatistics = async (): Promise<TrainingStatistics> => {
 
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.training.statistics)

    return response.data
  } catch (error: any) {
    console.error('Error fetching training statistics:', error.message)
    
    // If unauthorized, throw a specific error to handle redirect
    if (error.response?.status === 401) {
      throw new Error('UNAUTHORIZED')
    }
    
    console.error('Status:', error.response?.status)
    throw error
  }
}
